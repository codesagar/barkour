const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const { DogRig, DOG_SKELETON, DOG_JOINTS } = require('../js/dog-rig.js');
const { DogShell } = require('../js/dog-shell.js');
const { DOG_SHELL_DATA } = require('../js/dog-shell-data.js');
const { DOG_BODIES, DogBody } = require('../js/dog-body.js');

function runtime() {
  const saved = new Map();
  const context = vm.createContext({ console, window: { addEventListener() {}, devicePixelRatio: 1 }, document: {},
    localStorage: { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) } });
  for (const file of ['config','pet-manifest','storage','character-assets','dog-body','character','tracks','art','background','collision','finish-photo','game','game-ui'])
    vm.runInContext(fs.readFileSync(path.join(root, 'js', `${file}.js`), 'utf8'), context);
  return vm.runInContext('({CONFIG,Storage,CHARACTER_ASSETS,Character,TRACKS,Course,Background,Game,DOG_BODIES,DogBody})', context);
}
function gameFor(api, track, dog, options) {
  const game = Object.create(api.Game.prototype);
  Object.assign(game, { canvas: { width: 1600, height: 800 }, selectedTrackIndex: track, selectedSpeedIndex: 0, selectedCharacterIndex: dog,
    speedOptions: ['EASY','MEDIUM','HARD'], dogSprites: api.CHARACTER_ASSETS, character: new api.Character(api.CHARACTER_ASSETS[dog], 260),
    background: new api.Background({ width: 1600, height: 800 }), audio: { unlock() {}, play() {}, stop() {}, pause() {}, update() {} }, uiTime: 0, reducedMotion: true });
  game.startGame(options); game.state = 'PLAYING'; game.character.setState('run');
  return game;
}
const STEP = 1 / 120;
function dogWith(api, body) { const c = new api.Character(api.CHARACTER_ASSETS[1], 260); c.setBody(body); c.setState('run'); return c; }
// Press now, then follow the leap to the ground.
function leap(c) {
  let ticks = 0, top = 0; c.jump(); const x = [];
  while (c.planting > 0) { c.update(STEP, 6); ticks++; }
  let air = 0; while (c.isJumping) { c.update(STEP, 6); top = Math.max(top, c.groundY - c.y); air++; }
  return { plant: (ticks - 1) * STEP, height: top, air: air * STEP };
}

test('weight and leg length change the leap, by a subtle amount', () => {
  const api = runtime(), height = body => leap(dogWith(api, body)).height;
  const equal = height(api.DOG_BODIES.equal), neet = height(api.DOG_BODIES.neet), buddy = height(api.DOG_BODIES.buddy);
  assert.ok(neet > equal && equal > buddy, `${neet} ${equal} ${buddy}`);
  assert.ok(neet / buddy > 1.1 && neet / buddy < 1.2, `lighter dog leaps ${(neet / buddy).toFixed(3)} times as high`);
  // A taller dog of the same weight leaps higher, and its belly clears more besides.
  const make = leg => api.DogBody.make('tall', { leg }), belly = body => { const b = dogWith(api, body).getBounds(); return 600 - b.y - b.height; };
  assert.ok(height(make(1.1)) > height(make(1)) * 1.05);
  assert.ok(belly(make(1.1)) > belly(make(1)));
  // However extreme the numbers, a body stays within limits that keep a trail fair.
  for (const wild of [{ mass: 9, leg: .1 }, { mass: .01, leg: 9 }, { mass: NaN, trunk: Infinity }]) {
    const ratio = height(api.DogBody.make('wild', wild)) / equal; assert.ok(ratio >= .87 && ratio <= 1.15, `${JSON.stringify(wild)} ${ratio}`);
  }
});

test('a longer dog has a longer body to clear, at the same standing height', () => {
  const api = runtime(), box = body => dogWith(api, body).getBounds(), a = box(api.DOG_BODIES.neet), b = box(api.DOG_BODIES.buddy);
  assert.ok(b.width / a.width > 1.12 && b.width / a.width < 1.32);
  assert.equal(b.y, a.y); assert.equal(b.height, a.height);
  assert.ok(Math.abs((a.x + a.width / 2) - (b.x + b.width / 2)) < 1e-9);
});

test('a press plants the dog first, and leaping again straight after landing is weaker', () => {
  const api = runtime();
  for (const id of ['neet', 'buddy']) {
    const c = dogWith(api, api.DOG_BODIES[id]), first = leap(c), again = leap(c);
    assert.ok(first.plant >= .24 && first.plant <= .27, `${id} plants for ${first.plant}`);
    assert.ok(again.plant > first.plant && again.plant <= .3, `${id} needs longer without momentum`);
    const ratio = again.height / first.height; assert.ok(ratio >= .8 && ratio <= .9, `${id} second leap ${ratio}`);
    assert.ok(again.air < first.air, 'and a shorter flight');
    for (let i = 0; i < 70; i++) c.update(STEP, 6);
    assert.ok(Math.abs(leap(c).height / first.height - 1) < 1e-6, `${id} has its full leap back after a stride`);
  }
});

