// Everything around a run on the fitted trails: what earns the second star, which rosettes are
// remembered, carrying on from the water bowl, the trot home, and a card that can't be hit by accident.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

function runtime() {
    const saved = new Map(), clock = { now: 1000 };
    const context = vm.createContext({ console, window: { addEventListener() {}, devicePixelRatio: 1 }, document: { addEventListener() {} }, performance: { now: () => clock.now },
        setTimeout: () => 0, clearTimeout() {}, localStorage: { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) } });
    for (const file of ['config','pet-manifest','storage','character-assets','dog-body','character','tracks','trails','art','background','collision','homecoming','finish-photo','game-ui','game'])
        vm.runInContext(fs.readFileSync(path.join(root, 'js', `${file}.js`), 'utf8'), context);
    const api = vm.runInContext('({CONFIG,Storage,CHARACTER_ASSETS,Character,TRACKS,Course,Background,Game,GameUI,Homecoming,TREAT_STAR,TRAIL_LESSONS})', context);
    return Object.assign(api, { saved, clock, context });
}
function gameFor(api, track = 0, mode = 0, dog = 0, options = {}) {
    const game = Object.create(api.Game.prototype);
    Object.assign(game, { canvas: { width: 1600, height: 800, clientHeight: 800 }, viewWidth: 1400, selectedTrackIndex: track, selectedSpeedIndex: mode, selectedCharacterIndex: dog, speedOptions: ['EASY','MEDIUM','HARD'],
        dogSprites: api.CHARACTER_ASSETS, character: new api.Character(api.CHARACTER_ASSETS[dog], 260), background: new api.Background({ width: 1600, height: 800 }),
        audio: { unlock() {}, play() {}, stop() {}, pause() {}, update() {} }, uiTime: 0, reducedMotion: false, lowQuality: false });
    game.startGame(options); game.state = 'PLAYING'; game.character.setState('run');
    return game;
}
const STEP = 1 / 120;
// Runs to the end. `leaps` presses for everything that has to be leapt, in the middle of its room.
function run(game, leaps = false) {
    const things = game.course.obstacles.filter(o => !o.over && !o.smash && !o.crossing).map(o => o.meetX);
    for (const p of game.course.platforms) if (p.front && !p.stone) things.push(p.worldStart + 60);
    things.sort((a, b) => a - b); let next = 0;
    for (let i = 0; i < 120 * 130 && game.state === 'PLAYING'; i++) {
        const speed = game.gameSpeed * 60;
        while (next < things.length && things[next] < game.distance) next++;
        if (leaps && next < things.length && !game.character.isJumping && !(game.character.planting > 0) && things[next] - game.distance < speed * .82) game.jump();
        game.updatePlaying(STEP);
    }
    return game;
}
const toTheLine = (game, short = 300) => { // skip to just before the gate
    for (const o of game.course.obstacles) o.passed = true;
    for (const s of game.course.surfaces) s.used = true;
    for (const p of game.course.pickups) p.missed = !p.collected;
    game.distance = game.course.length - short;
};
const cross = game => { for (let i = 0; i < 400 && game.state === 'PLAYING'; i++) game.updatePlaying(STEP); };

test('the second star asks for a fair share of the treats, and a dog left to run by itself never gets it', () => {
    const api = runtime();
    for (let track = 0; track < 5; track++) for (const dog of [0, 1]) {
        const game = run(gameFor(api, track, 0, dog));
        assert.equal(game.state, 'COMPLETE');
        assert.equal(game.treatTarget, Math.ceil(game.course.totalTreats * api.TREAT_STAR.fitted));
        assert.ok(game.treats <= game.treatTarget - 5, `${game.course.track.id}: ${game.treats} of ${game.treatTarget} without a press`);
        assert.equal(game.result.stars, 1);
    }
    const texas = run(gameFor(api, 0, 0, 1), true);
    assert.ok(texas.treats >= texas.treatTarget, `leaping gets ${texas.treats} of ${texas.treatTarget}`);
    // One treat either side of the line, and the older trails keep the share their records were made under.
    for (const [short, stars] of [[1, 2], [0, 3]]) { const game = gameFor(api); toTheLine(game); game.treats = game.treatTarget - short; cross(game); assert.equal(game.result.stars, stars); }
    const older = Object.create(api.Game.prototype); older.course = { totalTreats: 101 }; assert.equal(older.treatTarget, 61);
});

