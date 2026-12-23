const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');

function runtime() {
  const saved = new Map();
  const context = vm.createContext({ console, window: { addEventListener() {}, devicePixelRatio: 1 }, document: {},
    localStorage: { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) } });
  for (const file of ['config','pet-manifest','storage','character-assets','character','tracks','art','background','collision','finish-photo','game','game-ui'])
    vm.runInContext(fs.readFileSync(path.join(root, 'js', `${file}.js`), 'utf8'), context);
  return vm.runInContext('({CONFIG,Storage,CHARACTER_ASSETS,Character,TRACKS,Course,Background,Game})', context);
}

function gameFor(api, track, difficulty, dog) {
  const game = Object.create(api.Game.prototype);
  Object.assign(game, { canvas: { width: 1600, height: 800 }, selectedTrackIndex: track, selectedSpeedIndex: difficulty,
    selectedCharacterIndex: dog, speedOptions: ['EASY','MEDIUM','HARD'], dogSprites: api.CHARACTER_ASSETS,
    character: new api.Character(api.CHARACTER_ASSETS[dog], 260), background: new api.Background({ width: 1600, height: 800 }),
    audio: { unlock() {}, play() {}, stop() {} }, uiTime: 0, reducedMotion: true });
  game.startGame(); game.state = 'PLAYING'; game.character.setState('run'); return game;
}

function drive(game, { lead = .57, missPower = false, targetSouvenirs = false, partitions = [1 / 120] } = {}) {
  const trace = [], maxSteps = 30000;
  const hitObstacle = game.hitObstacle;
  game.hitObstacle = function (obstacle) {
    trace.push({ event: 'contact', time: this.playTime, distance: this.distance, obstacle: { id: obstacle.id, beatId: obstacle.beatId,
      mechanism: obstacle.mechanism, type: obstacle.type, worldX: obstacle.worldX, active: obstacle.active, warning: obstacle.warning,
      width: obstacle.width, height: obstacle.height } });
    return hitObstacle.call(this, obstacle);
  };
  for (let step = 0; step < maxSteps && game.state === 'PLAYING'; step++) {
    const obstacle = game.course.obstacles.find(item => !item.hit && !item.passed && item.active !== false && item.worldX > game.distance - 80);
    const star = game.course.pickups.find(item => item.type === 'star' && !item.collected && !item.missed);
    const souvenir = targetSouvenirs && game.course.pickups.find(item => item.type === 'souvenir' && !item.collected && !item.missed);
    const candidates = [];
    if (obstacle && !(game.powers.star > 0 && obstacle.smash)) candidates.push({ item: obstacle, kind: 'obstacle', lead });
    if (missPower && star && star.worldX > game.distance) candidates.push({ item: star, kind: 'miss-star', lead: .72 });
    if (souvenir && souvenir.worldX > game.distance) candidates.push({ item: souvenir, kind: 'souvenir', lead });
    candidates.sort((a, b) => a.item.worldX - b.item.worldX);
    const target = candidates[0];
    if (target && !game.character.isJumping && target.item.worldX > game.distance && target.item.worldX - game.distance <= game.gameSpeed * 60 * target.lead) {
      game.jump(); trace.push({ event: 'jump', kind: target.kind, time: game.playTime, distance: game.distance,
        targetX: target.item.worldX, dx: target.item.worldX - game.distance, speed: game.gameSpeed * 60 });
    }
    const before = { damage: game.damage, souvenirs: game.souvenirs, smashes: game.smashes, star: game.powers.star };
    game.updatePlaying(partitions[step % partitions.length]);
    if (game.damage !== before.damage) trace.push({ event: 'damage', time: game.playTime, distance: game.distance, damage: game.damage });
    if (game.souvenirs !== before.souvenirs) trace.push({ event: 'souvenir', time: game.playTime, distance: game.distance, count: game.souvenirs });
    if (game.smashes !== before.smashes) trace.push({ event: 'smash', time: game.playTime, distance: game.distance, count: game.smashes });
    if (before.star > 0 && game.powers.star === 0) trace.push({ event: 'expiry', time: game.playTime, distance: game.distance });
  }
  return { state: game.state, layout: game.course.layoutId, time: game.playTime, wallTime: game.wallTime, distance: game.distance,
    damage: game.damage, jumps: game.jumps, treats: game.treats, souvenirs: game.souvenirs, smashes: game.smashes,
    star: game.course.pickups.find(item => item.type === 'star' && !item.collected && !item.missed), trace };
}

const api = runtime();
const report = { generated: new Date().toISOString(), availableRecovery: Object.keys(vm.runInNewContext('({})')), runs: [] };
for (let track = 0; track < 5; track++) for (let difficulty = 0; difficulty < 3; difficulty++) for (let dog = 0; dog < 2; dog++) {
  for (const lead of [.42,.50,.57,.65,.72]) {
    const game = gameFor(api, track, difficulty, dog);
    if (!game.course.recovery) continue;
    report.runs.push({ track: api.TRACKS[track].id, difficulty, dog, lead, mode: 'miss-power', ...drive(game, { lead, missPower: true }) });
  }
  const rewards = gameFor(api, track, difficulty, dog);
  if (rewards.course.recovery) report.runs.push({ track: api.TRACKS[track].id, difficulty, dog, lead: .57, mode: 'rewards', ...drive(rewards, { lead: .57, targetSouvenirs: true }) });
  const longFrames = gameFor(api, track, difficulty, dog);
  if (longFrames.course.recovery) report.runs.push({ track: api.TRACKS[track].id, difficulty, dog, lead: .57, mode: 'long-frames', ...drive(longFrames, { lead: .57, partitions: [1/120,1/120,.15,1/60] }) });
}
fs.writeFileSync(path.join(root, 'evidence/design-recovery/technical-recovery-probe.json'), JSON.stringify(report, null, 2));
const summary = report.runs.map(({ trace, ...run }) => ({ ...run, traceEvents: trace.filter(item => item.event !== 'jump') }));
console.log(JSON.stringify(summary, null, 2));