test('pressing again while planting does nothing, and an edge or a launcher ends the plant', () => {
  const api = runtime(), c = dogWith(api, api.DOG_BODIES.neet);
  c.jump(); c.update(STEP, 6); const left = c.planting; c.jump(); assert.equal(c.planting, left);
  c.launch(-1240); assert.equal(c.velocityY, -1240); assert.equal(c.planting, 0); assert.equal(c.automaticLaunch, true);
  const game = gameFor(api, 0, 1), ledge = game.course.platforms[0];
  for (const item of [...game.course.obstacles, ...game.course.surfaces]) { item.passed = item.used = item.hit = true; }
  game.distance = ledge.worldEnd - 12; game.character.groundY = game.character.y = ledge.y; game.jump();
  let left2 = false; for (let i = 0; i < 12; i++) { game.updatePlaying(STEP); left2 ||= game.character.isJumping; }
  assert.ok(left2 && game.character.velocityY < -700, 'the dog leaps from the edge instead of dropping off it');
});

test('launchers throw every dog on the same flight', () => {
  const api = runtime(), flight = id => { const c = dogWith(api, api.DOG_BODIES[id]); c.launch(-1240); let top = 0; while (c.isJumping) { c.update(STEP, 6); top = Math.max(top, c.groundY - c.y); } return top; };
  assert.equal(flight('neet'), flight('buddy'));
});

test('leaps agree at every frame rate', () => {
  const api = runtime();
  const shots = [30, 60, 120, 144].map(hz => { const game = gameFor(api, 0, 0); game.jump(); for (let i = 0; i < hz * 6; i++) game.update(1000 / hz); return JSON.stringify([game.distance, game.character.y, game.character.velocityY, game.damage]); });
  for (const shot of shots) assert.equal(shot, shots[0]);
});

test('runs with real bodies are recorded apart from the equal-body ones, which stay readable', () => {
  const api = runtime(), now = gameFor(api, 0, 0), old = gameFor(api, 0, 0, { historicalDynamic: true });
  assert.equal(now.runContext.capabilityProfile, 'dog-bodies-v1'); assert.equal(now.character.body.id, 'buddy');
  assert.equal(old.runContext.capabilityProfile, 'equal-pet-v1'); assert.equal(old.character.body.fixed, true);
  const S = api.Storage, record = { ...now.runContext, version: 4 };
  assert.equal(S.recordsComparable(record, now.runContext), true);
  const before = { ...record, capabilityProfile: 'equal-pet-v1' };
  assert.equal(S.validV4Provenance(before), true); assert.equal(S.recordsComparable(before, now.runContext), false);
});

// ---- The skeleton ---------------------------------------------------------------
const K = 512 / 224;
// Run, leap at `wait` seconds into the gallop, and return every step.
function motion(body, speed, wait, material = {}) {
  const v = speed * 60 * K, start = DogRig.startProfile(v), rig = new DogRig(material, body), out = []; rig.reset(-start.distance, 0); rig.start(v);
  let y = 0, vy = 0, air = false, leaps = 0, push = 0, time = 0, since = 9; const at = start.duration + .8 + wait;
  for (let i = 1; i * STEP < 5; i++) {
    const t = i * STEP; since += STEP;
    if (!air && !push && ((!leaps && t >= at) || leaps === 1)) { time = Math.round(DogBody.plantTime(body, DogBody.momentum(body, since)) / STEP) * STEP; push = 1e-9; }
    if (push && (push += STEP) >= time - 1e-6) { push = 0; air = true; leaps++; vy = -960 * K * DogBody.leap(body, DogBody.momentum(body, since)); }
    if (air) { const a = vy; vy += 1650 * K * STEP; y += (a + vy) / 2 * STEP; if (y >= 0) { y = vy = 0; air = false; since = 0; } }
    out.push({ air, push: push > 0, leaps, y, pose: rig.step(STEP, { x: -start.distance + start.x(t), y, vy, airborne: air, speed: t >= start.duration ? v : 0, push: push ? push / time : 0, pushTime: time }) });
  }
  return out;
}

test('both hind paws are planted before every leap, wherever in the stride it is asked for', () => {
  for (const body of [DOG_BODIES.neet, DOG_BODIES.buddy, DogBody.make('tall', { leg: 1.1 }), DogBody.make('short', { leg: .9, trunk: 1.2 })]) for (const speed of [6, 9]) for (let k = 0; k < 14; k++) {
    const steps = motion(body, speed, k * .04), label = `${body.id}/${speed}/${k}`;
    for (const n of [1, 2]) {
      const off = steps.findIndex(s => s.leaps === n && s.air); let down = 0;
      for (let i = off - 1; steps[i].push && steps[i].pose.legs.filter(l => l.girdle === 'hind' && l.planted).length === 2; i--) down++;
      assert.ok(down * STEP >= .1, `${label} leap ${n}: both down for ${(down * STEP * 1000).toFixed(0)} ms`);
      assert.ok(steps[off - 1].pose.legs.every(l => l.girdle === 'hind' || !l.planted), `${label}: forelegs are up`);
    }
    for (const s of steps) for (const leg of s.pose.legs) if (leg.planted) assert.ok(leg.slip < .02, `${label} ${leg.id} slid ${leg.slip}`);
  }
});