test('rosettes are remembered by trail and mode, across runs, without touching the records', () => {
    const api = runtime(), { Storage } = api, layout = 'texas-v3-recovery-5', list = value => Array.from(value);
    const home = (slots, mode = 0) => { const game = gameFor(api, 0, mode); toTheLine(game); game.course.pickups.filter(p => p.type === 'souvenir').forEach(p => { if (slots.includes(p.slot)) { p.collected = true; p.missed = false; game.souvenirs++; } }); cross(game); return game; };
    const first = home([1]);
    assert.deepEqual(list(first.rosettesBefore), [false, false, false]); assert.deepEqual(list(first.rosettesFound), [1]);
    const second = home([0]);
    assert.deepEqual(list(second.rosettesBefore), [false, true, false], 'the card can tell a new one from an old one');
    assert.deepEqual(list(Storage.getRosettes('texas', 'EASY', layout)), [true, true, false]);
    assert.deepEqual(list(Storage.getRosettes('texas', 'MEDIUM', layout)), [false, false, false]);
    assert.equal(Storage.getV4Records()['texas:EASY:fixed'].souvenirs, 1, 'a record still says how many one run found');
    // Another layout, another trail or a damaged entry is simply nothing found yet.
    assert.deepEqual(list(Storage.getRosettes('texas', 'EASY', 'texas-v3-recovery-6')), [false, false, false]);
    assert.deepEqual(list(Storage.getRosettes('coast', 'EASY', 'coast-v3-recovery-5')), [false, false, false]);
    for (const bad of ['[]', 'null', '"x"', '{"texas:EASY":7}', '{"texas:EASY":{"layout":"texas-v3-recovery-5","found":"all"}}']) {
        api.saved.set('barkour_trail_rosettes_v1', bad);
        assert.deepEqual(list(Storage.getRosettes('texas', 'EASY', layout)), [false, false, false]);
        Storage.saveRosettes('texas', 'EASY', layout, [2]); assert.deepEqual(list(Storage.getRosettes('texas', 'EASY', layout)), [false, false, true]);
    }
    // A practice section and a run that stops early bring nothing home.
    api.saved.delete('barkour_trail_rosettes_v1');
    const lost = gameFor(api, 0, 1); lost.course.pickups.find(p => p.type === 'souvenir').collected = true; lost.hearts = 1; lost.invulnerable = 0;
    lost.bump(lost.course.obstacles[1]); assert.equal(lost.state, 'GAME_OVER');
    assert.equal(api.saved.has('barkour_trail_rosettes_v1'), false);
});

test('out of hearts, the run carries on from the water bowl with what it had there', () => {
    const api = runtime(), game = gameFor(api, 1, 1), course = game.course, bowl = course.bowls[0];
    game.carryOn(); assert.equal(game.course, course, 'nothing happens while running');
    for (const o of course.obstacles) if (o.worldX < bowl.worldX) o.passed = true;
    game.distance = bowl.worldX; game.hearts = 2; game.treats = 31; game.score = 1500;
    const rosette = course.pickups.find(p => p.type === 'souvenir'); rosette.collected = true; game.souvenirs = 1;
    game.reachBowl(bowl); assert.equal(game.hearts, 3);
    game.treats = 40; game.hearts = 1; game.distance += 900;
    game.bump(course.obstacles.find(o => o.worldX > game.distance && !o.gap && !o.over));
    assert.equal(game.state, 'GAME_OVER');
    // The dog slows to a stand rather than freezing, and the card waits for a moment of that.
    const at = game.distance; assert.equal(game.homecoming.shown, false);
    for (let i = 0; i < 120; i++) game.update(1000 / 60);
    assert.equal(game.homecoming.shown, true); assert.equal(game.homecoming.speed, 0); assert.equal(game.distance, at, 'the run itself stays where it stopped');
    game.carryOn();
    assert.equal(game.state, 'COUNTDOWN'); assert.ok(game.countdown <= .6, 'back running within a second');
    assert.equal(game.distance, bowl.worldX); assert.equal(game.hearts, game.maxHearts); assert.equal(game.treats, 31); assert.equal(game.carried, 1);
    assert.deepEqual(Array.from(game.rosettesFound), [rosette.slot]); assert.equal(game.homecoming.phase, 'run'); assert.equal(game.character.x, api.CONFIG.CHARACTER.X_POSITION);
    // With no bowl reached there is nothing to carry on from.
    const early = gameFor(api, 1, 1); early.hearts = 1; early.bump(early.course.obstacles[1]); const same = early.course; early.carryOn(); assert.equal(early.course, same); assert.equal(early.state, 'GAME_OVER');
});

