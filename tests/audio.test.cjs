// Scheduling/integration tests only: a mock cannot establish audible mix quality.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');

function runtime() {
    const saved = new Map();
    const contexts = [];
    class Param {
        setValueAtTime(value, at) { assert.ok(Number.isFinite(value) && Number.isFinite(at)); }
        linearRampToValueAtTime(value, at) { assert.ok(Number.isFinite(value) && Number.isFinite(at)); }
        exponentialRampToValueAtTime(value, at) { assert.ok(value > 0 && Number.isFinite(at)); }
    }
    class Node {
        constructor(context, kind) {
            this.context = context; this.kind = kind; this.connected = false;
            this.gain = new Param(); this.frequency = new Param();
        }
        connect() { this.connected = true; }
        disconnect() { this.connected = false; }
        start(at) {
            assert.ok(at >= this.context.currentTime);
            this.context.started.push(this); this.context.active.add(this);
        }
        stop(at = this.context.currentTime) { this.end = at; }
    }
    class Context {
        constructor() {
            this.state = 'suspended'; this.currentTime = 0; this.sampleRate = 48000;
            this.destination = {}; this.started = []; this.active = new Set(); this.buffers = 0;
            contexts.push(this);
        }
        createGain() { return new Node(this, 'gain'); }
        createOscillator() { return new Node(this, 'oscillator'); }
        createBiquadFilter() { return new Node(this, 'filter'); }
        createBufferSource() { return new Node(this, 'noise'); }
        createBuffer(channels, length, rate) {
            assert.equal(channels, 1); assert.equal(length, rate); this.buffers++;
            const data = new Float32Array(length);
            return { getChannelData: () => data };
        }
        resume() { this.state = 'running'; return Promise.resolve(); }
        suspend() { this.state = 'suspended'; return Promise.resolve(); }
        advance(dt) {
            if (this.state === 'running') this.currentTime += dt;
            // Includes queued onended events caused by explicit stop while suspended.
            for (const node of this.active) if (node.end <= this.currentTime) {
                this.active.delete(node); node.onended?.();
            }
        }
    }
    const sandbox = vm.createContext({ console, window: { AudioContext: Context, addEventListener() {} }, document: {},
        localStorage: { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) } });
    for (const file of ['config', 'storage', 'character-assets', 'character', 'tracks', 'art', 'background', 'collision', 'audio', 'finish-photo', 'game'])
        vm.runInContext(fs.readFileSync(path.join(root, 'js', file + '.js'), 'utf8'), sandbox);
    const api = vm.runInContext('({GameAudio, TRAIL_TUNES, Game, Character, CHARACTER_ASSETS, Background, Storage})', sandbox);
    return { ...api, contexts };
}
function gameFor(api) {
    const game = Object.create(api.Game.prototype);
    Object.assign(game, { canvas: { width: 1600, height: 800 }, selectedTrackIndex: 0, selectedSpeedIndex: 0,
        selectedCharacterIndex: 0, speedOptions: ['EASY', 'MEDIUM', 'HARD'], dogSprites: api.CHARACTER_ASSETS,
        character: new api.Character(api.CHARACTER_ASSETS[0], 260), background: new api.Background({ width: 1600, height: 800 }),
        audio: new api.GameAudio(), uiTime: 0, reducedMotion: true });
    game.startGame(); game.state = 'PLAYING'; game.character.setState('run');
    return game;
}

test('audio creates no context before a gesture, including mute and saved-off starts', () => {
    const api = runtime(); const audio = new api.GameAudio();
    audio.update(1 / 60, 'texas', 0, true, 400); audio.play('power'); audio.pause(); audio.stop();
    assert.equal(api.contexts.length, 0);
    audio.toggle(); // Turn sound off before any unlock gesture.
    audio.unlock(); audio.play('finish');
    assert.equal(api.contexts.length, 0);
    const savedOff = new api.GameAudio();
    assert.equal(savedOff.enabled, false); savedOff.unlock();
    assert.equal(api.contexts.length, 0);
    audio.toggle(); // Sound-on button is itself a user gesture.
    assert.equal(api.contexts.length, 1); assert.equal(audio.context.state, 'running');
});