test('a dog gathers low over its paws, then rises smoothly into the leap', () => {
  for (const body of [DOG_BODIES.neet, DOG_BODIES.buddy, DogBody.make('tall', { leg: 1.1 })]) for (const speed of [6, 9]) for (let k = 0; k < 14; k++) {
    const steps = motion(body, speed, k * .04), L = body.leg, stand = DogRig.skeletonFor(body), at = (i, joint) => steps[i].y - steps[i].pose[joint].y;
    const from = steps.findIndex(s => s.push), off = steps.findIndex(s => s.air), all = [...Array(off - from).keys()].map(i => i + from), label = `${body.id}/${speed}/${k}`;
    const lowest = joint => all.reduce((a, b) => at(b, joint) < at(a, joint) ? b : a), front = lowest('withers'), back = lowest('hip'), paws = (i, girdle) => steps[i].pose.legs.filter(l => l.planted && (!girdle || l.girdle === girdle)).length;
    assert.ok(at(front, 'withers') < 175 * L && at(back, 'hip') < 138 * L, `${label} only sinks to ${at(front, 'withers').toFixed(0)} and ${at(back, 'hip').toFixed(0)}`);
    assert.ok(front < back, `${label}: the front loads before the hips`);
    assert.equal(paws(back, 'hind'), 2, `${label}: the hips sink onto both hind paws`);
    assert.ok(all.filter(i => paws(i, 'fore')).length * STEP >= .05, `${label}: a forepaw takes weight on the way in`);
    const span = i => steps[i].pose.withers.x - steps[i].pose.hip.x; assert.ok(Math.min(...all.map(span)) < stand.span * .86, `${label}: the body draws together`);
    // The push itself brings the body up to speed: nothing is added as the paws leave.
    const middle = i => -(steps[i].pose.hip.y + steps[i].pose.withers.y) / 2, rise = i => (middle(i) - middle(i - 1)) / STEP;
    for (let i = back + 1; i <= off + 3; i++) assert.ok(Math.abs(rise(i) - rise(i - 1)) < 520, `${label}: at ${i - off} the body jumps from ${rise(i - 1).toFixed(0)} to ${rise(i).toFixed(0)}`);
    assert.ok(rise(off - 1) > rise(off + 1) * .8, `${label}: leaves the ground at ${rise(off - 1).toFixed(0)} and flies at ${rise(off + 1).toFixed(0)}`);
  }
});

test('a leap grows out of the stride, at whatever point in it the press comes', () => {
  for (const body of [DOG_BODIES.neet, DOG_BODIES.buddy]) for (const speed of [6, 9]) for (let k = 0; k < 16; k++) {
    const steps = motion(body, speed, k * .04), from = steps.findIndex(s => s.push), off = steps.findIndex(s => s.air), label = `${body.id}/${speed}/${k}`;
    const parts = { hips: s => s.pose.hip.y, withers: s => s.pose.withers.y, head: s => s.pose.head.y }, change = (f, i) => Math.abs(f(steps[i + 1]) - 2 * f(steps[i]) + f(steps[i - 1])) / STEP;
    // Nothing gives the press away: the body goes on exactly as the stride was carrying it.
    for (const [name, f] of Object.entries(parts)) for (let i = from - 1; i < from + 5; i++) assert.ok(change(f, i) < 150, `${label}: the ${name} jump by ${change(f, i).toFixed(0)} at the press`);
    // The rest of the stride is hurried, not skipped: no paw darts to its place.
    for (let n = 0; n < 4; n++) for (let i = from - 1; i < off - 1; i++) {
      const [a, b] = [steps[i], steps[i + 1]].map(s => s.pose.legs[n]), paw = l => l.joints.at(-2), far = Math.hypot(paw(b).x - paw(a).x, paw(b).y - paw(a).y) / STEP;
      assert.ok(far < 4000, `${label}: ${a.id} moves at ${far.toFixed(0)}`);
      if (a.planted && !b.planted) assert.ok(b.height < 30, `${label}: ${a.id} leaves the ground without a jump`);
    }
  }
});

