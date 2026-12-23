// Independent uplift checks. Historical fixtures and assertions are intentionally untouched.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = process.cwd();

function runtime(initial = {}) {
  const saved = new Map(Object.entries(initial));
  const localStorage = { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, String(value)) };
  const context = vm.createContext({ console, window: { addEventListener() {} }, document: {}, localStorage });
  for (const file of ['config', 'pet-manifest', 'storage', 'character-assets', 'character', 'tracks', 'art', 'background', 'collision', 'finish-photo', 'game', 'game-ui']) {
    vm.runInContext(fs.readFileSync(path.join(root, 'js', `${file}.js`), 'utf8'), context);
  }
  return { ...vm.runInContext('({ CONFIG, Storage, CHARACTER_ASSETS, Character, TRACKS, Course, Background, Game, Collision })', context), saved, localStorage };
}

function gameFor(api, track = 0, difficulty = 0, dog = 0, phase = 0) {
  const game = Object.create(api.Game.prototype);
  Object.assign(game, {
    canvas: { width: 1600, height: 800 }, selectedTrackIndex: track,
    selectedSpeedIndex: difficulty, selectedCharacterIndex: dog,
    speedOptions: ['EASY', 'MEDIUM', 'HARD'], dogSprites: api.CHARACTER_ASSETS,
    character: new api.Character(api.CHARACTER_ASSETS[dog], 260),
    background: new api.Background({ width: 1600, height: 800 }),
    audio: { unlock() {}, play() {}, stop() {} }, uiTime: 0, reducedMotion: false
  });
  game.startGame(); game.state = 'PLAYING'; game.character.setState('run');
  // Offset the deterministic environmental clock, retaining real acceleration and approach.
  if (phase) {
    const update = game.course.update;
    game.course.update = function (dt, distance, time) { return update.call(this, dt, distance, time + phase); };
  }
  return game;
}

function drive(game, { missPower = false, noInput = false, lead = .57, limit = 20000 } = {}) {
  let maxEffects = 0, maxFractures = 0, minY = 600;
  for (let step = 0; step < limit && game.state === 'PLAYING'; step++) {
    const next = game.course.obstacles.find(item => !item.hit && !item.passed && item.worldX > game.distance - 80);
    const star = missPower && game.course.pickups.find(item => item.type === 'star' && !item.collected && !item.missed);
    const target = star && star.worldX < (next?.worldX ?? Infinity) ? star : game.powers.star > 0 && next?.smash ? null : next;
    if (!noInput && target && !game.character.isJumping && target.worldX > game.distance && target.worldX - game.distance < game.gameSpeed * 60 * lead) game.jump();
    game.updatePlaying(1 / 120);
    maxEffects = Math.max(maxEffects, game.effects.length);
    maxFractures = Math.max(maxFractures, game.fractures?.length || 0);
    minY = Math.min(minY, game.character.y);
    assert.ok(Number.isFinite(game.distance) && Number.isFinite(game.character.y), 'simulation must remain finite');
  }
  return { state: game.state, damage: game.damage, smashes: game.smashes, distance: game.distance, minY, maxEffects, maxFractures };
}


const api=runtime();for (const d of [0,1,2]) for (const lead of [.42,.5,.57,.65,.72]) {const g=gameFor(api,0,d,0);console.log(JSON.stringify({d,lead,...drive(g,{lead,missPower:true})}));}