test('mute/pause stop pending notes, suppress updates, and safely resume from a gesture', () => {
    const audio = new (runtime().GameAudio)(); audio.unlock(); audio.play('power');
    assert.ok(audio.voices.size > 1);
    const pending = [...audio.voices]; audio.toggle();
    assert.equal(audio.voices.size, 0); assert.equal(audio.context.state, 'suspended');
    assert.ok(pending.every(node => node.end === audio.context.currentTime && !node.connected));
    const starts = audio.context.started.length;
    audio.update(.1, 'coast', 5, true, 500); audio.play('expire');
    assert.equal(audio.context.started.length, starts);
    audio.toggle(); audio.update(1 / 60, 'coast', 0, true, 500);
    assert.ok(audio.context.started.length > starts);
    audio.pause(); assert.equal(audio.context.state, 'suspended'); assert.equal(audio.voices.size, 0);
    audio.unlock(); audio.play('jump'); assert.ok(audio.voices.size > 0);
    audio.stop(); audio.context.advance(.01);
    assert.equal(audio.voices.size, 0); assert.equal(audio.context.active.size, 0);
});

test('450 seconds across five terrain scores remain bounded and reuse one noise buffer', () => {
    const audio = new (runtime().GameAudio)(); audio.unlock();
    let peak = 0;
    for (const theme of Object.keys(audio.themes)) {
        for (let frame = 0; frame < 90 * 60; frame++) {
            audio.context.advance(1 / 60);
            audio.update(1 / 60, theme, Math.min(6, Math.floor(frame / 800)), frame % 140 < 80, 450);
            if (frame % 73 === 0) audio.play('treat', 3);
            if (frame % 499 === 0) audio.play('break', 'crystal');
            if (frame === 4200) audio.play('expire');
            peak = Math.max(peak, audio.voices.size);
            assert.ok(audio.voices.size <= 24);
        }
        audio.pause(); assert.equal(audio.voices.size, 0); audio.unlock();
    }
    assert.ok(peak > 3, 'exercise overlapping music, ambience and event sources');
    assert.equal(audio.context.buffers, 1);
    audio.stop(); audio.context.advance(.1); assert.equal(audio.context.active.size, 0);
});

test('stalled updates never emit a catch-up burst and sources disconnect naturally', () => {
    const audio = new (runtime().GameAudio)(); audio.unlock();
    audio.update(20, 'texas', 6, true, 450);
    assert.ok(audio.voices.size > 0 && audio.voices.size < 10);
    const sources = [...audio.voices]; audio.context.advance(3);
    assert.equal(audio.voices.size, 0); assert.ok(sources.every(source => !source.connected));
    const starts = audio.context.started.length;
    for (const dt of [NaN, Infinity, -1, 0]) audio.update(dt, 'texas', 6, true, 450);
    assert.equal(audio.context.started.length, starts);
});

test('Game sends world pixels per second and grounded state; expiry/finale cues fire once', () => {
    const api = runtime(); const game = gameFor(api); const updates = []; const events = [];
    const update = game.audio.update.bind(game.audio), play = game.audio.play.bind(game.audio);
    game.audio.update = (...args) => { updates.push(args); return update(...args); };
    game.audio.play = (...args) => { events.push(args); return play(...args); };
    const speed = game.gameSpeed;
    game.updatePlaying(1 / 120);
    assert.deepEqual(updates[0], [1 / 120, 'texas', 0, true, speed * 60, 0]);
    game.jump(); game.updatePlaying(1 / 120); assert.equal(updates.at(-1)[3], false);
    game.powers.star = 1.5;
    for (let i = 0; i < 20; i++) game.updatePlaying(1 / 120);
    assert.equal(events.filter(([name]) => name === 'expire').length, 1);
    const finale = game.course.sections.find(section => section.beatId === 'golden-arch') || game.course.sections.at(-1);
    game.distance = finale.x;
    game.updatePlaying(1 / 120); game.updatePlaying(1 / 120);
    assert.equal(events.filter(([name]) => name === 'finale').length, 1);
    assert.equal(updates.at(-1)[2], finale.index);
});