test('the body climbs nose up, tips over at the top and lands nose down', () => {
  for (const body of [DOG_BODIES.neet, DOG_BODIES.buddy, DogBody.make('tall', { leg: 1.1 })]) for (const speed of [6, 9]) {
    const steps = motion(body, speed, .2), off = steps.findIndex(s => s.air), land = steps.findIndex((s, i) => i > off && !s.air), up = i => -steps[i].pose.bodyAngle * degrees, label = `${body.id}/${speed}`;
    const flight = [...Array(land - off).keys()].map(i => i + off), top = flight.reduce((a, b) => steps[b].y < steps[a].y ? b : a);
    assert.ok(up(off) > 24 && up(off) < 34, `${label}: leaves at ${up(off).toFixed(0)}`); assert.ok(Math.abs(up(top)) < 10, `${label}: level at the top, ${up(top).toFixed(0)}`);
    assert.ok(up(land - 1) < -20 && up(land - 1) > -32, `${label}: lands at ${up(land - 1).toFixed(0)}`);
    const steepest = flight.reduce((a, b) => up(b) > up(a) ? b : a); assert.ok(steepest - off < 24, `${label}: steepest early`);
    for (let i = steepest + 1; i < land; i++) assert.ok(up(i) <= up(i - 1) + 1e-6, `${label}: never tips back up`);
    // It keeps its length as it tilts.
    const long = i => Math.hypot(steps[i].pose.withers.x - steps[i].pose.hip.x, steps[i].pose.withers.y - steps[i].pose.hip.y), rest = DogRig.skeletonFor(body).span;
    for (const i of flight) assert.ok(long(i) > rest * .86 && long(i) < rest * 1.16, `${label}: the trunk is ${(long(i) / rest).toFixed(2)} of its length`);
    assert.ok(Math.abs(up(Math.min(steps.length - 1, land + 1))) < 32 && steps[land].pose.legs.some(l => l.girdle === 'fore' && l.planted), `${label}: the forepaws take the landing`);
  }
});

test('the drawn body stays with the leap and a forepaw is down as it lands', () => {
  for (const body of [DOG_BODIES.neet, DOG_BODIES.buddy]) for (let k = 0; k < 6; k++) {
    const steps = motion(body, 6, k * .09);
    for (const s of steps) if (s.air) assert.ok(Math.abs(s.y - 200 - (s.pose.hip.y + s.pose.withers.y) / 2) < 45, `${body.id} body is ${s.y - 200 - (s.pose.hip.y + s.pose.withers.y) / 2} from the leap`);
    const land = steps.findIndex((s, i) => i && steps[i - 1].air && !s.air && s.leaps === 2);
    assert.ok(steps.slice(land, land + 6).some(s => s.pose.legs.some(l => l.girdle === 'fore' && l.planted)), `${body.id}/${k} lands on its forepaws`);
  }
});

test('each dog runs on its own proportions', () => {
  const neet = DogRig.skeletonFor(DOG_BODIES.neet), buddy = DogRig.skeletonFor(DOG_BODIES.buddy);
  assert.equal(neet.span, DOG_SKELETON.span); assert.ok(buddy.span / neet.span > 1.38 && buddy.span / neet.span < 1.48);
  assert.equal(buddy.withers.y, neet.withers.y); // they stand the same height
  assert.ok(buddy.stand.foreNear - buddy.stand.hindNear > neet.stand.foreNear - neet.stand.hindNear + 20, 'and the legs stand further apart');
});

const degrees = 180 / Math.PI, spread = list => Math.max(...list) - Math.min(...list);
const inside = (a, b, c) => { const p = Math.atan2(a.y - b.y, a.x - b.x), q = Math.atan2(c.y - b.y, c.x - b.x), d = Math.abs(p - q) * degrees; return d > 180 ? 360 - d : d; };

test('no paw curls further than its joints allow, running, planting or leaping', () => {
  for (const body of [DOG_BODIES.neet, DOG_BODIES.buddy, DogBody.make('tall', { leg: 1.1 })]) for (const speed of [6, 9]) for (let k = 0; k < 6; k++)
    for (const s of motion(body, speed, k * .09)) for (const leg of s.pose.legs) {
      const j = leg.joints, label = `${body.id} ${leg.id} ${s.pose.mode}`;
      if (leg.girdle === 'fore') {
        assert.ok(inside(j[2], j[3], j[4]) >= DOG_JOINTS.wrist - .5, `${label} wrist ${inside(j[2], j[3], j[4])}`);
        assert.ok(inside(j[1], j[2], j[3]) >= 54, `${label} elbow ${inside(j[1], j[2], j[3])}`);
      } else {
        assert.ok(inside(j[1], j[2], j[3]) >= 90, `${label} hock ${inside(j[1], j[2], j[3])}`);
        assert.ok(inside(j[0], j[1], j[2]) >= 47, `${label} stifle ${inside(j[0], j[1], j[2])}`);
      }
    }
});

