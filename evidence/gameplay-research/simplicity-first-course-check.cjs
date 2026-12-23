#!/usr/bin/env node
/*
 * Reproducible current-geometry audit for the fixed full-leap proposal.
 * Read-only: loads production JS in a VM and writes JSON to stdout only.
 * Regenerate the adjacent JSON with:
 *   node evidence/gameplay-research/simplicity-first-course-check.cjs > evidence/gameplay-research/simplicity-first-course-measurements.json
 */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '../..');

function runtime() {
  const context = vm.createContext({ console, window: { addEventListener() {} }, document: {},
    localStorage: { getItem() { return null; }, setItem() {} } });
  for (const file of ['config', 'pet-manifest', 'storage', 'character-assets', 'character', 'tracks', 'art', 'background', 'collision', 'finish-photo', 'game', 'game-ui'])
    vm.runInContext(fs.readFileSync(path.join(root, 'js', `${file}.js`), 'utf8'), context);
  return vm.runInContext('({ CONFIG, CHARACTER_ASSETS, Character, TRACKS, Course, Collision, Background, Game, FinishPhoto })', context);
}

const api = runtime(), dt = api.CONFIG.PHYSICS.FIXED_STEP;
const fixedLeap = (() => {
  const dog = new api.Character(api.CHARACTER_ASSETS[0], 260); let ticks = 0, minY = dog.y;
  dog.jump();
  while (dog.isJumping && ticks++ < 300) { dog.update(dt, 0); minY = Math.min(minY, dog.y); }
  return { apexPx: +(600 - minY).toFixed(3), airtimeSeconds: +(ticks * dt).toFixed(6) };
})();

function platformGap(course, velocity, lead) {
  const [first, second] = course.platforms;
  const dog = new api.Character(api.CHARACTER_ASSETS[0], 260, first.y);
  let x = first.worldEnd - lead, landedSecond = false, crossedGapAboveSupport = false;
  dog.jump();
  for (let tick = 0; tick < 500 && x < second.worldEnd + velocity * dt; tick++) {
    x += velocity * dt;
    const support = course.supportAt(x, dog.y);
    const supportY = support ? support.y : 600;
    if (!dog.isJumping && supportY > dog.groundY + 1) {
      dog.groundY = supportY; dog.isJumping = true; dog.velocityY = 0; dog.automaticLaunch = true;
    } else dog.groundY = supportY;
    dog.update(dt, velocity / 60);
    if (x >= second.worldStart && dog.y <= second.y + 12) crossedGapAboveSupport = true;
    if (x >= second.worldStart && dog.groundY === second.y && !dog.isJumping) { landedSecond = true; break; }
  }
  return landedSecond && crossedGapAboveSupport;
}

function ranges(values) {
  const out = []; let start = null, previous = null;
  for (const value of values) {
    if (start === null) { start = previous = value; continue; }
    if (value === previous + 1) { previous = value; continue; }
    out.push([start, previous]); start = previous = value;
  }
  if (start !== null) out.push([start, previous]);
  return out;
}

function pipelineWindows() {
  const out = [];
  for (const profile of Object.entries(api.CONFIG.DIFFICULTY)) {
    const course = new api.Course(api.TRACKS[0], profile[1]);
    for (const [label, velocity] of [['initial', profile[1].INITIAL_SPEED * 60], ['max', profile[1].MAX_SPEED * 60], ['maxStarHypothetical', profile[1].MAX_SPEED * 60 * 1.2]]) {
      const leads = [];
      for (let lead = 0; lead <= Math.round(course.platforms[0].worldEnd - course.platforms[0].worldStart); lead++)
        if (platformGap(course, velocity, lead)) leads.push(lead);
      out.push({ difficulty: profile[0], speedState: label, worldVelocityPxPerSecond: velocity,
        successfulTakeoffLeadPxBeforeFirstPipeEnd: ranges(leads),
        successfulWindowSecondsAtThisSpeed: ranges(leads).map(([a, b]) => [+(a / velocity).toFixed(4), +(b / velocity).toFixed(4)]) });
    }
  }
  return out;
}

function obstacleWindow(course, obstacle, velocity) {
  const safe = [];
  for (let leadTick = 0; leadTick <= 180; leadTick++) {
    const dog = new api.Character(api.CHARACTER_ASSETS[0], 260); let distance = 0, jumped = false, hit = false;
    const copy = { ...obstacle, worldX: 1200, originX: 1200 };
    course.obstacles = [copy];
    for (let tick = 0; tick < 700; tick++) {
      course.update(dt, distance, tick * dt);
      if (!jumped && copy.worldX - distance <= velocity * leadTick * dt) { dog.jump(); jumped = true; }
      distance += velocity * dt;
      dog.update(dt, velocity / 60);
      if (copy.active !== false && api.Collision.checkCollision(dog.getBounds(), course.bounds(copy, distance))) { hit = true; break; }
      if (course.bounds(copy, distance).x + copy.width < dog.getBounds().x) break;
    }
    if (jumped && !hit) safe.push(leadTick);
  }
  const longest = ranges(safe).reduce((best, range) => Math.max(best, range[1] - range[0] + 1), 0);
  return { safeLeadTickRanges: ranges(safe), longestContiguousSeconds: +(longest * dt).toFixed(3) };
}

