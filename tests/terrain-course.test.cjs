const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

// Revision 4 (terrain-1): rolling ground, drop-offs, and ramps the dog climbs.
function runtime() {
  const saved = new Map();
  const context = vm.createContext({ console, window: { addEventListener() {}, devicePixelRatio: 1 }, document: {},
    localStorage: { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) } });
  for (const file of ['config','pet-manifest','storage','character-assets','dog-body','character','tracks','art','background','collision','finish-photo','game','game-ui'])
    vm.runInContext(fs.readFileSync(path.join(root, 'js', `${file}.js`), 'utf8'), context);
  return vm.runInContext('({CONFIG,TRACKS,Course,CHARACTER_ASSETS,Character,Background,Game,Storage,TERRAIN_MANIFESTS,RECOVERY_MANIFESTS,validateCourseManifest})', context);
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
// A bot that leaps every hazard at a fixed lead and records how the dog meets the ground.
function run(game, lead = .57) {
  const log = { falls: 0, landings: [], lowest: 0 };
  let wasJumping = false;
  for (let step = 0; step < 40000 && game.state === 'PLAYING'; step++) {
    const obstacle = game.course.obstacles.find(o => !o.hit && !o.passed && o.active !== false && o.worldX > game.distance - 60);
    if (obstacle && !game.character.isJumping && obstacle.worldX - game.distance < game.gameSpeed * 60 * lead) game.jump();
    const velocity = game.character.velocityY;
    game.updatePlaying(1 / 120);
    const jumping = game.character.isJumping;
    if (wasJumping && !jumping) log.landings.push(velocity);
    if (!wasJumping && jumping && game.character.velocityY >= 0) log.falls++;
    log.lowest = Math.max(log.lowest, game.character.y);
    wasJumping = jumping;
  }
  return log;
}

test('revision 4 is the default for all five trails and every manifest validates', () => {
  const api = runtime();
  for (const track of api.TRACKS) {
    const manifest = api.TERRAIN_MANIFESTS[track.id];
    assert.equal(JSON.stringify(api.validateCourseManifest(manifest)), '{"valid":true,"errors":[]}');
    assert.equal(manifest.layoutId, `${track.id}-v3-recovery-4`);
    for (const difficulty of Object.values(api.CONFIG.DIFFICULTY)) {
      const course = new api.Course(track, difficulty, { recovery: true });
      assert.equal(course.layoutId, `${track.id}-v3-recovery-4`);
      assert.equal(course.pickups.filter(item => item.type === 'souvenir').map(item => item.slot).sort().join(','), '0,1,2');
      assert.equal(course.liftAt(0), 0); assert.equal(course.liftAt(course.length), 0, `${track.id}: the finish is on base ground`);
    }
  }
  // Earlier revisions carry no terrain.
  for (const revision of [1, 2, 3]) for (const track of api.TRACKS)
    assert.equal(new api.Course(track, api.CONFIG.DIFFICULTY.EASY, { recovery: true, recoveryRevision: revision }).terrain, undefined);
});

test('terrain validation rejects step-ups and slopes a running dog cannot climb', () => {
  const api = runtime();
  const base = api.TERRAIN_MANIFESTS.texas;
  const withTerrain = terrain => api.validateCourseManifest({ ...base, terrain });
  assert.ok(withTerrain([[0,0],[5,0],[5,40],[10,0]]).errors.some(error => error.includes('step up')));
  assert.ok(withTerrain([[0,0],[5,0],[5.1,80],[10,0]]).errors.some(error => error.includes('too steep')));
  assert.ok(withTerrain([[0,0],[5,-10]]).errors.some(error => error.includes('invalid terrain knot')));
  assert.ok(withTerrain([[0,0],[6,0],[5,10]]).errors.some(error => error.includes('out of order')));
  assert.equal(withTerrain([[0,0],[5,0],[6.5,60],[9,60],[9,0],[12,0]]).valid, true);
});

test('hazards, launchers and ledges sit on level ground, clear of slopes and cut banks', () => {
  const api = runtime();
  for (const track of api.TRACKS) for (const difficulty of Object.values(api.CONFIG.DIFFICULTY)) {
    const course = new api.Course(track, difficulty, { recovery: true });
    const drops = course.terrain.filter((knot, i, all) => i && all[i - 1].x === knot.x).map(knot => knot.x);
    const level = (x, span) => [-span, 0, span].every(d => Math.abs(course.slopeAt(x + d)) < 1e-6);
    for (const obstacle of course.obstacles) {
      const x = obstacle.originX;
      assert.ok(level(x, obstacle.width / 2 + 20), `${track.id}/${difficulty.LABEL}: ${obstacle.id} on a slope`);
      // A drop-off lands the dog; the next hazard leaves a full ordinary-leap lead after it.
      for (const drop of drops) assert.ok(!(x > drop && x - drop < course.unit * .9), `${track.id}: ${obstacle.id} too soon after a drop`);
    }
    for (const surface of course.surfaces) assert.ok(level(surface.worldX, surface.width / 2 + 40), `${track.id}: ${surface.kind} launcher on a slope`);
    for (const platform of course.platforms) for (const x of [platform.worldStart, platform.worldEnd])
      assert.equal(course.liftAt(x), 0, `${track.id}: ledges stand over base ground`);
  }
});