// Where a real dog carries its chest: straight above the front of the foreleg when standing,
// with the elbow close under the ribs, never far behind them.
test('the forelegs stand under the front of the chest, and the upper arm never folds back flat at a run', () => {
  for (const body of [DOG_BODIES.neet, DOG_BODIES.buddy]) {
    const rig = new DogRig({}, body); rig.reset(0, 0);
    const still = rig.step(STEP, { x: 0, y: 0, vy: 0, airborne: false, speed: 0 }), chest = still.neckBase.x;
    for (const leg of still.legs.filter(l => l.girdle === 'fore')) {
      assert.ok(leg.joints[1].x - chest > 15, `${body.id} ${leg.id} shoulder sits ${(leg.joints[1].x - chest).toFixed(0)} ahead`);
      assert.ok(leg.joints[2].x - chest > -25, `${body.id} ${leg.id} elbow sits ${(leg.joints[2].x - chest).toFixed(0)} ahead`);
    }
    for (const { pose, leaps } of motion(body, 7.5, 0)) if (!leaps && pose.mode === 'gallop') for (const leg of pose.legs.filter(l => l.girdle === 'fore')) {
      const [, shoulder, elbow] = leg.joints, back = Math.atan2(shoulder.x - elbow.x, elbow.y - shoulder.y) * degrees;
      assert.ok(back < 80, `${body.id} ${leg.id} upper arm ${back.toFixed(0)} degrees back`);
    }
  }
});

const within = (shape, x, y) => shape.reduce((odd, [bx, by], i) => { const [ax, ay] = shape.at(i - 1); return (ay > y) !== (by > y) && x < ax + (y - ay) / (by - ay) * (bx - ax) ? !odd : odd; }, false);
// The breast runs on into the foreleg, and the rump into the thigh: where a leg begins it
// lies on the body exactly, and from there down it stretches like skin, never tearing open.
test('the top of every leg stays sewn to the body, running, planting and leaping', () => {
  for (const id of ['neet', 'buddy']) {
    const shell = DOG_SHELL_DATA[id], mesh = DogShell.mesh(shell), scale = shell.scale;
    for (const { pose } of motion(DOG_BODIES[id], 7.5, .2, shell.material).filter((_, i) => i % 5 === 0)) {
      const v = DogShell.vertices(shell, pose).vertices, { bones, target: trunk, pull } = DogShell.trunk(mesh, pose, scale);
      const flow = shell.coat ? { amount: shell.coat * Math.min(1.5, pose.wind), beat: pose.time * 8 } : null;
      for (const slot of ['foreNear', 'foreFar', 'hindNear', 'hindFar']) {
        const part = mesh.parts[slot.slice(0, 4)], from = mesh.ranges[slot], at = i => ({ x: v[(from + i) * 5], y: v[(from + i) * 5 + 1] }), label = `${id} ${slot} ${pose.mode}`;
        let held = 0;
        // Coat on a web leaves the ribs with it, and only past the point where the web does.
        part.points.forEach((p, i) => { if (p.grip === 0 && !(p.webs || []).some(web => web.on > 0)) { held++; DogShell.put(p.base, bones, pull, trunk, scale, flow, 0, 0); assert.ok(Math.hypot(DogShell.spot.x - at(i).x, DogShell.spot.y - at(i).y) < .01, `${label} has come off the body`); } });
        assert.ok(held > 40, `${label} hangs on the body by ${held} points`);
        const { cut, box } = shell.parts[slot.slice(0, 4)], painted = p => within(cut.keep, (p.u - box[0]) / cut.zoom + cut.at[0], (p.v - box[1]) / cut.zoom + cut.at[1]);
        for (let k = 0; k < part.index.length; k += 3) {
          const [i, j] = [part.index[k], part.index[k + 1]], a = part.points[i], b = part.points[j]; if (a.grip === 1 || !painted(a) || !painted(b)) continue;
          const rest = Math.hypot(a.u - b.u, a.v - b.v) * scale, now = Math.hypot(at(i).x - at(j).x, at(i).y - at(j).y);
          assert.ok(now < rest * 4, `${label} is stretched ${(now / rest).toFixed(1)} times`);
        }
      }
    }
  }
});

// Jaw and cheek move with the head, but throat and nape are the neck's own skin; and the tail
// grows out of the rump, also when that tucks in as the hind legs reach forward.
test('the head stays sewn to the neck, and the tail to the rump, running, planting and leaping', () => {
  for (const id of ['neet', 'buddy']) {
    const shell = DOG_SHELL_DATA[id], mesh = DogShell.mesh(shell), scale = shell.scale, head = mesh.parts.head, spot = DogShell.spot;
    assert.ok(head.points.some(p => p.grip === 0) && head.points.some(p => p.grip === 1), `${id} head is not sewn on`);
    let tucked = 0;
    for (const { pose } of motion(DOG_BODIES[id], 7.5, .2, shell.material).filter((_, i) => i % 5 === 0)) {
      const v = DogShell.vertices(shell, pose).vertices, { bones, target, pull } = DogShell.trunk(mesh, pose, scale), body = DogShell.trunk(mesh, pose, scale);
      const flow = shell.coat ? { amount: shell.coat * Math.min(1.5, pose.wind), beat: pose.time * 8 } : null, at = (slot, i) => [v[(mesh.ranges[slot] + i) * 5], v[(mesh.ranges[slot] + i) * 5 + 1]];
      head.points.forEach((p, i) => { if (p.grip !== 0) return; const [x, y] = at('head', i); DogShell.put(p.base, bones, pull, target, scale, flow, 0, 0); assert.ok(Math.hypot(spot.x - x, spot.y - y) < .01, `${id} ${pose.mode} head has come off the neck`); });
      const [root] = DogShell.tail(shell, mesh, pose, body), gap = Math.min(...mesh.parts.body.points.map((_, i) => { const [x, y] = at('body', i); return Math.hypot(x - root.x, y - root.y); }));
      assert.ok(gap < 20 * scale, `${id} ${pose.mode} tail stands ${gap.toFixed(1)} off the rump`);
      tucked = Math.max(tucked, pull.gather);
    }
    assert.ok(tucked > .5, `${id} never gathers`);
  }
});