test('the dog trots home after the line, and nothing about the run changes on the way', () => {
    const api = runtime();
    for (const mode of [0, 1, 2]) for (const leapAt of [null, 40, 250]) for (const quiet of [false, true]) {
        const game = gameFor(api, 3, mode, mode % 2); game.lowQuality = quiet; toTheLine(game, 420);
        const end = game.course.length; let pressed = false;
        while (game.state === 'PLAYING') { if (leapAt && !pressed && end - game.distance < leapAt) { game.jump(); pressed = true; } game.updatePlaying(STEP); }
        const home = game.homecoming, before = JSON.stringify([game.result, game.finishPhoto, game.score, game.treats, game.playTime, game.wallTime, game.distance]);
        assert.equal(game.state, 'COMPLETE'); assert.equal(home.phase, 'home'); assert.equal(game.viewDistance, end);
        let shownAt = null, seen = -Infinity;
        for (let i = 0; i < 60 * 4; i++) { game.update(1000 / 60); assert.ok(game.viewDistance >= seen - 1e-9, 'the trail never rolls back'); seen = game.viewDistance; if (home.shown && shownAt === null) shownAt = home.time; }
        assert.ok(quiet ? shownAt < 1.5 : shownAt >= 1.99 && shownAt <= 2.75, `card after ${shownAt}`);
        assert.equal(home.speed, 0); assert.equal(game.character.isJumping, false);
        assert.ok(home.gone <= home.room + 2 && home.gone > home.room - 40, `stops ${home.room - home.gone} short, mode ${mode}, leap ${leapAt}`);
        assert.equal(JSON.stringify([game.result, game.finishPhoto, game.score, game.treats, game.playTime, game.wallTime, game.distance]), before);
        if (quiet) assert.equal(home.paper.length, 0);
    }
});

test('a press brings the card only after the first moments of the trot home', () => {
    const api = runtime(), game = gameFor(api); toTheLine(game); cross(game); const home = game.homecoming, go = seconds => { for (let i = 0; i < Math.round(seconds * 120); i++) game.update(1000 / 120); };
    home.press(); go(.4); home.press(); go(.35); home.press(); assert.equal(home.shown, false, 'the last presses of the run call nothing up');
    go(.1); home.press(); assert.equal(home.shown, true);
});

test('a card that has just come up takes no press, and neither does a key held from the run', () => {
    const api = runtime(), { clock } = api, pressed = [];
    const node = () => ({ listeners: {}, addEventListener(type, call, capture) { (this.listeners[type] ||= []).push([call, capture]); }, focus() {}, contains: () => true });
    const ui = Object.create(api.GameUI.prototype), panel = node(), stage = node();
    ui.elements = { resultPanel: panel, resultCard: node(), stage }; ui.game = { state: 'COMPLETE', homecoming: { shown: true, press() { pressed.push('early'); } } };
    ui.hushPresses();
    // The panel hears an event first (capture); the button under it only if the panel lets it through.
    const send = (type, extra = {}) => { let stopped = false, prevented = false; const event = { ...extra, preventDefault() { prevented = true; }, stopPropagation() { stopped = true; } }; for (const [call] of panel.listeners[type] || []) call(event); return !(stopped || prevented); };
    const tap = () => { const down = send('pointerdown', { isPrimary: true }); clock.now += 20; return send('click') && down; };
    const key = (code = 'Space') => { const down = send('keydown', { code }); clock.now += 20; const up = send('keyup', { code }); return down && up; };
    ui.lockCard(.4, 'nextButton');
    assert.equal(tap(), false); clock.now += 100; assert.equal(key(), false); assert.equal(key('Enter'), false);
    clock.now += 700; assert.equal(tap(), true); assert.equal(key(), true);
    // Someone still drumming is waited for, but not for ever.
    ui.lockCard(.4, 'nextButton'); let drummed = 0; while (!key()) { clock.now += 50; drummed += 70; assert.ok(drummed < 1700); } assert.ok(drummed > 700);
    // Held down since the run: the repeats are not presses, nor is letting go.
    ui.lockCard(.4, 'nextButton'); send('keydown', { code: 'Space' }); clock.now += 2000;
    assert.equal(send('keydown', { code: 'Space', repeat: true }), false); assert.equal(send('keyup', { code: 'Space' }), false); assert.equal(key(), true);
    // A tap that began while the card was shut does nothing when it ends after.
    ui.lockCard(.4, 'nextButton'); send('pointerdown', {}); clock.now += 2000; assert.equal(send('click'), false); assert.equal(tap(), true);
    // Tab always works.
    ui.lockCard(.4, 'nextButton'); assert.equal(send('keydown', { code: 'Tab' }), true);
});

