// Shared by day-2, day-3 and day-4.test.cjs: one of a trail's later days, played on all five
// trails in every mode by both dogs. Kept in three files so that they run side by side.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

const FILES = ['config','pet-manifest','storage','character-assets','dog-body','character','tracks','trails','trail-days','trail-light','art','trail-art','background','collision','homecoming','finish-photo','game-ui','game'];
function runtime() {
    const saved = new Map(), context = vm.createContext({ console, window: { addEventListener() {}, devicePixelRatio: 1 }, document: { addEventListener() {} }, performance: { now: () => 0 }, setTimeout: () => 0, clearTimeout() {},
        matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) } });
    for (const file of FILES) vm.runInContext(fs.readFileSync(path.join(root, 'js', `${file}.js`), 'utf8'), context);
    return Object.assign(vm.runInContext('({CONFIG,Storage,CHARACTER_ASSETS,Character,TRACKS,Course,Background,DAYLIGHT,TRAIL_LIGHT,Daylight,Game,GameUI,FinishPhoto,TRAIL_SCORES,TRAIL_DAYS,TrailDays,WISH_KINDS,Wish})', context), { saved });
}
const MODES = ['EASY', 'MEDIUM', 'HARD'], STEP = 1 / 120;
function gameFor(api, track, mode, dog, options = {}) {
    const game = Object.create(api.Game.prototype);
    Object.assign(game, { canvas: { width: 1600, height: 800, clientHeight: 800 }, viewWidth: 1400, selectedTrackIndex: track, selectedSpeedIndex: mode, selectedCharacterIndex: dog, speedOptions: MODES,
        dogSprites: api.CHARACTER_ASSETS, character: new api.Character(api.CHARACTER_ASSETS[dog], 260), background: new api.Background({ width: 1600, height: 800 }),
        audio: { unlock() {}, play() {}, stop() {}, pause() {}, update() {} }, uiTime: 0, reducedMotion: true, lowQuality: false });
    game.character.follow = () => {}; game.background.update = () => {};
    game.startGame(options); game.state = 'PLAYING'; game.character.setState('run'); return game;
}
const pressed = course => [...course.obstacles, ...course.surfaces, ...course.platforms].filter(item => item.press).sort((a, b) => a.press[0] - b.press[0]);
// Presses once for each thing that needs it, this far through its stretch, and wherever `also` says.
function play(game, share = .5, also = []) {
    const at = [...pressed(game.course).map(({ press: [from, to] }) => from + (to - from) * share), ...also].sort((a, b) => a - b); let next = 0;
    for (let i = 0; i < 120 * 130 && game.state === 'PLAYING'; i++) { while (next < at.length && game.distance >= at[next]) { game.jump(); next++; } game.updatePlaying(STEP); }
    return game;
}
const idle = game => { for (let i = 0; i < 120 * 130 && game.state === 'PLAYING'; i++) game.updatePlaying(STEP); return game; };