test('the dogs turn their legs over at nearly the same rate and cover the same ground', () => {
  for (const speed of [6, 7.5, 9]) {
    const v = speed * 60 * K, rate = body => v / DogRig.stride(v, body), gap = rate(DOG_BODIES.neet) / rate(DOG_BODIES.buddy);
    assert.ok(gap > 1.01 && gap < 1.06, `at ${speed} Neet takes ${gap.toFixed(3)} strides to each of Buddy's`);
  }
});

// Degrees above level at the tip of the tail, which points back.
const tip = pose => { const [a, b] = pose.tail.slice(-2); return Math.atan2(a.y - b.y, a.x - b.x) * degrees; };
test("a tail lifts and curls at a run and settles as the dog slows; soft ears flop, upright ones give a little", () => {
  const range = {};
  for (const id of ['neet', 'buddy']) {
    const steps = motion(DOG_BODIES[id], 6, 1, DOG_SHELL_DATA[id].material), run = steps.filter((s, i) => i * STEP > 1.6 && !s.leaps && !s.push), air = steps.filter(s => s.air);
    range[id] = { run: spread(run.map(s => DogShell.earTurn(s.pose.ears[0], 1) * degrees)), air: spread(air.map(s => DogShell.earTurn(s.pose.ears[0], 1) * degrees)) };
    if (id === 'buddy') assert.ok(run.every(s => tip(s.pose) > 20), 'his tail tip stays up at a run');
  }
  assert.ok(range.buddy.run > 18 && range.buddy.air > 45, JSON.stringify(range)); assert.ok(range.neet.run > 20 && range.neet.run < range.buddy.run * .6 && range.neet.air < range.buddy.air * .8, JSON.stringify(range));

  const v = 6 * 60 * K, rig = new DogRig(DOG_SHELL_DATA.buddy.material, DOG_BODIES.buddy); rig.reset(0, 0);
  // Averaged over one wag, which takes a second and a half.
  let x = 0, pose; const settled = () => { let sum = 0; for (let i = 0; i < 180; i++) sum += tip(pose = rig.step(STEP, { x, y: 0, speed: 0 })); return sum / 180; };
  settled(); const still = settled(); let top;
  for (let i = 0; i < 360; i++) pose = rig.step(STEP, { x: x += v * STEP, y: 0, speed: v });
  top = tip(pose);
  for (let i = 0; i < 180; i++) { const now = v * (1 - (i + 1) / 180); pose = rig.step(STEP, { x: x += now * STEP, y: 0, speed: now }); }
  const slowed = tip(pose); settled(); const after = settled();
  assert.ok(top > still + 25 && top > slowed && Math.abs(after - still) < 6, `running ${top}, slowed ${slowed}, standing ${after} against ${still}`);
  assert.ok(pose.legs.every(l => l.planted), 'and it ends up standing on all four paws');
});

test("tail hair blows about more than the tail's core, without jerking, and lies still on a standing dog", () => {
  const { material } = DOG_SHELL_DATA.buddy, steps = motion(DOG_BODIES.buddy, 6, 1, material), hair = steps.map(s => s.pose.tailHair[6] * degrees);
  assert.ok(spread(hair.slice(240)) > 15, `it only moves ${spread(hair.slice(240)).toFixed(0)} degrees`);
  for (let i = 1; i < hair.length; i++) assert.ok(Math.abs(hair[i] - hair[i - 1]) < 9, `it jumps ${(hair[i] - hair[i - 1]).toFixed(1)} degrees in one step`);
  const rig = new DogRig(material, DOG_BODIES.buddy); rig.reset(0, 0); const still = [];
  for (let i = 0; i < 600; i++) { const p = rig.step(STEP, { x: 0, y: 0, speed: 0 }); if (i > 240) still.push(p.tailHair[6] * degrees); }
  assert.ok(spread(still) < 45, `standing, it swings ${spread(still).toFixed(0)} degrees`);
  // Only a dog with loose hair gets any, and the core keeps its place underneath it.
  assert.equal(DogShell.mesh(DOG_SHELL_DATA.neet).parts.hairBehind.points.length, 0);
  assert.ok(DogShell.mesh(DOG_SHELL_DATA.buddy).parts.hairBehind.locks.length > 40);
});