test('the sentence on the card is true of the run', () => {
    const api = runtime(), ui = Object.create(api.GameUI.prototype), say = change => { const game = gameFor(api, 0, 0, 1); game.damage = 3; change(game); ui.game = game; ui.run = { course: game.course, ledges: new Set(game.crossed || []) }; ui.lastStory = null; return ui.runStory(); };
    assert.match(say(g => { g.damage = 0; g.souvenirs = 3; }), /Every rosette and not one bump/);
    assert.match(say(g => { g.damage = 0; }), /Not one bump/);
    assert.match(say(g => { g.crossed = g.course.platforms.filter(p => !p.front); }), /^Canyon ledges, end to end/);
    assert.doesNotMatch(say(g => { g.crossed = g.course.platforms.filter(p => !p.front).slice(1); }), /end to end/);
    assert.match(say(g => { g.course.surfaces[0].kicked = true; }), /One perfectly timed launch/);
    assert.match(say(g => { g.bestStreak = 11; }), /Eleven in a row/);
    assert.match(say(g => { Object.assign(g.course.obstacles[0], { passed: true, spare: 2 }); }), /by a whisker/);
    assert.match(say(g => { g.damage = 9; }), /Bumps and all, Neet/);
    assert.match(say(() => {}), /^Neet made it home\.$/);
    // Not the same thing twice running when there is something else to say.
    const game = gameFor(api, 0, 0, 0); game.damage = 0; game.bestStreak = 14; ui.game = game; ui.run = null; ui.lastStory = null;
    assert.notEqual(ui.runStory(), ui.runStory());
});

// A trail with nothing on it but what a test puts there.
function lessonRun(api) {
    const ui = Object.create(api.GameUI.prototype), g = { gameSpeed: 6, distance: 0, damage: 0, forgivingExplorer: true, character: { isJumping: false, planting: 0 }, kickAt: null, lastTakeoff: null, course: { obstacles: [], surfaces: [], platforms: [], bowls: [], pickups: [] } };
    ui.lessons = api.Storage.getLessons(); return { ui, g, seen: { lesson: null } };
}

test('each line of help is shown until its thing has been met well a few times, then never again', () => {
    const api = runtime(), { ui, g, seen } = lessonRun(api); let shown = 0;
    for (let i = 0; i < 10; i++) {
        const o = { type: 'fence', meetX: g.distance + 500, worldX: g.distance + 500, press: [g.distance + 200, g.distance + 350] }; g.course.obstacles = [o];
        if (ui.lessonLine(g, seen)) { shown++; assert.equal(ui.lessonLine(g, seen), 'A fence. Wait for it…'); assert.equal(seen.cue, 'wait'); }
        o.passed = true; g.distance += 600; g.course.obstacles = []; assert.equal(ui.lessonLine(g, seen), ''); assert.equal(seen.cue, '');
    }
    assert.equal(shown, api.TRAIL_LESSONS.leap.times); assert.equal(api.Storage.getLessons().leap, shown);
    // Bumping into it keeps the line for longer. A bowl gives no heart back in Explorer, so nothing is said of it there.
    const bough = { meetX: g.distance + 500, worldX: g.distance + 500, over: 170 }; g.course.obstacles = [bough]; assert.equal(ui.lessonLine(g, seen), 'Stay low'); assert.equal(seen.cue, ''); g.damage++; bough.passed = true; ui.lessonLine(g, seen); assert.ok(api.Storage.getLessons().bough < 1);
    g.course.obstacles = []; g.course.bowls = [{ worldX: g.distance + 400 }]; assert.equal(ui.lessonLine(g, seen), ''); g.forgivingExplorer = false; assert.equal(ui.lessonLine(g, seen), 'A drink wins a heart back');
    g.hearts = g.maxHearts = 3; assert.equal(ui.lessonLine(g, seen), 'Saved here', 'with every heart left there is only the place to carry on from');
});

test('a flight that only a timed press makes is called every time, by the name of what it crosses', () => {
    const api = runtime(), { ui, g, seen } = lessonRun(api); Object.assign(ui.lessons, { leap: 1, ramp: 50, spring: 50 });
    const line = (s, distance) => { seen.lesson = null; g.distance = distance; g.course.surfaces = [s]; return ui.lessonLine(g, seen); };
    const ramp = { climb: true, width: 156, worldX: 622, kind: 'snow-ramp', press: [620, 690], needsKick: true, over: 'melt' };
    assert.equal(line(ramp, 300), 'An icy lake. Press at the top of the ramp…'); assert.equal(seen.cue, 'wait'); assert.equal(line(ramp, 640), 'Now!'); assert.equal(seen.cue, 'now');
    assert.equal(ui.lessonLine(g, seen) && line(ramp, 300), 'An icy lake. Press at the top of the ramp…', 'and again');
    assert.equal(line({ ...ramp, over: 'snowdog' }, 300), 'A giant snow dog. Press at the top of the ramp…');
    assert.equal(line({ ...ramp, climb: false, kind: 'vent', over: 'fissure' }, 300), 'A wide glow. Press just before the vent…'); assert.equal(line({ ...ramp, climb: false, kind: 'spring', over: undefined }, 300), 'A big one. Press just before the mushroom…');
    assert.equal(line({ ...ramp, needsKick: false }, 300), '', 'the ramps of the easier modes need no words once they are known');
    // What the ramp flies over is not something to leap.
    ui.lessons.leap = 0; g.course.obstacles = [{ type: 'melt', gap: true, beatId: 'lip', meetX: 800, worldX: 800, width: 500 }]; assert.equal(line({ ...ramp, needsKick: false, beatId: 'lip', used: true }, 500), '');
});

