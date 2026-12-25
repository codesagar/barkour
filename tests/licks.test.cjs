// Coming home, the dog who waited gets up from his bow, comes over and licks the winner (Thanks in js/homecoming.js): the two meet, touch and
// answer each other whichever dog ran, and nothing about it belongs to the run.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..'), STEP = 1 / 120, K = 224 / 512;

function runtime() {
    const context = vm.createContext({ console, window: { addEventListener() {}, devicePixelRatio: 1 }, document: { addEventListener() {} }, performance: { now: () => 0 }, setTimeout: () => 0, clearTimeout() {}, localStorage: { getItem: () => null, setItem() {} } });
    for (const file of ['config','pet-manifest','storage','character-assets','dog-body','dog-rig','dog-shell-data','dog-shell','dog-stage','character','tracks','trails','trail-days','trail-light','art','background','collision','homecoming','finish-photo','game-ui','game']) vm.runInContext(fs.readFileSync(path.join(root, 'js', `${file}.js`), 'utf8'), context);
    vm.runInContext('DogShell.ready = shell => Boolean(shell); DogShell.draw = () => true;', context);
    return vm.runInContext('({CHARACTER_ASSETS,Character,Background,Game,Homecoming,Thanks,DOG_SHELL_DATA})', context);
}
const paint = () => { const drawn = { fills: 0 }, stops = { addColorStop() {} }; return new Proxy({ drawn, createLinearGradient: () => stops, createRadialGradient: () => stops, fill: () => { drawn.fills++; } }, { get: (o, k) => k in o ? o[k] : () => {}, set: () => true }); };
function crossed(api, dog, { mode = 0, quiet = false, press = null } = {}) {
    const game = Object.create(api.Game.prototype);
    Object.assign(game, { canvas: { width: 1600, height: 800, clientWidth: 1440, clientHeight: 800 }, viewWidth: 1400, selectedTrackIndex: 0, selectedSpeedIndex: mode, selectedCharacterIndex: dog, speedOptions: ['EASY','MEDIUM','HARD'], dogSprites: api.CHARACTER_ASSETS, character: new api.Character(api.CHARACTER_ASSETS[dog], 260),
        background: new api.Background({ width: 1600, height: 800 }), audio: { unlock() {}, play() {}, stop() {}, pause() {}, update() {} }, uiTime: 0, reducedMotion: quiet, lowQuality: false });
    game.startGame({ day: 1 }); game.state = 'PLAYING'; game.character.setState('run');
    for (const o of game.course.obstacles) o.passed = true; for (const s of game.course.surfaces) s.used = true; for (const p of game.course.pickups) p.missed = true;
    game.distance = game.course.length - 900; const ctx = paint();
    for (let i = 0; i < 900 && game.state === 'PLAYING'; i++) { if (press !== null && game.course.length - game.distance < press) { press = null; game.jump(); } game.updatePlaying(STEP); game.homecoming.drawBehind(ctx, game.viewDistance); }
    assert.equal(game.state, 'COMPLETE'); return { game, home: game.homecoming, ctx };
}
// A point painted on a head, in trail pixels: x along the trail from the gate, y up from the ground.
function on(api, asset, pose, [u, v], x, side) {
    const shell = api.DOG_SHELL_DATA[asset.assetId], [jx, jy] = shell.head.joint, a = pose.head.angle, X = (u - jx) * shell.scale, Y = (v - jy) * shell.scale;
    return { x: x + side * (pose.head.x + X * Math.cos(a) - Y * Math.sin(a) - pose.rootX) * K, y: -(pose.head.y + X * Math.sin(a) + Y * Math.cos(a) - pose.rootY) * K };
}
const NOSE = { buddy: [1066, 240], neet: [995, 242] };
function faces(api, { game, home }) {
    const mate = home.mate, winner = game.character, a = winner.runner.rig.pose, b = mate.rig.pose, wx = home.gone, mx = home.mateAt - mate.at * K, id = winner.asset.assetId, other = mate.asset.assetId;
    return { nose: on(api, winner.asset, a, NOSE[id], wx, 1), his: on(api, mate.asset, b, NOSE[other], mx, -1), cheek: on(api, winner.asset, a, api.Thanks.mouth(id).cheek, wx, 1), lip: on(api, mate.asset, b, api.Thanks.mouth(other).lip, mx, -1), shut: a.blink === 1, look: a.head.angle };
}