test('an ear stays on the head along its whole base and bends gradually to its tip', () => {
  for (const id of ['neet', 'buddy']) for (const slot of ['earNear', 'earFar']) {
    const part = DogShell.mesh(DOG_SHELL_DATA[id]).parts[slot], at = ear => { const out = []; DogShell.flop(out, 0, part, { x: 0, y: 0 }, 0, ear, 1, 1, null); return out; };
    const still = at([0, 0, 0, 0]), bent = at([.2, .5, .8, 1]), long = Math.hypot(part.flap.dx, part.flap.dy);
    const moved = (from, to) => part.points.flatMap((p, i) => p.down >= from && p.down <= to ? [Math.hypot(bent[i * 5] - still[i * 5], bent[i * 5 + 1] - still[i * 5 + 1]) / long] : []);
    const mean = list => list.reduce((sum, v) => sum + v, 0) / list.length, bands = [[-.05, .08], [.2, .3], [.45, .55], [.7, .8], [.92, 1.05]].map(([a, b]) => mean(moved(a, b)));
    assert.ok(Math.max(...moved(-.05, .05)) < .08, `${id} ${slot}: the base shifts ${(Math.max(...moved(-.05, .05)) * 100).toFixed(0)}% of the ear`);
    assert.ok(bands[4] > .4, `${id} ${slot}: the tip only moves ${(bands[4] * 100).toFixed(0)}%`);
    for (let i = 1; i < bands.length; i++) assert.ok(bands[i] > bands[i - 1], `${id} ${slot}: ${bands.map(v => v.toFixed(2))}`);
    // A hinge would turn the whole ear at once: halfway down it has done well under half the travel.
    assert.ok(bands[2] < bands[4] * .45, `${id} ${slot}: it swings like a hinge, ${bands.map(v => v.toFixed(2))}`);
  }
});

test("an ear follows the head root first and tip last, without jolts or a hooked end", () => {
  for (const id of ['neet', 'buddy']) for (const speed of [6, 9]) {
    const label = `${id} at ${speed}`, steps = motion(DOG_BODIES[id], speed, 1, DOG_SHELL_DATA[id].material).slice(120);
    const turn = (s, along) => DogShell.earTurn(s.pose.ears[0], along) * degrees, tips = steps.map(s => turn(s, 1));
    assert.ok(tips.every(Number.isFinite), label);
    let jolt = 0; for (let i = 2; i < tips.length; i++) jolt = Math.max(jolt, Math.abs(tips[i] - 2 * tips[i - 1] + tips[i - 2]) / STEP);
    assert.ok(jolt < 360, `${label}: the tip changes speed by ${jolt.toFixed(0)} degrees a second in one step`);
    for (const s of steps) { // nothing hangs from the tip, so the last fifth is never the sharpest bend
      const fifths = [0, .2, .4, .6, .8].map(a => Math.abs(turn(s, a + .2) - turn(s, a))), most = Math.max(...fifths);
      if (most > 8) assert.ok(fifths[4] < most * .7, `${label}: ${fifths.map(v => v.toFixed(0))}`);
    }
    if (id === 'neet') { // an upright ear stands firm at its base while the tip trails, and never folds over
      const base = steps.map(s => turn(s, .25)); assert.ok(Math.max(...base.map(Math.abs)) < 24, `${label}: the base leans ${Math.max(...base.map(Math.abs)).toFixed(0)}`);
      assert.ok(tips.every(t => Math.abs(t) < 65), `${label}: the tip folds over, ${Math.min(...tips).toFixed(0)}..${Math.max(...tips).toFixed(0)}`);
    }
    if (id !== 'buddy') continue;
    const run = steps.filter(s => !s.leaps && !s.push), root = run.map(s => turn(s, .2)), end = run.map(s => turn(s, 1)), mean = l => l.reduce((a, b) => a + b, 0) / l.length, mr = mean(root), me = mean(end);
    const match = lag => { let sum = 0; for (let i = 0; i + lag < root.length; i++) sum += (root[i] - mr) * (end[i + lag] - me); return sum / (root.length - lag); };
    let late = 0; for (let lag = 1; lag < 36; lag++) if (match(lag) > match(late)) late = lag;
    assert.ok(late * STEP > .08, `${label}: the tip trails the root by only ${(late * STEP * 1000).toFixed(0)} ms`);
    // A soft ear in the wind: it swings freely, and ripples run down it, bending it both ways at once.
    assert.ok(spread(end) > 55 && spread(end) < 115, `${label}: the tip swings ${spread(end).toFixed(0)} degrees at a run`);
    // The upper part flows too: it is not a stiff half with a loose half below it.
    const upper = spread(run.map(s => turn(s, .25))); assert.ok(upper > 23 && upper < spread(end) * .45, `${label}: the upper part swings ${upper.toFixed(0)} degrees at a run`);
    const waves = run.filter(s => { const bends = [0, .25, .5, .75].map(a => turn(s, a + .25) - turn(s, a)); return Math.min(...bends) < -2.5 && Math.max(...bends) > 2.5; });
    assert.ok(waves.length > run.length * .25, `${label}: it ripples only ${(waves.length / run.length * 100).toFixed(0)}% of the time`);
    const fall = steps.filter(s => s.air && s.leaps === 1).slice(-40); assert.ok(Math.max(...fall.map(s => turn(s, 1))) > 75, `${label}: it floats up as the dog falls`);
  }
});