test('things are called what they are, one or two of them', () => {
    const api = runtime(), { ui, g, seen } = lessonRun(api), line = o => { seen.lesson = null; g.course.obstacles = [{ meetX: 600, worldX: 600, press: [400, 500], ...o }]; return ui.lessonLine(g, seen); };
    for (const [type, words] of [['hay', 'A stack of hay'], ['snowbank', 'A snowdrift'], ['logpile', 'A pile of logs'], ['cinders', 'A mound of cinders'], ['groyne', 'Beach posts']]) assert.equal(line({ type }), `${words}. Wait for it…`);
    assert.equal(line({ type: 'tumbleweed' }), 'A tumbleweed. Wait for it…'); assert.equal(line({ type: 'tumbleweed', twin: true }), 'Two tumbleweeds. Wait for it…'); assert.equal(line({ type: 'snowball', twin: { gap: 60 } }), 'Two snowballs. Wait for it…');
});

test('the line of help says wait, then now for exactly as long as a press works, then nothing', () => {
    const api = runtime(), { ui, g, seen } = lessonRun(api), at = distance => { g.distance = distance; return [ui.lessonLine(g, seen), seen.cue]; };
    const o = { type: 'crabs', meetX: 700, worldX: 700, press: [400, 550] }; g.course.obstacles = [o];
    assert.deepEqual(at(0), ['Crabs. Wait for it…', 'wait']); assert.ok(seen.cuePart < .1);
    assert.deepEqual(at(380), ['Crabs. Wait for it…', 'wait']); assert.ok(seen.cuePart > .9);
    assert.deepEqual(at(400), ['Press now!', 'now'], 'the first one says what to do'); assert.deepEqual(at(549), ['Press now!', 'now']); assert.deepEqual(at(551), ['', '']);
    // Someone who has done it once is only told when. The press itself ends the line, whether it came early or in time.
    seen.lesson = null; ui.lessons.leap = 1; assert.deepEqual(at(410), ['Now!', 'now']);
    g.lastTakeoff = { distance: 420 }; g.character.planting = .2; assert.deepEqual(at(430), ['', '']);
    g.character.planting = 0; g.character.isJumping = true; assert.deepEqual(at(440), ['', '']);
    // Still coming down from the leap before this one is no answer to it.
    seen.lesson = null; g.lastTakeoff = { distance: 100 }; assert.deepEqual(at(450), ['Now!', 'now']); g.character.isJumping = false;
    // A ramp is answered by a kick, which the dog keeps until the top.
    g.course.obstacles = []; seen.lesson = null; g.course.surfaces = [{ climb: true, width: 156, worldX: 622, kind: 'log-ramp', press: [500, 690] }];
    assert.equal(at(300)[0], 'A ramp. Wait for the top…'); assert.deepEqual(at(520), ['Now!', 'now']); g.kickAt = 1; assert.deepEqual(at(530), ['', '']);
    // Every stone of a crossing is called, and so is the leap back to dry land if the water says when.
    g.course.surfaces = []; g.kickAt = null; seen.lesson = null; const stone = (i, start) => ({ front: 58, stone: true, segmentIndex: i, worldStart: start, worldEnd: start + 200, y: 542, press: [start - 200, start - 60] });
    g.course.platforms = [stone(0, 700), stone(1, 1100)]; g.course.obstacles = [{ type: 'tide', gap: true, crossing: true, meetX: 1100, worldX: 1100, width: 900, press: [1250, 1330] }];
    assert.equal(at(300)[0], 'Stepping stones. Wait for it…'); assert.equal(at(520)[0], 'Now!'); assert.equal(at(735)[0], 'Next stone. Wait for it…'); assert.equal(at(1135)[0], 'Far bank. Wait for it…'); assert.deepEqual(at(1260), ['Now!', 'now']);
    g.course.platforms = []; g.course.obstacles = [];
    // Where the trail does not say when a press works, the plain line waits for the last second.
    g.course.surfaces = []; g.kickAt = null; seen.lesson = null; g.course.obstacles = [{ type: 'fence', meetX: 1700, worldX: 1700 }];
    assert.deepEqual(at(1200), ['', '']); assert.deepEqual(at(1400), ['Press once to leap', '']);
});