test('Game lifecycle clears audio for pause, menu, restart and ends with a finish phrase', () => {
    const api = runtime(); const game = gameFor(api);
    game.updatePlaying(1 / 120); assert.ok(game.audio.voices.size > 0);
    game.pause(); assert.equal(game.audio.voices.size, 0); assert.equal(game.audio.context.state, 'suspended');
    const starts = game.audio.context.started.length;
    game.update(1000); assert.equal(game.audio.context.started.length, starts);
    game.resume(); assert.equal(game.audio.context.state, 'running'); game.updatePlaying(1 / 120);
    game.returnToMenu(); assert.equal(game.audio.voices.size, 0);
    game.startGame(); assert.equal(game.audio.voices.size, 0);
    game.state = 'PLAYING'; game.updatePlaying(1 / 120);
    const scoreSources = [...game.audio.voices]; game.finish();
    assert.equal(game.state, 'COMPLETE'); assert.ok(game.audio.voices.size > 0);
    assert.ok(scoreSources.every(source => !source.connected), 'finish clears running score before playing its phrase');
    game.audio.context.advance(3); assert.equal(game.audio.voices.size, 0);
});

test('Game supplies obstacle material for the Super Paws break cue', () => {
    const game = gameFor(runtime()); const events = [];
    game.audio.play = (...args) => events.push(args);
    game.powers.star = 3;
    game.hitObstacle({ type: 'crystal', worldX: game.distance });
    assert.deepEqual(events, [['break', 'crystal']]);
});

test('Texas Flow layer and stampede punctuation stay bounded and remain optional', () => {
    const audio = new (runtime().GameAudio)(); audio.unlock();
    audio.update(.1, 'texas', 8, true, 480, 2);
    const before = audio.voices.size; audio.play('flow'); audio.play('stampede');
    assert.ok(before > 0); assert.ok(audio.voices.size <= 24);
    audio.toggle(); const muted = audio.context.started.length;
    audio.update(.1, 'texas', 8, true, 480, 2); audio.play('flow'); audio.play('stampede');
    assert.equal(audio.context.started.length, muted);
});

test('Texas finale harmony waits for the authored Golden Arch beat', () => {
    const Api = runtime(), bridge = new Api.GameAudio(), finale = new Api.GameAudio();
    bridge.unlock(); finale.unlock();
    bridge.update(.1, 'texas', 8, true, 480, 2);
    finale.update(.1, 'texas', 9, true, 480, 2);
    assert.ok(finale.context.started.length > bridge.context.started.length);
});

// --- The five tunes and what the dog does to them ---
const NEW_CUES = [['jump'], ['leap', 917], ['land', 917], ['ready'], ['kick'], ['spring'], ['treat', 1], ['flow'], ['whisker', 3], ['splash', 'wash'],
    ['rustle', 'bough'], ['hit', 'fence'], ['break', 'crystal'], ['stampede'], ['rise', 0], ['drink'], ['power'], ['expire'], ['finale'], ['finish']];