function obstacleSummary() {
  const rows = [];
  for (const track of api.TRACKS) for (const [difficulty, profile] of Object.entries(api.CONFIG.DIFFICULTY)) {
    const course = new api.Course(track, profile);
    for (const obstacle of course.obstacles) {
      const speeds = [['initial', profile.INITIAL_SPEED * 60], ['max', profile.MAX_SPEED * 60], ['maxStarHypothetical', profile.MAX_SPEED * 60 * 1.2]]
        .map(([speedState, velocity]) => ({ speedState, velocity, ...obstacleWindow(course, obstacle, velocity) }));
      rows.push({ track: track.id, difficulty, beatId: obstacle.beatId, type: obstacle.type, width: obstacle.width, height: obstacle.height,
        motion: obstacle.motion || null, smash: Boolean(obstacle.smash), speeds });
    }
  }
  return rows;
}

function compactObstacleSummary() {
  const minima = new Map();
  for (const row of obstacleSummary()) for (const speed of row.speeds) {
    const key = `${row.track}/${row.difficulty}/${speed.speedState}`;
    const prior = minima.get(key);
    if (!prior || speed.longestContiguousSeconds < prior.minimumContiguousSafeWindowSeconds) minima.set(key, {
      track: row.track, difficulty: row.difficulty, speedState: speed.speedState, velocityPxPerSecond: speed.velocity,
      minimumContiguousSafeWindowSeconds: speed.longestContiguousSeconds,
      constrainedBy: [{ beatId: row.beatId, type: row.type, height: row.height, motion: row.motion }]
    });
    else if (speed.longestContiguousSeconds === prior.minimumContiguousSafeWindowSeconds) prior.constrainedBy.push({ beatId: row.beatId, type: row.type, height: row.height, motion: row.motion });
  }
  return [...minima.values()].map(row => ({ ...row, constrainedBy: row.constrainedBy.slice(0, 1),
    constrainedByCount: row.constrainedBy.length }));
}

function rewardGeometry() {
  const rows = [];
  for (const track of api.TRACKS) {
    const course = new api.Course(track, api.CONFIG.DIFFICULTY.EASY);
    rows.push({ track: track.id, maxTreatHeight: Math.max(...course.pickups.filter(p => p.type === 'treat').map(p => 600 - p.y)),
      maxSouvenirHeight: Math.max(...course.pickups.filter(p => p.type === 'souvenir').map(p => 600 - p.y)),
      surfaceLaunches: course.surfaces.filter(s => !s.photo).map(s => ({ beatId: s.beatId, kind: s.kind, velocityY: s.velocity, width: s.width })) });
  }
  return rows;
}

function gameFor(trackIndex, speedIndex, { fixed = true } = {}) {
  const game = Object.create(api.Game.prototype);
  Object.assign(game, { canvas: { width: 1600, height: 800 }, selectedTrackIndex: trackIndex, selectedSpeedIndex: speedIndex,
    selectedCharacterIndex: 0, speedOptions: ['EASY', 'MEDIUM', 'HARD'], dogSprites: api.CHARACTER_ASSETS,
    character: new api.Character(api.CHARACTER_ASSETS[0], 260), background: new api.Background({ width: 1600, height: 800 }),
    audio: { unlock() {}, play() {}, stop() {} }, reducedMotion: true, uiTime: 0, assisted: fixed });
  game.startGame(); game.state = 'PLAYING'; game.character.setState('run');
  return game;
}