test('the line of help never stands on a prize: in the sky ahead of the dog, or on a phone under the trail', () => {
    const api = runtime(), kinds = vm.runInContext('TRAIL_KINDS', api.context), tallest = Math.max(...Object.values(kinds).map(kind => (kind.h || kind.round)[1]));
    // Trail units to pixels at 390x844, 844x390, 1024x768 and 1440x900, as Game.render sets them.
    for (const [scale, ground, dog, height, portrait] of [[.39, 650, 62, 844, true], [.476, 343, 95, 390, false], [.826, 676, 165, 768, false], [1.098, 792, 220, 900, false]]) {
        const style = {}, seen = {}, ui = Object.create(api.GameUI.prototype), low = scale < .6;
        ui.elements = { runHint: { dataset: {}, classList: { add() {}, toggle: (name, on) => { seen[name] = on; } }, style: { setProperty: (name, value) => { style[name] = parseFloat(value); } } } };
        ui.placeHint({ portrait, camera: { scale, groundScreenY: ground, dogScreenX: dog } }); assert.equal(seen.low, low);
        if (low) { assert.ok(style['--hint-y'] >= ground + 6, 'under the paws'); assert.ok(style['--hint-y'] + 36 <= height, 'and all of it in the picture'); if (portrait) assert.equal(style['--hint-x'], 14, 'with the whole width to itself'); continue; }
        assert.ok(style['--hint-x'] > dog + 110 * scale, 'past the nose'); assert.ok(style['--hint-x'] < dog + 200 * scale, 'and not far from it');
        assert.ok(style['--hint-y'] < ground - (tallest + 84 + 40) * scale, 'above what stands on raised ground');
        assert.ok(style['--hint-y'] - 34 > 60, 'below the strip along the top');
    }
});

test('a bump is looked back on in a glance, and never in front of what is coming', () => {
    const api = runtime(), game = gameFor(api, 0, 1, 1), ui = Object.create(api.GameUI.prototype), said = [];
    ui.game = game; ui.lessons = { leap: 9 }; ui.hint = (...line) => said.push(line); ui.placeHint = () => {};
    const seen = { lesson: null, toast: '', toastLeft: 0, toastAt: 0 }, say = () => { ui.coach(game, seen); return said.at(-1)[0]; };
    game.toast = 'First fences'; game.toastTime = 0; const fence = game.course.obstacles[0]; game.distance = fence.meetX - 60; game.bump(fence);
    game.lastBumpFree = true; assert.equal(say(), 'That one’s free.\nThat one needed a press.');
    game.lastBumpFree = false; assert.equal(say(), 'That one needed a press.');
    game.lastBumpFree = true; game.forgivingExplorer = true; assert.equal(say(), 'That one needed a press.', 'Explorer has no hearts to spare');
    game.lastFailure = { ...game.lastFailure, diagnosis: 'late-takeoff' }; assert.equal(say(), 'Too late that time.'); game.lastFailure = { ...game.lastFailure, diagnosis: 'early-takeoff' }; assert.equal(say(), 'Too early that time.');
    // The next thing to leap takes the line at once, even while the game still holds the message.
    const next = game.course.obstacles.find(o => o !== fence && o.press); ui.lessons.leap = 0; game.gameSpeed = game.baseSpeed; game.distance = next.press[0] - 60; assert.match(say(), /Wait for it…$/); assert.equal(said.at(-1)[1], 'wait');
    game.distance = next.press[0] + 5; assert.match(say(), /^(Press n|N)ow!$/); ui.lessons.leap = 9; seen.lesson = null;
    assert.equal(say(), '', 'and what has made way does not come back');
    game.toastTime = 2.7; seen.toastLeft = 0; seen.toastOver = false; assert.equal(say(), 'Too early that time.'); game.playTime += 1.6; game.toastTime = 1.1; assert.equal(say(), '', 'gone after a second and a half');
});