test("a feathered tail is fullest at its base and tapers to the tip", () => {
  const shell = DOG_SHELL_DATA.buddy, per = (shell.hair.steps + 1) * 2;
  const away = (p, line) => Math.min(...line.slice(1).map((b, i) => { const a = line[i], dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy))); return Math.hypot(a.x + dx * t - p.x, a.y + dy * t - p.y); }));
  const thirds = [[], [], []];
  for (const { pose } of motion(DOG_BODIES.buddy, 6, 1, shell.material).slice(240).filter((_, i) => i % 12 === 0)) {
    const mesh = DogShell.vertices(shell, pose), v = mesh.vertices, core = DogShell.along(pose.tail.slice(0, shell.tail.points), mesh.parts.tail.bones, shell.scale);
    mesh.parts.hairBehind.locks.forEach((lock, n) => { let far = 0; for (let i = n * per; i < (n + 1) * per; i++) far = Math.max(far, away({ x: v[i * 5], y: v[i * 5 + 1] }, core)); thirds[Math.min(2, Math.floor(lock.t * 3))].push(far); });
  }
  const [base, middle, end] = thirds.map(list => list.reduce((sum, d) => sum + d, 0) / list.length);
  assert.ok(base > middle && middle > end * 1.2 && end > 2, `hair stands ${[base, middle, end].map(d => d.toFixed(0))} off the tail from base to tip`);
});

test("Buddy's trunk is drawn 15% shallower than painted, standing and running, and the neck keeps its place", () => {
  // Where the painted coat has its back and its belly, at five places from loin to ribs.
  const coat = [[190, 122, 379], [260, 115, 377], [336, 116, 385], [410, 119, 397], [480, 113, 405]];
  const shell = DOG_SHELL_DATA.buddy, mesh = DogShell.mesh(shell), slim = shell.parts.body, painted = { ...slim, girth: undefined }, [nx, ny] = slim.joints[slim.joints.length - 1];
  const drawn = (part, trunk, x, y) => { DogShell.put(DogShell.hang(part, DogShell.frameOf(part), x, y), trunk.bones, trunk.pull, trunk.target, shell.scale, null, 0, 0); return { x: DogShell.spot.x, y: DogShell.spot.y }; };
  const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  for (const { pose } of motion(DOG_BODIES.buddy, 6, 1, shell.material).filter((_, i) => i % 12 === 0)) {
    const trunk = DogShell.trunk(mesh, pose, shell.scale), depth = (part, [x, back, belly]) => gap(drawn(part, trunk, x, back), drawn(part, trunk, x, belly));
    for (const at of coat) { const share = depth(slim, at) / depth(painted, at); assert.ok(Math.abs(share - .85) < .015, `${pose.mode}: ${share.toFixed(3)} at ${at[0]}`); }
    assert.ok(gap(drawn(slim, trunk, nx, ny), drawn(painted, trunk, nx, ny)) < 3, `${pose.mode}: the neck keeps its place under the head`);
  }
});

test('a dog with only a stub has no tail on its skeleton', () => {
  const lines = id => { let n = 0; const ctx = new Proxy({}, { get: (_, name) => name === 'stroke' ? () => n++ : () => {}, set: () => true }), rig = new DogRig(DOG_SHELL_DATA[id].material, DOG_BODIES[id]);
    DogShell.bones(ctx, DOG_SHELL_DATA[id], rig.step(STEP, { x: 0, y: 0, speed: 0 }), 0, 0, 224); return n; };
  assert.equal(lines('buddy') - lines('neet'), 1);
});

test('nothing of a dog falls outside the frame it is drawn in', () => {
  const F = DogShell.frame;
  for (const id of ['neet', 'buddy']) for (const speed of [6, 9]) for (const wait of [0, .3]) for (const { pose } of motion(DOG_BODIES[id], speed, wait, DOG_SHELL_DATA[id].material).filter((s, i) => i % 3 === 0)) {
    const shell = DOG_SHELL_DATA[id], mesh = DogShell.mesh(shell), v = DogShell.vertices(shell, pose).vertices; assert.equal(v.length, mesh.count * 5);
    for (let i = 0; i < v.length; i += 5) {
      const x = v[i] - pose.rootX, y = v[i + 1] - pose.rootY;
      assert.ok(x >= F.x && x <= F.x + F.w && y >= F.y && y <= F.y + F.h, `${id} ${pose.mode} reaches ${x.toFixed(0)}, ${y.toFixed(0)}`);
    }
  }
});