// Everything asked for, by who asked: { who, frequency, at, volume, wave, noise }.
function listen(audio) {
    const log = []; let who = 'tune';
    for (const name of ['note', 'pluck', 'noise']) {
        const real = audio[name].bind(audio);
        audio[name] = (...a) => { log.push(name === 'noise' ? { who, noise: true, at: a[0], length: a[1], volume: a[2], frequency: a[3] } : { who, frequency: a[0], at: a[1], length: a[2], volume: a[3], wave: a[4] }); real(...a); };
    }
    const play = audio.play.bind(audio);
    audio.play = (...a) => { const was = who; who = a[0]; play(...a); who = was; };
    return log;
}
function runTune(audio, trail, seconds, { section = 0, grounded = () => true, flow = 0, each = () => {} } = {}) {
    for (let frame = 0; frame < seconds * 60; frame++) { audio.context.advance(1 / 60); each(frame); audio.update(1 / 60, trail, section, grounded(frame), 420, flow); }
}
const offScale = (theme, frequency, shift = 0) => {
    const place = (((12 * Math.log2(frequency / theme.home) - shift) % 12) + 12) % 12;
    return Math.min(...[...theme.scale, 12].map(step => Math.abs(step - place)));
};

test('each trail has its own tune in two halves, and every table has a full bar', () => {
    const { TRAIL_TUNES } = runtime(), seen = new Set();
    assert.deepEqual(Object.keys(TRAIL_TUNES), ['texas', 'alpine', 'coast', 'forest', 'ember']);
    for (const [id, theme] of Object.entries(TRAIL_TUNES)) {
        for (const half of ['A', 'B']) {
            assert.equal(theme[half].length, theme.bar * 8, id); assert.equal(theme['chords' + half].length, 8, id);
            assert.ok(theme[half].every(degree => degree === 0 || (degree >= 5 && degree <= 18)), `${id} ${half} stays where a phone can play it`);
            // The shape of a tune is its steps from note to note, whatever key it is in.
            const notes = theme[half].filter(Boolean), shape = notes.slice(1).map((degree, i) => degree - notes[i]).join();
            assert.ok(!seen.has(shape), `${id} ${half}`); seen.add(shape);
        }
        assert.equal(theme.A.length, theme.B.length); assert.equal(theme.bass.length, theme.bar); assert.equal(theme.strum.length, theme.bar);
        for (const lane of theme.drums) assert.equal(lane[3].length, theme.bar * 2, `${id} ${lane[2]}`);
        assert.ok(theme.sweet.every(degree => degree >= 1 && degree <= 7));
    }
});

test('treats, arcs, crystals and the tune all sing in the trail\u2019s own scale', () => {
    const { GameAudio, TRAIL_TUNES } = runtime();
    for (const [id, theme] of Object.entries(TRAIL_TUNES)) {
        const audio = new GameAudio(); audio.unlock(); audio.update(1 / 60, id, 6, true, 420, 4); const log = listen(audio);
        runTune(audio, id, 32, { section: 6, flow: 4, each: frame => {
            if (frame % 110 < 40 && frame % 13 === 0) audio.play('treat', 1);
            if (frame % 110 === 45) audio.play('flow');
            if (frame % 110 === 60) audio.play('rise', 0);
        } });
        const sung = log.filter(n => !n.noise && !['sine', 'triangle'].includes(n.wave));
        assert.ok(sung.length > 200, id); assert.ok(['tune', 'treat', 'flow', 'rise'].every(who => sung.some(n => n.who === who)));
        for (const n of sung) assert.ok(offScale(theme, n.frequency) < .05, `${id} ${n.who} ${n.frequency}`);
    }
});

test('an arc of treats climbs, clean leaps lift where it starts, and a bump gives back only half', () => {
    const audio = new (runtime().GameAudio)(); audio.unlock(); audio.update(1 / 60, 'texas', 1, true, 420); const log = listen(audio);
    const arc = () => { const from = log.length; for (let i = 0; i < 3; i++) { audio.play('treat', 1); audio.context.advance(.22); } audio.context.advance(1);
        return log.slice(from).filter(n => n.who === 'treat' && n.wave === 'bell').map(n => n.frequency); };
    const climbs = notes => notes.length === 3 && notes[1] > notes[0] && notes[2] > notes[1];
    const first = arc(); assert.ok(climbs(first));
    for (let i = 0; i < 6; i++) { audio.context.advance(.5); audio.play('flow'); }
    const lifted = arc(); assert.ok(climbs(lifted)); assert.ok(lifted[0] > first[0]);
    audio.play('hit', 'fence'); audio.context.advance(.5);
    const after = arc(); assert.ok(climbs(after)); assert.ok(after[0] < lifted[0] && after[0] > first[0]);
    // However long the run, treats stay below the harsh end.
    for (let i = 0; i < 40; i++) { audio.context.advance(.5); audio.play('flow'); }
    assert.ok(Math.max(...arc()) < 2400);
});

