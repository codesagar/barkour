const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

// The motion layer is presentation only. These runs load it exactly as index.html does.
function runtime({ motion = true } = {}) {
  const saved = new Map();
  const context = vm.createContext({ console, window: { addEventListener() {}, devicePixelRatio: 1 }, document: {},
    localStorage: { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) } });
  const files = ['config','pet-manifest','storage','character-assets', ...(motion ? ['dog-motion-data','dog-motion'] : []),
    'character','tracks','art','background','collision','finish-photo','game','game-ui'];
  for (const file of files) vm.runInContext(fs.readFileSync(path.join(root, 'js', `${file}.js`), 'utf8'), context);
  return vm.runInContext(`({CONFIG,TRACKS,Course,CHARACTER_ASSETS,Character,Background,Game,Storage,FinishPhoto${motion ? ',DogMotion,DOG_MOTION_PROFILES,DOG_MOTION_DEFAULT_PROFILE' : ''}})`, context);
}
function gameFor(api, track, difficulty, dog) {
  const game = Object.create(api.Game.prototype);
  Object.assign(game, { canvas: { width: 1600, height: 800 }, selectedTrackIndex: track, selectedSpeedIndex: difficulty,
    selectedCharacterIndex: dog, speedOptions: ['EASY','MEDIUM','HARD'], dogSprites: api.CHARACTER_ASSETS,
    character: new api.Character(api.CHARACTER_ASSETS[dog], 260), background: new api.Background({ width: 1600, height: 800 }),
    audio: { unlock() {}, play() {}, stop() {}, pause() {}, update() {} }, uiTime: 0, reducedMotion: true });
  game.startGame(); game.state = 'PLAYING'; game.character.setState('run');
  return game;
}
function play(api, track, dog, record) {
  const game = gameFor(api, track, 0, dog), trace = [];
  for (let step = 0; step < 40000 && game.state === 'PLAYING'; step++) {
    const o = game.course.obstacles.find(item => !item.hit && !item.passed && item.active !== false && item.worldX > game.distance - 60);
    if (o && !game.character.isJumping && o.worldX - game.distance < game.gameSpeed * 60 * .57) game.jump();
    game.updatePlaying(1 / 120);
    if (step % 30 === 0) trace.push(record(game));
  }
  return { game, trace };
}

test('the motion layer never changes physics, collisions, or results', () => {
  const plain = runtime({ motion: false }), animated = runtime();
  for (let track = 0; track < 5; track++) for (let dog = 0; dog < 2; dog++) {
    const physics = game => [game.distance, game.character.y, game.character.velocityY, game.character.isJumping, game.damage, game.treats].join();
    const a = play(plain, track, dog, physics), b = play(animated, track, dog, physics);
    assert.equal(b.game.character.motion instanceof animated.DogMotion, true);
    assert.deepEqual(b.trace, a.trace, `${plain.TRACKS[track].id}/${dog}`);
    assert.equal(b.game.state, 'COMPLETE');
  }
});

test('the drawn pose is deterministic for the same inputs', () => {
  const api = runtime();
  const pose = game => JSON.stringify(game.character.currentPose(game.character.y));
  const a = play(api, 0, 0, pose), b = play(api, 0, 0, pose);
  assert.deepEqual(a.trace, b.trace);
});

test('grounded poses keep a paw on the surface and slopes pitch the body', () => {
  const api = runtime();
  for (let dog = 0; dog < 2; dog++) {
    const game = gameFor(api, 0, 0, dog), course = game.course, motion = game.character.motion;
    let flat = 0, climbing = 0, frames = new Set();
    for (let step = 0; step < 6000 && game.state === 'PLAYING'; step++) {
      const o = course.obstacles.find(item => !item.hit && !item.passed && item.worldX > game.distance - 60);
      if (o && !game.character.isJumping && o.worldX - game.distance < game.gameSpeed * 60 * .57) game.jump();
      game.updatePlaying(1 / 120);
      if (game.character.isJumping) continue;
      const pose = game.character.currentPose(game.character.y);
      frames.add(pose.frame);
      assert.ok(Math.abs(pose.rotation) < .4, 'grounded pitch never exceeds the steepest ramp face');
      if (course.slopeAt(game.distance) > .2) climbing = Math.min(climbing, pose.rotation);
      else if ([0, 8, 16].every(back => Math.abs(course.slopeAt(game.distance - back)) < 1e-6 && !course.rampAt(game.distance - back))) flat = Math.max(flat, Math.abs(motion.slope));
    }
    assert.ok(flat < 1e-4, 'level ground has no slope pitch');
    assert.ok(climbing < -.05, `uphill raises the head (${climbing})`);
    assert.ok(frames.size >= 8, 'the gallop cycles through its frames');
  }
});

test('an unknown dog receives the neutral default profile, never another dog\'s', () => {
  const api = runtime();
  const asset = { ...api.CHARACTER_ASSETS[0], assetId: 'player-dog' };
  const motion = new api.DogMotion(asset, 224);
  assert.equal(motion.profile.stride, api.DOG_MOTION_DEFAULT_PROFILE.stride);
  assert.notEqual(motion.profile.stride, api.DOG_MOTION_PROFILES.neet.stride);
  assert.notEqual(motion.profile.stride, api.DOG_MOTION_PROFILES.buddy.stride);
  const tuned = new api.DogMotion({ ...asset, motionProfile: { stride: 177 } }, 224);
  assert.equal(tuned.profile.stride, 177);
});

test('finish photos keep the drawn body pose and survive storage; malformed motion is dropped', () => {
  const api = runtime();
  const game = gameFor(api, 0, 0, 1);
  game.course.obstacles = []; game.course.pickups = []; game.course.surfaces = [];
  game.jump(); for (let i = 0; i < 40; i++) game.character.update(1 / 120, game.gameSpeed);
  game.wallTime = 40; game.distance = game.course.length - .01; game.updatePlaying(1 / 120);
  const photo = game.finishPhoto;
  assert.ok(photo.pose.motion, 'motion pose captured');
  assert.equal(photo.pose.frame, api.Character.frameAt(game.character.asset, game.character.animationState, game.character.animationTime));
  assert.equal(api.Storage.saveFinishPhoto(photo), true);
  const stored = api.Storage.getTerrainFinishPhotos()[0];
  assert.equal(JSON.stringify(stored.pose.motion), JSON.stringify(photo.pose.motion));
  for (const broken of [{ ...photo.pose.motion, frame: 99 }, { ...photo.pose.motion, rotation: 4 }, { ...photo.pose.motion, sx: 'x' }, 7])
    assert.equal(api.Storage.normalizeMotionPose(broken), null);
  const legacy = { ...photo, created: photo.created + 1, pose: { ...photo.pose, motion: { clip: 'nope' } } };
  assert.equal(api.Storage.saveFinishPhoto(legacy), true);
  assert.equal(api.Storage.getTerrainFinishPhotos()[0].pose.motion, undefined);
});