test('the dog follows smooth terrain on foot and only falls at drop-offs or ledge ends', () => {
  const api = runtime();
  for (let track = 0; track < 5; track++) for (let difficulty = 0; difficulty < 3; difficulty++) {
    const game = gameFor(api, track, difficulty, 0);
    const course = game.course;
    const drops = course.terrain.filter((knot, i, all) => i && all[i - 1].x === knot.x).length;
    const ledgeEnds = course.platforms.length;
    const log = run(game);
    assert.equal(game.state, 'COMPLETE', `${course.track.id}/${difficulty}`);
    assert.equal(game.damage, 0, `${course.track.id}/${difficulty}`);
    // Ledge ends are only reached by riding a launcher; drop-offs are always met.
    assert.ok(log.falls >= drops && log.falls <= drops + ledgeEnds, `${course.track.id}/${difficulty}: ${log.falls} falls, ${drops} drops`);
    assert.ok(log.lowest <= 600 + 1e-9, `${course.track.id}: never below base ground`);
  }
});

test('grounded paws stay on the surface while climbing a bank and descending it', () => {
  const api = runtime();
  const game = gameFor(api, 0, 0, 1), course = game.course;
  const bank = course.terrain.findIndex((knot, i, all) => i && knot.h > all[i - 1].h && knot.x > all[i - 1].x);
  const start = course.terrain[bank - 1].x - 200, end = course.terrain[bank + 1].x + 200;
  game.distance = start; game.character.groundY = 600; game.character.reset();
  for (const item of [...course.obstacles, ...course.pickups]) if (item.worldX < end + 600) { item.passed = true; item.collected = true; }
  let maxGap = 0, maxPitch = 0;
  while (game.distance < end && game.state === 'PLAYING') {
    game.updatePlaying(1 / 120);
    assert.equal(game.character.isJumping, false);
    maxGap = Math.max(maxGap, Math.abs(game.character.y - course.groundAt(game.distance)));
    maxPitch = Math.max(maxPitch, Math.abs(game.character.motion?.slope || 0));
  }
  assert.ok(maxGap < 1e-9, `paws left a climbable bank by ${maxGap}`);
});

test('climbable ramps carry the dog up their face and launch from the lip', () => {
  const api = runtime();
  for (let track = 0; track < 5; track++) for (let difficulty = 0; difficulty < 3; difficulty++) for (let dog = 0; dog < 2; dog++) {
    const game = gameFor(api, track, difficulty, dog), course = game.course;
    for (const surface of course.surfaces.filter(item => item.climb)) {
      const start = surface.worldX - surface.width / 2, lip = start + surface.width;
      game.distance = start - 240; game.character.groundY = 600; game.character.reset(); game.character.y = game.character.previousY = 600;
      for (const item of course.obstacles) if (Math.abs(item.worldX - lip) < 1400) item.passed = true;
      let highest = 600, lastGrounded = null, launchedAt = null;
      for (let i = 0; i < 600 && launchedAt === null; i++) {
        game.updatePlaying(1 / 120);
        if (!game.character.isJumping) { lastGrounded = { distance: game.distance, y: game.character.y }; highest = Math.min(highest, game.character.y); }
        if (surface.used) launchedAt = game.distance;
      }
      const label = `${course.track.id}/${difficulty}/${dog}: ${surface.kind}`;
      assert.ok(launchedAt !== null, `${label} never launched`);
      assert.ok(launchedAt >= lip - 1 && launchedAt < lip + 40, `${label} launched at ${launchedAt - lip} from the lip`);
      assert.ok(600 - highest > surface.lip - 2 && 600 - highest <= surface.lip + 1e-9, `${label} climbed to ${600 - highest}`);
      assert.equal(game.character.velocityY, surface.velocity);
    }
  }
});