test('the last treat of an arc opens into a chord; a clean leap only hints at the next step', () => {
    const audio = new (runtime().GameAudio)(); audio.unlock(); audio.update(1 / 60, 'coast', 1, true, 420); audio.context.advance(2); const log = listen(audio);
    audio.play('treat', 1); audio.play('flow'); assert.equal(log.filter(n => n.who === 'flow').length, 2);
    audio.context.advance(.5); audio.play('flow'); assert.equal(log.filter(n => n.who === 'flow').length, 3);
});

test('treats wait at most a sixteenth so that they land in the tune', () => {
    const audio = new (runtime().GameAudio)(); audio.unlock(); const log = listen(audio), eaten = [];
    runTune(audio, 'texas', 12, { section: 2, each: frame => { if (frame % 37 === 5) { eaten.push(audio.context.currentTime); audio.play('treat', 1); } } });
    const sung = log.filter(n => n.who === 'treat' && n.wave === 'bell'); assert.equal(sung.length, eaten.length);
    const grid = [...new Set(log.filter(n => n.who === 'tune' && n.wave === 'strings').map(n => n.at))];
    sung.forEach((n, i) => {
        assert.ok(n.at >= eaten[i] && n.at - eaten[i] < .1);
        const half = audio.stepTime / 2, off = Math.min(...grid.map(at => Math.abs(((n.at - at) / half + 1000.5) % 1 - .5) * half + (Math.abs(n.at - at) > 1 ? 1 : 0)));
        assert.ok(off < .031, `${off}`);
    });
});

test('the running plays the drums: silent in the air, back after the landing', () => {
    const audio = new (runtime().GameAudio)(); audio.unlock(); const log = listen(audio), drums = (from, to) => log.filter(n => n.who === 'tune' && n.at >= from && n.at < to && (n.wave === 'triangle' || (n.noise && n.length < .2))).length;
    runTune(audio, 'ember', 9, { section: 5, grounded: frame => frame < 180 || frame > 330 });
    assert.ok(drums(0, 3) > 15); assert.equal(drums(3.1, 5.45), 0); assert.ok(drums(5.6, 8.6) > 15);
    assert.ok(log.some(n => n.who === 'tune' && n.wave === 'glass' && n.at > 3.2 && n.at < 5.4), 'the tune itself carries on');
    assert.equal(log.filter(n => n.who === 'land' && n.at < 5).length, 0);
});

test('acts add to the tune, the water bowl takes away, and the last act has the most', () => {
    const audio = new (runtime().GameAudio)(); audio.unlock(); const log = listen(audio);
    const busy = (section, before = () => {}) => { before(); const from = log.length; runTune(audio, 'alpine', 11, { section }); return log.slice(from).filter(n => n.who === 'tune').length; };
    const acts = [0, 1, 2, 3].map(section => busy(section));
    assert.ok(acts.every((count, i) => !i || count > acts[i - 1]), acts.join());
    runTune(audio, 'alpine', .1, { section: 4 }); audio.play('drink'); const bowl = busy(4), next = busy(5), rush = busy(6), last = busy(7, () => audio.play('finale'));
    assert.ok(bowl < acts[0]); assert.ok(next > acts[1] && rush > next && last > rush, [bowl, next, rush, last].join());
    // Carrying on from the bowl still knows where the bowl and the last act are.
    audio.stop(); audio.unlock(); assert.ok(busy(4) <= bowl + 2);
});