test('out of hearts, the card says what happened and what to do, for one thing or for many', () => {
    const api = runtime(), tip = (track, mode, obstacleId, diagnosis, beatId, change = () => {}) => {
        const game = gameFor(api, track, mode, 0), ui = Object.create(api.GameUI.prototype); ui.game = game; const found = game.course.obstacles.find(o => o.type === obstacleId);
        change(game); game.lastFailure = { obstacleId, diagnosis, beatId: beatId || found?.beatId, message: 'plain' }; return ui.failureTip();
    };
    assert.equal(tip(2, 1, 'groyne', 'late-takeoff'), 'Buddy bumped the beach posts. Press a little sooner.');
    assert.equal(tip(2, 1, 'groyne', 'no-jump'), 'Buddy ran into the beach posts. Press once to leap over them.'); assert.equal(tip(0, 1, 'fence', 'no-jump'), 'Buddy ran into a fence. Press once to leap over it.');
    assert.equal(tip(2, 1, 'crabs', 'early-takeoff'), 'Buddy came down on the crabs. Let them come a little closer.');
    assert.equal(tip(0, 1, 'tumbleweed', 'late-takeoff', null, game => { for (const o of game.course.obstacles) if (o.type === 'tumbleweed') o.twin = true; }), 'Buddy bumped two tumbleweeds. Press a little sooner.');
    assert.equal(tip(3, 1, 'brook', 'no-jump'), 'Buddy splashed into the brook. Press just before the edge.'); assert.equal(tip(4, 1, 'fissure', 'late-takeoff'), 'Buddy stepped on the glowing ground. Press a little sooner.');
    assert.equal(tip(2, 1, 'searock', 'no-jump', 'rocks'), 'Buddy missed a stone. Press once for each stone.'); assert.equal(tip(4, 1, 'column', 'no-jump', 'stairs'), 'Buddy bumped the step. Press once to leap up.');
    assert.equal(tip(3, 1, 'bough', 'should-stay-low'), 'Buddy leapt into a low branch. Stay down and run under it.');
    const giant = game => { const o = game.course.obstacles.find(item => item.giant); for (const s of game.course.surfaces) if (s.beatId === o.beatId) s.used = true; };
    assert.equal(tip(1, 2, 'snowdog', 'needs-kick', null, giant), 'Buddy didn’t quite clear a giant snow dog. Press right at the top of the ramp.');
    assert.equal(tip(1, 2, 'snowdog', 'no-jump'), 'Buddy missed the ramp. Stay down and run up it.');
    assert.equal(tip(0, 1, 'something new', 'no-jump', 'fences'), 'plain'); // no name for it yet: the game's own words
    const ui = Object.create(api.GameUI.prototype); ui.game = gameFor(api, 0, 1, 0); assert.equal(ui.failureTip(), 'Another go?');
});

test('a rosette is a rosette: counted as it is caught, and each missing one says where it hides', () => {
    const api = runtime(), game = gameFor(api, 2, 1, 0), ui = Object.create(api.GameUI.prototype), said = []; ui.game = game; ui.lessons = {}; ui.hint = (...line) => said.push(line); ui.placeHint = () => {};
    const run = { lesson: null, toast: '', toastLeft: 0, toastAt: 0, souvenirs: 0, rosetteAt: -9 }; game.course.obstacles = []; game.course.surfaces = []; game.course.platforms = []; game.course.bowls = []; game.playTime = 20; ui.coach(game, run);
    game.souvenirs = 1; game.notify('Pearl shell found'); ui.coach(game, run); assert.deepEqual(said.at(-1).slice(0, 2), ['Rosette 1 of 3', 'prize']);
    game.playTime += 1.8; ui.coach(game, run); assert.equal(said.at(-1)[0], '', 'the other name for it is never said');
    for (let track = 0; track < 5; track++) {
        const course = gameFor(api, track, 2, 0).course, places = course.pickups.filter(p => p.type === 'souvenir').map(p => api.GameUI.rosettePlace(course, p));
        assert.equal(new Set(places).size, 3); for (const place of places) { assert.match(place, /^(Up on|High over|Over|Off|Where) /); assert.ok(place.length <= 24, place); }
    }
});