test('an early leap over a climbable ramp never triggers it, and the floor bypass stays clear', () => {
  const api = runtime();
  for (let track = 0; track < 4; track++) for (let difficulty = 0; difficulty < 3; difficulty++) {
    const game = gameFor(api, track, difficulty, 0), course = game.course;
    const surface = course.surfaces.find(item => item.climb && course.platforms.some(p => p.beatId === item.beatId));
    if (!surface) continue;
    game.distance = surface.worldX - surface.width / 2 - game.gameSpeed * 60 * .3; game.character.groundY = 600; game.character.reset();
    for (const item of [...course.obstacles, ...course.pickups]) if (item.worldX < surface.worldX + 2400) { item.passed = true; item.missed = true; }
    game.jump();
    const last = course.platforms.filter(p => p.beatId === surface.beatId).at(-1);
    for (let i = 0; i < 4000 && game.distance < last.worldEnd + 200; i++) game.updatePlaying(1 / 120);
    assert.equal(surface.used, false, course.track.id);
    assert.equal(game.character.groundY, 600, course.track.id);
    assert.equal(game.damage, 0);
  }
});

test('landings vary with what the dog came down from', () => {
  const api = runtime();
  for (let track = 0; track < 5; track++) {
    const log = run(gameFor(api, track, 0, 0));
    const soft = log.landings.filter(v => v < 760).length, hard = log.landings.filter(v => v > 1000).length;
    assert.ok(soft >= 1, `${api.TRACKS[track].id}: a soft step-down landing`);
    assert.ok(hard >= 1 || track === 4, `${api.TRACKS[track].id}: a high landing`);
    assert.ok(new Set(log.landings.map(v => Math.round(v / 100))).size >= 3, `${api.TRACKS[track].id}: varied impacts`);
  }
});

test('the Alpine snowball still has its descent and grounded leap window on terrain', () => {
  const api = runtime();
  for (const difficulty of Object.values(api.CONFIG.DIFFICULTY)) {
    const course = new api.Course(api.TRACKS[1], difficulty, { recovery: true });
    const ball = course.obstacles.find(item => item.mechanism === 'mountain-snowball');
    const floor = course.groundAt(ball.originX);
    let distance = ball.originX - 1150, time = 0, landedAt = null, contactAt = null;
    for (let step = 0; step < 600; step++) {
      time += api.CONFIG.PHYSICS.FIXED_STEP; distance += difficulty.MAX_SPEED * 60 * api.CONFIG.PHYSICS.FIXED_STEP;
      course.update(api.CONFIG.PHYSICS.FIXED_STEP, distance, time);
      if (landedAt === null && ball.active) { landedAt = time; assert.ok(Math.abs(ball.baseY - floor) < 1e-9, 'rolls on the shelf'); }
      if (landedAt !== null && ball.worldX - distance <= 300) { contactAt = time; break; }
    }
    assert.ok(contactAt >= 1.5 && contactAt - landedAt >= .4, difficulty.LABEL);
  }
});

test('records and photos for revision 4 keep their own provenance bucket on every trail', () => {
  const api = runtime();
  const result = layout => ({ version: 4, rulesId: 'explorer-recovery-v1', courseVersion: 3, courseLayoutId: layout,
    capabilityProfile: 'equal-pet-v1', control: 'fixed', score: 100, stars: 2, time: 42, souvenirs: 2, completions: 1, sections: [10] });
  for (const track of api.TRACKS) {
    const previous = track.id === 'coast' || track.id === 'ember' ? 'recovery-2' : 'recovery-3';
    assert.equal(api.Storage.saveCourse(track.id, 'EASY', result(`${track.id}-v3-${previous}`)).saved, true);
    const saved = api.Storage.saveCourse(track.id, 'EASY', result(`${track.id}-v3-recovery-4`));
    assert.equal(saved.saved, true); assert.equal(saved.archived, true, `${track.id}: earlier layout record archived`);
    assert.equal(api.Storage.saveCourse(track.id, 'EASY', result(`${track.id === 'texas' ? 'coast' : 'texas'}-v3-recovery-4`)), null);
  }
  const photo = { ...result('ember-v3-recovery-4'), track: 'ember', assetId: 'neet', petLabel: 'Neet',
    pose: { state: 'run', clip: 'run', frame: 0, normalizedHeight: 0 }, seconds: 42, created: 5, distance: 100, difficulty: 'EASY' };
  assert.equal(api.Storage.saveFinishPhoto(photo), true);
  const buckets = api.Storage.getFinishPhotoBuckets();
  assert.equal(buckets.terrain.length, 1); assert.equal(buckets.traversal.length, 0); assert.equal(buckets.refined.length, 0);
  assert.equal(api.Storage.PHOTO_KEYS.terrain, 'barkour_finish_photos_v4_recovery_4');
});