function checkDay(day) {
    const api = runtime(), everywhere = visit => { for (let track = 0; track < 5; track++) for (const mode of [0, 1, 2]) for (const dog of [0, 1]) visit(track, mode, dog, `${api.TRACKS[track].id}, ${api.TrailDays.name(api.TRACKS[track].id, day)}, ${MODES[mode]}, ${api.CHARACTER_ASSETS[dog].assetId}`); };
    test(`day ${day}: whole on every trail, about as long as the first, with something of its own`, () => {
        everywhere((track, mode, dog, name) => {
            const { course } = gameFor(api, track, mode, dog, { day }), prizes = course.pickups.filter(p => p.type === 'souvenir'), first = api.TRAIL_SCORES[course.track.id];
            assert.equal(course.layoutId, `${course.track.id}-v3-recovery-5-day-${day}`); assert.equal(api.Storage.layoutMatchesTrack(course.track.id, course.layoutId), true);
            assert.equal(prizes.map(p => p.slot).sort().join(), '0,1,2', name); assert.equal(course.bowls.length, 1, name); assert.equal(course.obstacles.filter(o => o.giant).length, 1, name);
            assert.ok(course.obstacles.filter(o => o.smash).length >= 7, `${name}: something to run through`);
            const [from, to] = course.mode.speed, seconds = course.length * Math.log(to / from) / (60 * (to - from)); assert.ok(seconds > 58 && seconds < 92, `${name} lasts ${seconds.toFixed(1)} s`);
            if (!dog && mode === 1) assert.notEqual(course.score.acts.map(a => a.MEDIUM).join(), first.acts.map(a => a.MEDIUM).join(), name);
            // The card names each rosette by its letter, so the letters have to stand in the order of the trail.
            const hangs = { S: 'step', P: 'stone', W: 'giant', '=': 'ledge' }; for (const p of prizes) { const letter = course.score.rosettes[p.slot], act = course.score.acts.find(a => a.id === p.beatId); assert.ok(act[MODES[mode]].includes(letter), `${name}: ${letter} is not in ${act.name}, ${hangs[letter] || ''}`); }
        });
    });
    test(`day ${day}: pressing where the trail says to gets home clean, early or late`, () => {
        everywhere((track, mode, dog, name) => { for (const share of mode === 2 ? [.12, .5, .88] : [.12, .88]) {
            const game = play(gameFor(api, track, mode, dog, { day }), share); assert.equal(game.state, 'COMPLETE', `${name} at ${share}`); assert.equal(game.damage, 0, `${name} at ${share}: ${game.lastFailure?.obstacleId} in ${game.lastFailure?.beatId}`);
        } });
    });
    test(`day ${day}: a bump that is called free costs nothing, and any other costs one heart`, () => {
        everywhere((track, mode, dog, name) => {
            if (!mode) return; const game = gameFor(api, track, mode, dog, { day }); let bumps = 0;
            for (let i = 0; i < 120 * 60 && game.state === 'PLAYING'; i++) { const { damage, hearts } = game; game.updatePlaying(STEP); if (game.damage > damage) { bumps++; assert.equal(hearts - game.hearts, game.lastBumpFree ? 0 : 1, `${name}: bump ${bumps}`); if (game.lastBumpFree) assert.equal(bumps, 1, name); } }
            assert.equal(game.state, 'GAME_OVER', name);
        });
    });
    test(`day ${day}: a missed press never costs two hearts`, () => {
        for (let track = 0; track < 5; track++) for (const mode of [1, 2]) for (let first = 0; first < 4; first++) {
            const game = gameFor(api, track, mode, first % 2, { day }), plan = pressed(game.course), missed = plan.filter((_, i) => i % 4 === first).length; game.hearts = game.maxHearts = 99; let next = 0;
            for (let i = 0; i < 120 * 130 && game.state === 'PLAYING'; i++) {
                const item = plan[next];
                if (item) { const low = item.pressLow && game.character.y > game.course.groundAt(game.distance) - 60, [from, to] = low ? item.pressLow : item.press; if (game.distance >= (from + to) / 2) { if (next % 4 !== first) game.jump(); next++; } }
                game.updatePlaying(STEP);
            }
            assert.equal(game.state, 'COMPLETE'); assert.ok(game.damage <= missed, `${api.TRACKS[track].id}, day ${day}, ${MODES[mode]}: ${missed} missed, ${game.damage} bumps`);
        }
    });
    test(`day ${day}: all three rosettes can come home in one clean run`, () => {
        everywhere((track, mode, dog, name) => {
            if ((track + mode + dog) % 2) return; // every trail and mode, and each dog on half of them
            // What the plain plan leaves out: a leap off the top stair, and leaps from ledge to ledge where a ramp leads up to them.
            const plain = play(gameFor(api, track, mode, dog, { day })), left = plain.course.pickups.filter(p => p.type === 'souvenir' && !p.collected).map(p => [p, plain.course.score.rosettes[p.slot]]); if (!left.length) return;
            const pace = 60 * plain.course.paceAt(plain.course.length / 2), also = left.flatMap(([p, letter]) => letter === '=' ? plain.course.platforms.filter(ledge => ledge.beatId === p.beatId && !ledge.front).map(ledge => ledge.worldEnd - 120) : [p.worldX - pace * .78]);
            const game = play(gameFor(api, track, mode, dog, { day }), .5, also); assert.equal(game.souvenirs, 3, `${name}: ${left.map(([, letter]) => letter)}`); assert.equal(game.damage, 0, name);
        });
    });
}
module.exports = { runtime, gameFor, pressed, play, idle, checkDay, MODES, STEP };
