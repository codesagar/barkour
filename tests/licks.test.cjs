// Coming home, the dog who waited gets up from his bow, comes over and licks the winner (Thanks in js/homecoming.js): the two meet, touch and
// answer each other whichever dog ran, the way dogs do in photos of it, and nothing about it belongs to the run.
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
    const at = (p, jaw) => { const q = api.Thanks.place(mate.asset, b, p, mx, 0, -1, K, jaw); return { x: q.x, y: -q.y }; }, L = api.Thanks.mouth(other), W = api.Thanks.mouth(id);
    return { nose: on(api, winner.asset, a, NOSE[id], wx, 1), his: on(api, mate.asset, b, NOSE[other], mx, -1), lips: on(api, winner.asset, a, W.face[2], wx, 1), chin: on(api, winner.asset, a, W.face[0], wx, 1), lip: at(L.lip, b.mouth), joint: { x: mx - (b.head.x - b.rootX) * K, y: -(b.head.y - b.rootY) * K }, shut: a.blink === 1, tilt: -b.head.angle * 180 / Math.PI, look: a.head.angle * 180 / Math.PI, turn: (b.neckAngle - b.head.angle) * 180 / Math.PI, mouth: b.mouth };
}

test('whoever ran, the other gets up, comes to him and licks him, with his muzzle up and his mouth open, and he shuts his eyes', () => {
    const api = runtime();
    for (const dog of [0, 1]) for (const mode of [0, 2]) for (const press of [null, 60]) {
        const scene = crossed(api, dog, { mode, press }), { game, home, ctx } = scene, who = `dog ${dog}, mode ${mode}, leap ${press}`; assert.ok(home.mate.low > .8, `${who}: in his bow as the winner comes in`);
        let shown = null, laps = 0, was = -1, shut = 0, licking = 0, deepest = -99, last = null, jump = 0, sweep = []; const reach = [], swept = [];
        for (let i = 0; i < 120 * 9; i++) {
            game.update(1000 / 120); if (home.shown && shown === null) shown = home.time; const at = faces(api, scene), thanks = home.thanks;
            if (!thanks || home.time < .3) continue;
            if (last && home.mate.come > .5) jump = Math.max(jump, Math.hypot(at.joint.x - last.x, at.joint.y - last.y)); last = at.joint;
            if (Math.abs(at.nose.y - at.his.y) < 3) deepest = Math.max(deepest, at.nose.x - at.his.x);
            if (thanks.lap >= 0) {
                licking++; if (at.shut) shut++; if (Math.floor(thanks.lap) !== was) { laps++; if (sweep.length) swept.push(Math.max(...sweep) - Math.min(...sweep)); sweep = []; } const p = thanks.lap % 1; sweep.push(at.lip.y);
                if (p > .2 && p < .62) { reach.push(Math.hypot(at.lips.x - at.lip.x, at.lips.y - at.lip.y)); assert.ok(at.mouth > .95, `${who}: the mouth is open while the tongue is out`); assert.ok(at.tilt > 18 && at.tilt < 42, `${who}: muzzle up by ${at.tilt.toFixed(0)} degrees`); assert.ok(Math.abs(at.look) < 14, `${who}: the winner's head is level, ${at.look.toFixed(0)}`); assert.ok(at.turn < 92, `${who}: his neck comes up behind the head, ${at.turn.toFixed(0)}`); }
                if (Math.abs(p - .16) < .01) assert.ok(at.lip.y < at.chin.y, `${who}: it begins below the chin`); if (Math.abs(p - .62) < .01) assert.ok(at.lip.y > at.lips.y - 1 && at.lip.y < at.nose.y, `${who}: and ends past the lips, under the nose`);
            } else assert.equal(at.mouth, 0, `${who}: mouth shut in between`);
            was = Math.floor(thanks.lap);
        }
        const first = home.thanks.first; assert.ok(first > 1.6 && first < 2.5, `${who}: first lick after ${first}`); assert.ok(shown > first + 1.1 && shown < first + 1.4 && shown < api.Homecoming.LATEST + .1, `${who}: the card waits for it, ${shown}`);
        assert.ok(laps >= 8, `${who}: ${laps} laps in nine seconds, most of them beside the card`); assert.ok(shut / licking > .85, `${who}: eyes shut`);
        // The sweep of the head is what one sees of a lick from afar.
        assert.ok(Math.min(...swept) > 13 && Math.max(...swept) < 24, `${who}: his head goes up by ${Math.min(...swept).toFixed(1)} to ${Math.max(...swept).toFixed(1)}`); assert.ok(jump < 1.5, `${who}: and never jumps, ${jump.toFixed(2)} in a step`);
        assert.ok(deepest < 4.5, `${who}: the noses touch and never go through each other, ${deepest.toFixed(1)}`); assert.ok(Math.max(...reach) < 18, `${who}: the tongue has ${Math.min(...reach).toFixed(1)} to ${Math.max(...reach).toFixed(1)} to go`);
        ctx.drawn.fills = 0; home.thanks.now = api.Thanks.lick(.4); home.thanks.draw(ctx, 0, 600, 100, 600, 224); assert.ok(ctx.drawn.fills > 0, 'a tongue'); home.thanks.now = null; ctx.drawn.fills = 0; home.thanks.draw(ctx, 0, 600, 100, 600, 224); assert.equal(ctx.drawn.fills, 0, 'and only then');
    }
});