test('whoever ran, the other gets up, comes to him and licks him, and he shuts his eyes and lifts his chin to it', () => {
    const api = runtime();
    for (const dog of [0, 1]) for (const mode of [0, 2]) for (const press of [null, 60]) {
        const scene = crossed(api, dog, { mode, press }), { game, home, ctx } = scene, who = `dog ${dog}, mode ${mode}, leap ${press}`; assert.ok(home.mate.low > .8, `${who}: in his bow as the winner comes in`);
        let shown = null, laps = 0, was = -1, shut = 0, licking = 0, deepest = 0; const reach = [];
        for (let i = 0; i < 120 * 9; i++) {
            game.update(1000 / 120); if (home.shown && shown === null) shown = home.time; const at = faces(api, scene), thanks = home.thanks;
            if (!thanks || home.time < .3) continue;
            // Side by side in profile a nose may rest against a muzzle, but no head goes into the other.
            deepest = Math.max(deepest, at.nose.x - at.his.x);
            if (thanks.lap >= 0) { licking++; if (at.shut) shut++; if (Math.floor(thanks.lap) !== was) laps++; if (thanks.lap % 1 > .2 && thanks.lap % 1 < .6) { reach.push(Math.hypot(at.cheek.x - at.lip.x, at.cheek.y - at.lip.y)); assert.ok(at.his.y < at.nose.y, `${who}: from below`); } }
            was = Math.floor(thanks.lap);
        }
        const first = home.thanks.first; assert.ok(first > 1.6 && first < 2.5, `${who}: first lick after ${first}`); assert.ok(shown > first + 1.1 && shown < first + 1.4 && shown < api.Homecoming.LATEST + .1, `${who}: the card waits for it, ${shown}`);
        assert.ok(laps >= 10, `${who}: ${laps} laps in nine seconds, most of them beside the card`); assert.ok(shut / licking > .85, `${who}: eyes shut`);
        assert.ok(deepest < 17, `${who}: noses pass by ${deepest.toFixed(1)}`); assert.ok(Math.max(...reach) < 24 && Math.min(...reach) > 3, `${who}: the tongue has ${Math.min(...reach).toFixed(1)} to ${Math.max(...reach).toFixed(1)} to go`);
        ctx.drawn.fills = 0; home.thanks.lap = .3; home.thanks.draw(ctx, 0, 600, 100, 600, 224); assert.ok(ctx.drawn.fills > 0, 'a tongue'); home.thanks.lap = -1; ctx.drawn.fills = 0; home.thanks.draw(ctx, 0, 600, 100, 600, 224); assert.equal(ctx.drawn.fills, 0, 'and only then');
    }
});

test('he gets up forward: the forepaws stay where they were put, and each hind paw takes one step after them', () => {
    const api = runtime(), { game, home } = crossed(api, 0), mate = home.mate, start = {}, path = {};
    while (!mate.coming) game.update(1000 / 120);
    for (let i = 0; i < 360; i++) { game.update(1000 / 120); const pose = mate.rig.pose; for (const leg of pose.legs) { const x = leg.joints.at(-1).x; start[leg.id] ??= x; (path[leg.id] ??= []).push(x - start[leg.id]); assert.ok(leg.slip < 2, `${leg.id} keeps its paw`); } }
    for (const id of ['foreNear', 'foreFar']) assert.ok(Math.max(...path[id].map(Math.abs)) < 6, `${id}: ${Math.max(...path[id].map(Math.abs)).toFixed(1)}`);
    for (const id of ['hindNear', 'hindFar']) { assert.ok(Math.abs(path[id].at(-1) - api.Homecoming.OVER) < 6, id); path[id].reduce((a, b) => { assert.ok(b >= a - .5, `${id} never steps back`); return b; }); }
});

test('a press still brings the card at once, the licks go on beside it, and the next run starts with a dog of its own', () => {
    const api = runtime(), { game, home } = crossed(api, 1); while (home.time < .9) game.update(1000 / 120);
    home.press(); assert.equal(home.shown, true); for (let i = 0; i < 300; i++) game.update(1000 / 120); assert.ok(home.thanks.first > 0 && home.thanks.round + (home.thanks.lap >= 0) > 0, 'licked all the same');
    const rig = game.character.runner.rig; assert.ok(Object.hasOwn(rig, 'aims')); game.startGame({ day: 1 }); assert.equal(Object.hasOwn(game.character.runner.rig, 'aims'), false); assert.equal(game.homecoming.thanks, null);
});

test('with fewer effects he stands by, leans in and gives one slow lick at a time', () => {
    const api = runtime(), scene = crossed(api, 0, { quiet: true }), { game, home } = scene, mate = home.mate; let shown = null, laps = 0, was = -1, jump = 0, last = null;
    for (let i = 0; i < 120 * 9; i++) { game.update(1000 / 120); if (home.shown && shown === null) shown = home.time; const x = mate.rig.pose.head.x + mate.at * 0, lap = home.thanks.lap; assert.ok(mate.low < .01, 'no bow'); if (last !== null) jump = Math.max(jump, Math.abs(x - last)); last = x; if (lap >= 0 && was < 0) laps++; was = lap; }
    assert.ok(shown < 1.5); assert.ok(laps >= 2 && laps <= 4, `${laps} licks`); assert.ok(jump < 1.6, `moves ${jump.toFixed(2)} at most in a step`); assert.ok(home.thanks.first > 1.5);
});

test('out of hearts nobody comes to lick, and there is no waiting for it', () => {
    const api = runtime(), game = crossed(api, 0).game; game.selectedSpeedIndex = 1; game.startGame({ day: 1 }); game.state = 'PLAYING'; game.hearts = 1; game.bump(game.course.obstacles[1]); assert.equal(game.state, 'GAME_OVER');
    for (let i = 0; i < 240; i++) game.update(1000 / 120); assert.equal(game.homecoming.thanks, null); assert.equal(game.homecoming.shown, true); assert.equal(Object.hasOwn(game.character.runner.rig, 'aims'), false);
});
