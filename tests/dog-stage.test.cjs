// The painted dogs in the real game: they follow the trail and the leaps, and change neither.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const STEP = 1 / 120;

function runtime({ painted = true } = {}) {
  const saved = new Map();
  const context = vm.createContext({ console, window: { addEventListener() {}, devicePixelRatio: 1 }, document: {},
    localStorage: { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) } });
  const rig = painted ? ['dog-rig','dog-shell-data','dog-shell','dog-stage'] : [];
  for (const file of ['config','pet-manifest','storage','character-assets','dog-body',...rig,'character','tracks','art','background','collision','finish-photo','game','game-ui'])
    vm.runInContext(fs.readFileSync(path.join(root, 'js', `${file}.js`), 'utf8'), context);
  if (painted) vm.runInContext('DogShell.ready = shell => Boolean(shell);', context); // as in a browser that can paint them
  return vm.runInContext(`({CONFIG,Storage,CHARACTER_ASSETS,Character,TRACKS,Course,Background,Game,FinishPhoto,DogBody${painted ? ',DogStage,DogRunner,DogShell' : ''}})`, context);
}
function gameFor(api, { track = 0, dog = 0, difficulty = 0, retry = false, portrait = false } = {}) {
  const game = Object.create(api.Game.prototype);
  Object.assign(game, { canvas: { width: 1600, height: 800 }, selectedTrackIndex: track, selectedSpeedIndex: difficulty, selectedCharacterIndex: dog, portrait,
    speedOptions: ['EASY','MEDIUM','HARD'], dogSprites: api.CHARACTER_ASSETS, character: new api.Character(api.CHARACTER_ASSETS[dog], 260),
    background: new api.Background({ width: 1600, height: 800 }), audio: { unlock() {}, play() {}, stop() {}, pause() {}, update() {} }, uiTime: 0, reducedMotion: true });
  game.startGame({ retry });
  return game;
}
// Leap at every obstacle, as in the fairness tests, and hand each step to `look`.
function play(game, look = () => {}, seconds = 90) {
  for (let i = 0; game.state === 'PLAYING' && i < seconds / STEP; i++) {
    const next = game.course.obstacles.find(o => !o.hit && !o.passed && o.active !== false && o.worldX > game.distance);
    if (next && !(game.powers.star > 0 && next.smash) && !game.character.isJumping && !(game.character.planting > 0) && next.worldX - game.distance <= game.gameSpeed * 60 * .81) game.jump();
    game.updatePlaying(STEP); look(game);
  }
  return game;
}

test('every dog in the game has a body, a skin, a build and its painted art', () => {
  const { DOG_ART } = require('../js/dog-art.js'), { DOG_SHELL_DATA } = require('../js/dog-shell-data.js'), { DOG_BODIES } = require('../js/dog-body.js');
  for (const asset of runtime().CHARACTER_ASSETS) {
    const id = asset.assetId;
    assert.ok(DOG_BODIES[id] && DOG_SHELL_DATA[id], id);
    assert.match(DOG_ART[id], /^data:image\/webp;base64,UklGR/);
  }
});

test('the painted dog changes nothing about a run: same leaps, same score, same finish', () => {
  for (const [track, dog] of [[0, 0], [1, 1], [3, 0]]) {
    const run = painted => {
      const game = gameFor(runtime({ painted }), { track, dog, difficulty: 2 }), path = [];
      for (let i = 0; game.state === 'COUNTDOWN' && i < 999; i++) game.update(1000 * STEP);
      play(game, g => path.push(g.distance.toFixed(4), g.character.y.toFixed(4)));
      return { path: path.join(), score: game.score, treats: game.treats, damage: game.damage, time: game.wallTime };
    };
    assert.deepEqual(run(true), run(false));
  }
});

