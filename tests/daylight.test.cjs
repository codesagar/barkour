const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function load() {
  const context = vm.createContext({ console, Math, matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: () => null, setItem() {} }, document: {}, performance: { now: () => 0 } });
  context.window = context; context.addEventListener = () => {};
  for (const file of ['config', 'pet-manifest', 'storage', 'character-assets', 'dog-body', 'character', 'tracks', 'trails', 'art', 'trail-art', 'background', 'collision', 'finish-photo', 'trail-effects', 'game'])
    vm.runInContext(fs.readFileSync(`js/${file}.js`, 'utf8'), context, { filename: `${file}.js` });
  return vm.runInContext('({CONFIG,TRACKS,Course,Character,CHARACTER_ASSETS,Background,DAYLIGHT,Daylight,Scenery,TrailEffects,Game,Art})', context);
}
const api = load();
const luminance = hex => { const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };

function run(track, options = {}) {
  const game = Object.assign(Object.create(api.Game.prototype), { canvas: {}, state: 'START', selectedTrackIndex: track, selectedSpeedIndex: 0, selectedCharacterIndex: 0, speedOptions: ['EASY', 'MEDIUM', 'HARD'],
    dogSprites: api.CHARACTER_ASSETS, effects: [], character: new api.Character(api.CHARACTER_ASSETS[0], 260), background: new api.Background({ width: 1600, height: 800 }),
    audio: { unlock() {}, play() {}, stop() {}, pause() {}, update() {} }, uiTime: 0, accumulator: 0, reducedMotion: false, lowQuality: false, ...options });
  game.startGame();
  for (let i = 0; i < 400 && game.state === 'COUNTDOWN'; i++) game.update(1000 / 60);
  return game;
}

test('every trail has a whole day, written the same way at every hour', () => {
  for (const track of api.TRACKS) {
    const keys = api.DAYLIGHT[track.id], shape = value => typeof value === 'string' ? value.length : Array.isArray(value) ? value.map(shape) : typeof value === 'object' ? Object.keys(value).sort().map(key => [key, shape(value[key])]) : 'n';
    assert.equal(keys[0][0], 0); assert.equal(keys[keys.length - 1][0], 1);
    keys.forEach(([at, light], i) => { if (i) assert.ok(at > keys[i - 1][0]); assert.deepEqual(JSON.stringify(shape(light)), JSON.stringify(shape(keys[0][1])), `${track.id} at ${at}`); });
    assert.ok(api.Daylight.poster[track.id] >= 0 && api.Daylight.poster[track.id] <= 1);
  }
});

test('the light changes a few times a second at most, and in steps too small to see', () => {
  for (const track of api.TRACKS) {
    let last = null, changes = 0;
    for (let i = 0; i <= 3600; i++) { // a one-minute run at 60 frames a second
      const light = api.Daylight.at(track.id, i / 3600);
      if (light === last) continue;
      if (last) for (const tone of ['near', 'far']) assert.ok(Math.abs(luminance(light[tone]) - luminance(last[tone])) < .012, `${track.id} ${tone} at ${i}`);
      last = light; changes++;
    }
    assert.ok(changes <= 60 * 5, `${track.id}: ${changes}`);
  }
});

test('the hill or sea behind the dogs is never as dark as Buddy or as pale as Neet', () => {
  for (const track of api.TRACKS) for (let i = 0; i <= 40; i++) { const light = api.Daylight.at(track.id, i / 40), tone = luminance(track.id === 'coast' ? light.sea[1] : light.near); assert.ok(tone > .09 && tone < .42, `${track.id} ${i / 40}: ${tone.toFixed(3)}`); }
});

test('landing throws up more ground after a longer fall, and never more than the fixed set of grains', () => {
  const live = game => (game.grains || []).filter(g => g.life > 0);
  for (let track = 0; track < 5; track++) {
    const game = run(track); game.distance = game.course.length * .02;
    const size = speed => { game.grains = null; game.puff('down', speed); return live(game).filter(g => g.shape < 3).reduce((sum, g) => sum + g.size, 0); };
    assert.ok(size(1300) > size(600) * 1.2, api.TRACKS[track].id);
    for (let i = 0; i < 60; i++) { game.puff('down', 1400); game.splashes(300, 600, 'tide'); game.launchBurst({ kind: 'mushroom' }, true); }
    assert.ok(game.grains.length <= api.TrailEffects.MAX);
    for (let i = 0; i < 45; i++) game.updateGround(1 / 60, 6);
    assert.equal(live(game).length, 0, 'gone in well under a second');
  }
});

test('the ground moves with the trail, and dust stays below the knee', () => {
  const game = run(0); game.grains = null; game.puff('down', 1000);
  const before = game.grains.map(g => g.x), life = game.grains.map(g => g.life); game.updateGround(0, 50);
  game.grains.forEach((g, i) => { if (life[i] > 0) assert.ok(Math.abs(before[i] - 50 - g.x) < 1e-9); });
  for (let i = 0; i < 40; i++) { game.updateGround(1 / 60, 6); for (const g of game.grains) if (g.life > 0) assert.ok(game.character.groundY - g.y < 48, `${game.character.groundY - g.y}`); }
});

test('fewer effects and reduced motion keep the ground still, and nothing here touches the run', () => {
  for (const calm of [{ lowQuality: true }, { reducedMotion: true }]) { const game = run(3, calm); game.puff('down', 1200); game.splashes(300, 600, 'brook'); game.launchBurst({ kind: 'mushroom' }, true); assert.ok(!(game.grains || []).some(g => g.life > 0)); }
  const play = options => { const game = run(1, options); for (let i = 0; i < 900 && game.state === 'PLAYING'; i++) { if (i % 97 === 0) game.jump(); game.update(1000 / 60); } return [game.distance, game.score, game.treats, game.damage, game.character.y].map(v => +v.toFixed(6)); };
  assert.deepEqual(play({}), play({ lowQuality: true }));
});