test('best runs hold only runs on the trails of today, and every earlier run stays readable apart',()=>{
 const api=runtime(),{Storage,GameUI}=api,put=(key,value)=>api.saved.set(key,JSON.stringify(value));
 assert.equal(Storage.getEarlierRecords().length,0);
 const v4=(layout,score,capabilityProfile='dog-bodies-v1')=>({version:4,rulesId:'explorer-recovery-v1',courseVersion:3,courseLayoutId:layout,capabilityProfile,stars:2,score,time:61.2,souvenirs:1,completions:1,sections:[]});
 const today=Storage.todaysLayout('texas');
 put('barkour_adventure_records_v4',{'texas:EASY:fixed':v4(today,7001),'coast:EASY:fixed':v4('coast-v3-recovery-4',5005)});
 put('barkour_adventure_records_v4_archive',[{key:'texas:EASY:fixed',archivedAt:5,record:v4('texas-v3-recovery-4',4004)}]);
 put('barkour_adventure_records_v3',{'texas:EASY:variable':{version:3,stars:2,score:321,souvenirs:1,time:48}});
 put('barkour_adventure_records_v2',{'texas:HARD:fixed':{version:2,stars:1,score:80,souvenirs:0,time:66}});
 put('barkour_adventure_records_v1',{'ember:MEDIUM':{score:55,stars:3},'texas:EASY:nonsense':{score:1},'texas:HARD':null});
 const before=JSON.stringify([...api.saved]);
 assert.deepEqual(Object.keys(Storage.getTodaysRecords()),['texas:EASY:fixed']);assert.equal(Storage.getTodaysRecords()['texas:EASY:fixed'].score,7001);
 assert.deepEqual(Array.from(Storage.getEarlierRecords(),run=>run.score),[5005,4004,321,80,55]);
 const markup=GameUI.earlierRuns(Storage.getEarlierRecords(),count=>`S${count}`);
 for(const text of [/5,005/,/4,004/,/holding to leap/,/1:06\.0/,/>55</,/S3/])assert.match(markup,text);
 assert.doesNotMatch(markup,/7,001|Mosswood/);assert.equal(JSON.stringify([...api.saved]),before,'reading changes nothing');
});

test('the card, the photo and the record tell one time', () => {
    const api = runtime(), { FinishPhoto } = vm.runInContext('({FinishPhoto})', api.context), game = gameFor(api, 2, 0, 1); toTheLine(game);
    game.playTime = 61.94; game.wallTime = 68.8; cross(game); // an upright phone used to run a tenth slower by the wall
    const shown = FinishPhoto.time(FinishPhoto.runTime(game)), record = api.Storage.getTodaysRecords()['coast:EASY:fixed'];
    assert.equal(FinishPhoto.time(game.finishPhoto.seconds), shown); assert.equal(FinishPhoto.time(record.time), shown); assert.equal(record.time, game.playTime);
    assert.equal(FinishPhoto.time(api.Storage.getFittedFinishPhotos()[0].seconds), shown);
    assert.equal(FinishPhoto.runTime({ course: {}, wallTime: 50, playTime: 45 }), 50, 'earlier trails keep the clock their photos were made with');
});

test('after a pause the line counts down beside the dog, and only then goes on teaching', () => {
    const api = runtime(), game = gameFor(api, 0, 0, 0), ui = Object.create(api.GameUI.prototype), said = [];
    ui.lessons = {}; ui.placeHint = () => {}; ui.hint = (...line) => said.push(line);
    const run = { lesson: null, toast: '', toastLeft: 0, toastAt: 0 }, at = left => { game.resumeIn = left; ui.coach(game, run); return said.at(-1); };
    game.distance = game.course.obstacles[0].meetX - 500; game.course.obstacles[0].press = [0, 1e5];
    assert.deepEqual(at(1.5), ['2', 'ready', 0]); assert.equal(at(.75)[2], .5); assert.equal(at(.4)[0], '1'); assert.equal(at(0)[0], 'Press now!');
    assert.equal(ui.running({ state: 'PLAYING', resumeIn: undefined }), true); assert.equal(ui.running({ state: 'PAUSED', resumeIn: 1 }), false); assert.equal(ui.running({ state: 'COUNTDOWN' }), false);
    delete game.resumeIn; ui.coach(game, run); assert.equal(said.at(-1)[1], 'now', 'nothing at all where the game does not offer it');
});

test('someone on glass is told to tap, someone at a keyboard to press', () => {
    const api = runtime(), game = gameFor(api, 0, 1, 0), ui = Object.create(api.GameUI.prototype), said = [];
    ui.game = game; ui.lessons = { leap: 0 }; ui.placeHint = () => {}; ui.hint = text => said.push(text);
    const run = { lesson: null, toast: '', toastLeft: 0, toastAt: 0 }, fence = game.course.obstacles[0]; fence.press = [fence.meetX - 400, fence.meetX - 200]; game.distance = fence.meetX - 300;
    game.toastTime = 0; ui.touch = true; ui.coach(game, run); assert.equal(said.at(-1), 'Tap now!');
    ui.touch = false; ui.coach(game, run); assert.equal(said.at(-1), 'Press now!');
    ui.touch = true; assert.equal(ui.say('A touch late. Press a little sooner.'), 'A touch late. Tap a little sooner.');
    // The word for a timed launch is taught by doing it, a few times.
    fence.passed = true; run.lesson = null; game.lastPraise = { kind: 'kick', at: game.playTime }; game.distance = 0; ui.coach(game, run); assert.equal(said.at(-1), 'Perfect timing!');
    ui.lessons.ramp = 4; ui.coach(game, run); assert.equal(said.at(-1), '');
});