test('the run-up arrives at the line at full speed exactly when play begins', () => {
  const api = runtime();
  for (const dog of [0, 1]) for (const difficulty of [0, 1, 2]) for (const retry of [false, true]) for (const portrait of [false, true]) {
    const game = gameFor(api, { dog, difficulty, retry, portrait }), name = [dog, difficulty, retry, portrait].join('/');
    const total = game.countdown, start = game.viewDistance, speed = game.gameSpeed * 60; let last = start, before = start, steps = 0;
    assert.ok(start < 0 && start > -120, `${name}: waits ${-start} behind the line`);
    while (game.state === 'COUNTDOWN' && steps++ < 999) {
      before = last; last = game.viewDistance; game.update(1000 * STEP);
      assert.equal(game.distance, 0); assert.ok(game.viewDistance >= last - 1e-9, `${name}: moves back`);
    }
    assert.ok(Math.abs(steps * STEP - total) < STEP * 1.5, `${name}: the countdown lasts ${steps * STEP} s, not ${total}`);
    assert.equal(game.viewDistance, 0);
    const pace = portrait ? api.CONFIG.CAMERA.PORTRAIT_PACE : 1, arriving = (last - before) / STEP / pace;
    assert.ok(Math.abs(arriving / speed - 1) < .06, `${name}: arrives at ${arriving}, play runs at ${speed}`);
  }
});

test('a pause during the run-up keeps the dog where it is', () => {
  const game = gameFor(runtime()); game.ui = null;
  while (game.countdown > .2) game.update(1000 * STEP);
  const at = game.viewDistance; assert.ok(at < 0);
  game.resumeState = 'COUNTDOWN'; game.state = 'PAUSED'; game.update(500);
  assert.equal(game.viewDistance, at);
});

test('on the real trails no planted paw slides, floats or sinks', () => {
  const api = runtime();
  for (const track of [0, 1, 2, 3, 4]) for (const dog of [0, 1]) {
    const held = new Map(), k = 512 / 224; let strides = 0;
    const game = gameFor(api, { track, dog }); game.state = 'PLAYING'; game.character.setState('run');
    // Looked at as the dog is moved: a ramp is gone from the trail the moment it has thrown the dog.
    const follow = game.followDog, look = g => {
      const pose = g.character.runner.pose;
      for (const leg of pose.legs) {
        if (!leg.planted) { held.delete(leg.id); continue; }
        assert.ok(leg.slip < .5, `${track}/${dog} at ${g.distance}: ${leg.id} is ${leg.slip} short of its mark`);
        const mark = held.get(leg.id);
        if (mark) assert.ok(Math.hypot(leg.plant.x - mark.x, leg.plant.y - mark.y) < .5, `${track}/${dog} at ${g.distance}: ${leg.id} slides`);
        else { held.set(leg.id, { ...leg.plant }); strides++; }
        if (!mark) { // where it comes down there is trail, also at the end of a ledge or a ramp
          const here = g.floorAt(leg.plant.x / k, g.character.y);
          assert.ok(Math.abs(leg.plant.y / k - here) < 4, `${track}/${dog} at ${g.distance}: ${leg.id} is ${leg.plant.y / k - here} from the trail`);
        }
      }
    };
    game.followDog = function (...args) { follow.apply(this, args); look(this); };
    play(game); assert.equal(game.state, 'COMPLETE'); assert.equal(game.damage, 0); assert.ok(strides > 200, `${strides} strides`);
  }
});

test('the body never jolts on landing, on a ramp or on an uphill leap', () => {
  // The worst change of the hips' speed in one step, in frame pixels per second. A landing at
  // full fall speed is about 2400 in all, and used to be stopped and thrown back in one step.
  const api = runtime(), worst = {};
  for (const track of [1, 4]) for (const dog of [0, 1]) {
    const game = gameFor(api, { track, dog }); game.state = 'PLAYING'; game.character.setState('run'); const seen = [];
    play(game, g => {
      const p = g.character.runner.pose; seen.push({ y: p.hip.y, w: p.withers.y }); if (seen.length < 3) return;
      const [a, b, c] = seen.slice(-3);
      for (const part of ['y', 'w']) worst[part] = Math.max(worst[part] || 0, Math.abs(c[part] - 2 * b[part] + a[part]) / STEP);
    });
  }
  assert.ok(worst.y < 1900 && worst.w < 1900, JSON.stringify(worst));
});