test('a hop, a leap and a long fall land differently, and so does each kind of ground', () => {
    const { GameAudio, TRAIL_TUNES } = runtime(), prints = new Set();
    for (const id of Object.keys(TRAIL_TUNES)) {
        const audio = new GameAudio(); audio.unlock(); audio.update(1 / 60, id, 1, true, 420); const log = listen(audio);
        const weigh = speed => { audio.stop(); const from = log.length; audio.play('land', speed); return log.slice(from).reduce((sum, n) => sum + n.volume * n.length, 0); };
        const [hop, leap, fall] = [480, 920, 1350].map(weigh);
        assert.ok(hop < leap * .6 && leap < fall * .8, `${id} ${hop} ${leap} ${fall}`);
        const thud = log.find(n => n.who === 'land' && n.noise); prints.add(`${thud.frequency}`);
    }
    assert.equal(prints.size, 5);
});

test('every cue sounds on every trail, within the voice cap, and is gone within three seconds', () => {
    const { GameAudio, TRAIL_TUNES } = runtime();
    for (const id of Object.keys(TRAIL_TUNES)) for (const [name, value] of [...NEW_CUES, ['hit', 'hay'], ['hit', 'crabs'], ['hit', 'snowwall'], ['hit', 'something new'], ['piston'], ['surf'], ['avalanche'], ['eruption']]) {
        const audio = new GameAudio(); audio.unlock(); audio.update(1 / 60, id, 1, true, 420); audio.stop(); audio.context.advance(1);
        const before = audio.context.started.length; audio.play(name, value);
        assert.ok(audio.context.started.length > before, `${id} ${name}`); assert.ok(audio.voices.size <= 24, `${id} ${name}`);
        audio.context.advance(3); assert.equal(audio.voices.size, 0, `${id} ${name}`);
    }
    const audio = new GameAudio(); audio.unlock(); audio.play('no-such-cue'); assert.equal(audio.voices.size, 0);
});

test('a long frame picks the tune up where it was, and a pause keeps its place', () => {
    const audio = new (runtime().GameAudio)(); audio.unlock(); const log = listen(audio);
    runTune(audio, 'forest', 3, { section: 5 }); const at = audio.step, count = log.length;
    audio.context.advance(4); audio.update(4, 'forest', 5, true, 420);
    assert.equal(audio.step, at + 1); assert.ok(log.length - count < 12); assert.ok(log.slice(count).every(n => n.at >= audio.context.currentTime));
    audio.pause(); assert.equal(audio.step, at + 1); assert.equal(audio.voices.size, 0);
    audio.unlock(); audio.update(1 / 60, 'forest', 5, true, 420); assert.equal(audio.step, at + 2);
    audio.stop(); assert.equal(audio.step, 0);
});

test('Game plays a crystal rising, with its place in the row', () => {
    const game = gameFor(runtime()), events = []; game.audio.play = (...args) => events.push(args);
    let sent = [{ kind: 'rise', obstacleId: 'x', worldX: 1, order: 2 }]; game.course.drainEvents = () => sent.splice(0);
    game.updatePlaying(1 / 120);
    assert.deepEqual(events.filter(([name]) => name === 'rise'), [['rise', 2]]);
});

test('crystals that rise one after another start higher each time; a new row starts again', () => {
    const audio = new (runtime().GameAudio)(); audio.unlock(); audio.update(1 / 60, 'ember', 5, true, 420); const log = listen(audio);
    const rise = wait => { audio.context.advance(wait); const from = log.length; audio.play('rise', 9); return log.slice(from).filter(n => n.wave === 'glass').map(n => n.frequency); };
    const row = [rise(5), rise(1.9), rise(1.9)], next = rise(3.4);
    for (const figure of row) assert.ok(figure[0] < figure[1] && figure[1] < figure[2]);
    assert.ok(row[0][0] < row[1][0] && row[1][0] < row[2][0]); assert.equal(next[0], row[0][0]);
});