test('one lap: the mouth opens, the tongue comes out, strokes up and is back in before the mouth shuts', () => {
    const { Thanks } = runtime(), at = p => Thanks.lick(p); for (const p of [0, 1]) { assert.ok(at(p).out < .001); assert.ok(at(p).open < .001); } let up = 0;
    for (let p = 0; p <= 1; p += .01) { const now = at(p); assert.ok(now.out <= now.open + .02, `${p.toFixed(2)}: never through shut lips`); assert.ok(now.up >= up - 1e-9); up = now.up; } assert.ok(at(.45).out > .99 && at(.66).up > .99 && at(.66).rise > .99);
    for (const part of ['rise', 'off', 'out', 'open']) assert.ok(Math.abs(at(0)[part] - at(1)[part]) < 1e-9, `${part}: the next lap starts where this one ends`);
});

test('each dog has a painted face with the lips parted, and the lower jaw of it closes and opens', () => {
    const { DOG_SHELL_DATA } = runtime(), context = vm.createContext({ console, window: { addEventListener() {} }, document: {} }); vm.runInContext(fs.readFileSync(path.join(root, 'js/dog-shell.js'), 'utf8'), context); const DogShell = vm.runInContext('DogShell', context);
    for (const shell of Object.values(DOG_SHELL_DATA)) {
        const { box } = shell.parts.head, { at } = shell.faces.lick, [w, h] = shell.textureSize, pose = { running: 0, blink: 0, phase: 0 }; assert.ok(at[0] + box[2] <= w && at[1] + box[3] <= h, `${shell.id}: on the sheet`);
        for (const [name, other] of Object.entries(shell.faces)) if (name !== 'lick') assert.ok(at[0] >= other.at[0] + box[2] || other.at[0] >= at[0] + box[2] || at[1] >= other.at[1] + box[3] || other.at[1] >= at[1] + box[3], `${shell.id}: clear of ${name}`);
        assert.equal(DogShell.face(shell, pose).du, 0); assert.equal(DogShell.face(shell, { ...pose, mouth: 1 }).du, at[0] - box[0]); assert.equal(Math.abs(DogShell.face(shell, { ...pose, mouth: 1 }).jaw), 0); const half = DogShell.face(shell, { ...pose, mouth: .5 }).jaw * 180 / Math.PI; assert.ok(half < -5 && half > -9, `${shell.id}: ${half}`);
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