test('at the edge of a ledge the ground under the paws carries on level', () => {
  const { DogRunner } = runtime(), asset = { assetId: 'buddy' }, runner = DogRunner.for(asset, 224), n = DogRunner.SAMPLES;
  runner.feel(1000, 400, d => d < 1035 ? 400 : 600);
  assert.ok(Array.from(runner.floor).every(y => y === 400));
  assert.ok(runner.brink[0] === Infinity && runner.brink[1] > 29 && runner.brink[1] < 35, `the edge is ${runner.brink[1]} ahead`);
  runner.feel(1000, 400, d => 400 - (d - 1000) * .3); // a slope is followed
  assert.ok(Math.abs(runner.floor[n + 10] - 370) < 1e-9 && Math.abs(runner.floor[n - 10] - 430) < 1e-9);
  assert.ok(runner.tilt < -.25);
});

test('a pose survives the finish photo album, and a damaged one is dropped', () => {
  const api = runtime(), game = gameFor(api, { dog: 0 }); while (game.state === 'COUNTDOWN') game.update(1000 * STEP);
  game.distance = game.course.length - 200; game.course.obstacles = []; game.course.surfaces = []; play(game);
  const photo = JSON.parse(JSON.stringify(game.finishPhoto)); assert.ok(photo.pose.rig.length < 200);
  const kept = api.Storage.normalizeV4Photo(photo);
  assert.deepEqual([...kept.pose.rig], photo.pose.rig);
  const live = game.character.runner.pose, back = api.DogStage.unpack([...kept.pose.rig]);
  for (const part of ['hip', 'head', 'neckBase']) assert.ok(Math.abs(back[part].x - (live[part].x - live.rootX)) < .06 && Math.abs(back[part].y - (live[part].y - live.rootY)) < .06, part);
  assert.equal(back.legs.length, 4); assert.equal(back.tail.length, live.tail.length); assert.equal(back.ears.flat().length, live.ears.flat().length);
  assert.equal(api.DogStage.unpack(photo.pose.rig.slice(1)), null);
  // The photo shows the very dog that crossed the line, every point of it; one kept before the
  // trunk's angle and bend were saved still shows a whole dog.
  const shell = game.character.shell, drawn = pose => { const { vertices, count } = api.DogShell.vertices(shell, pose); return Array.from({ length: count }, (_, i) => [vertices[i * 5] - pose.rootX, vertices[i * 5 + 1] - pose.rootY]); };
  const now = drawn(live), after = drawn(back), older = drawn(api.DogStage.unpack(photo.pose.rig.slice(0, -2)));
  now.forEach(([x, y], i) => { assert.ok(Math.hypot(after[i][0] - x, after[i][1] - y) < 1, `point ${i}`); assert.ok(Math.hypot(older[i][0] - x, older[i][1] - y) < 40, `older point ${i}`); });
  for (const bad of [[1, 'x'], [Infinity], [], Array(500).fill(0), 'rig', [99999]]) {
    const damaged = api.Storage.normalizeV4Photo({ ...photo, pose: { ...photo.pose, rig: bad } });
    assert.ok(damaged && !damaged.pose.rig, 'the photo stays, and falls back to its sprite');
  }
});

test('without the painted dogs the game plays on with sprites', () => {
  const api = runtime(); api.DogShell.ready = () => false;
  const game = gameFor(api, { dog: 1 }); assert.equal(game.character.shell, null); assert.equal(game.viewDistance, 0);
  while (game.state === 'COUNTDOWN') game.update(1000 * STEP);
  play(game); assert.equal(game.state, 'COMPLETE'); assert.equal(game.finishPhoto.pose.rig, undefined);
});