function finishSpring() {
  const rows = [];
  for (let trackIndex = 0; trackIndex < api.TRACKS.length; trackIndex++) for (let speedIndex = 0; speedIndex < 3; speedIndex++) {
    const grounded = gameFor(trackIndex, speedIndex); grounded.course.obstacles = []; grounded.course.pickups = [];
    const spring = grounded.course.surfaces.find(s => s.photo);
    let triggerDistance = null;
    while (grounded.state === 'PLAYING') {
      grounded.updatePlaying(dt);
      if (spring.used && triggerDistance === null) triggerDistance = grounded.distance;
    }
    const bypassLeads = [];
    for (let lead = 0; lead <= 900; lead++) {
      const g = gameFor(trackIndex, speedIndex);
      g.course.obstacles = []; g.course.pickups = [];
      const photo = g.course.surfaces.find(s => s.photo);
      // Final speed is capped before the spring on all current courses. This initializes
      // the same grounded state and then uses Game.updatePlaying's production order.
      g.baseSpeed = g.currentSpeedProfile.MAX_SPEED; g.gameSpeed = g.baseSpeed;
      g.distance = photo.worldX - lead; g.background.distance = g.distance; g.playTime = 50;
      g.jump();
      for (let tick = 0; tick < 400 && g.state === 'PLAYING'; tick++) g.updatePlaying(dt);
      if (!photo.used) bypassLeads.push(lead);
    }
    const photoHeight = api.FinishPhoto.height(grounded.finishPhoto);
    rows.push({ track: grounded.course.track.id, difficulty: grounded.speedOptions[speedIndex], fixedControl: true,
      springWidth: spring.width, triggerRadiusPx: spring.triggerRadius, springToFinishGatePx: grounded.course.length - spring.worldX,
      groundedProductionTriggerOffsetPx: +(spring.worldX - triggerDistance).toFixed(3),
      groundedProductionFinishHeightPx: photoHeight,
      fixedLeapBypassStartLeadPx: ranges(bypassLeads),
      fixedLeapBypassStartLeadSecondsAtFinalSpeed: ranges(bypassLeads).map(([a,b]) => [+(a/(grounded.currentSpeedProfile.MAX_SPEED*60)).toFixed(3), +(b/(grounded.currentSpeedProfile.MAX_SPEED*60)).toFixed(3)]) });
  }
  return rows;
}

function simulatedCourseDurations() {
  const rows = [];
  for (let trackIndex = 0; trackIndex < api.TRACKS.length; trackIndex++) for (let speedIndex = 0; speedIndex < 3; speedIndex++) {
    const game = gameFor(trackIndex, speedIndex);
    for (let tick = 0; tick < 25000 && game.state === 'PLAYING'; tick++) {
      const next = game.course.obstacles.find(o => !o.hit && !o.passed && o.worldX > game.distance - 80);
      if (next && !game.character.isJumping && next.worldX > game.distance && next.worldX - game.distance < game.gameSpeed * 60 * .57) game.jump();
      game.updatePlaying(dt);
    }
    rows.push({ track: game.course.track.id, difficulty: game.speedOptions[speedIndex],
      deterministicSimulationSeconds: +game.playTime.toFixed(3), portraitWallClockEstimateSeconds: +(game.playTime / .9).toFixed(3),
      result: game.state, treats: game.treats, souvenirs: game.souvenirs, damage: game.damage, smashes: game.smashes });
  }
  return rows;
}

const output = {
  generatedFrom: { config: 'js/config.js', tracks: 'js/tracks.js', character: 'js/character.js', game: 'js/game.js', timestamp: new Date().toISOString(),
    sha256: Object.fromEntries(['config','tracks','character','game','input','collision','pet-manifest','character-assets','storage','finish-photo','game-ui'].map(name => {
      const file = `js/${name}.js`;
      return [file, crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex')];
    })) },
  method: [
    'Fixed-step (120 Hz) production Character and Course loaded in a VM. Full leap never calls releaseJump.',
    'Obstacle windows isolate one authored obstacle at a normalized world position and enumerate press leads. Each tick calls Course.update, so roll/patrol/phase motion advances from its deterministic time-zero phase; this is still not the phase at a full-run arrival.',
    'Pipeline windows simulate production support selection with a fixed horizontal velocity. maxStarHypothetical is intentionally a stress speed; Texas reaches its star after the pipeline.',
    'Finish measurements use production Game.updatePlaying. Grounded values run the current course with hazards/pickups removed; bypass values initialize the capped final-speed grounded state before the spring and step the real trigger order.'
  ],
  fixedFullLeap: fixedLeap,
  courseGeometry: { texasPipeline: (() => { const c = new api.Course(api.TRACKS[0], api.CONFIG.DIFFICULTY.EASY); const s = c.surfaces.find(x => x.kind === 'pipeline'); return { rampWorldX: s.worldX, rampWidth: s.width, rampTriggerRadius: s.triggerRadius, launchVelocityY: s.velocity, platforms: c.platforms.map(p => ({ start: p.worldStart, end: p.worldEnd, y: p.y, length: p.worldEnd - p.worldStart })), gapPx: c.platforms[1].worldStart - c.platforms[0].worldEnd }; })(), finishSpring: 'Every v3 course adds photo spring at length - 0.8 * unit, velocity -840, triggerRadius 22.' },
  pipelineFixedFullLeapWindows: pipelineWindows(),
  finishSpringWindows: finishSpring(),
  deterministicCourseDurations: simulatedCourseDurations(),
  rewardGeometry: rewardGeometry(),
  obstacleFixedFullLeapSummary: compactObstacleSummary(),
  limitations: [
    'A safe simulated collision window proves only collision compatibility, not cue readability, perceived timing, fun, or physical-phone usability.',
    'The obstacle sweep does not compose two obstacles, pickups, surfaces, player input errors, acceleration history, route choice, or damage recovery into one automated run.',
    'Reward entries compare authored height with collision reach; they do not prove a player sees, understands, or chooses every optional reward path.'
  ]
};
process.stdout.write(`${JSON.stringify(output, null, 2)}\n`);
