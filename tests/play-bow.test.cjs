// The dog who waits bows to play (WaitingDog in js/homecoming.js): a real play bow, for both dogs, and nothing else about how a dog moves.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

const context = vm.createContext({ console, window: { addEventListener() {}, devicePixelRatio: 1 }, document: {}, localStorage: { getItem: () => null, setItem() {} } });
for (const file of ['config','pet-manifest','storage','character-assets','dog-body','dog-rig','dog-shell-data','dog-shell','dog-stage','character','homecoming']) vm.runInContext(fs.readFileSync(path.join(root, 'js', `${file}.js`), 'utf8'), context);
vm.runInContext('DogShell.ready = shell => Boolean(shell);', context);
const api = vm.runInContext('({CHARACTER_ASSETS,WaitingDog,DogRig,DogBody,DOG_SKELETON,DOG_SHELL_DATA})', context), STEP = 1 / 120;
const wait = (dog, seconds, look = () => {}) => { for (let t = 0; t < seconds; t += STEP) { dog.step(STEP); look(dog.rig.pose); } return dog.rig.pose; };
const forelegs = pose => pose.legs.filter(leg => leg.girdle === 'fore'), up = point => -point.y;

test('held, the forearms lie flat in one line with paws well ahead, the head is down over them and the rump is up', () => {
    for (const asset of api.CHARACTER_ASSETS) {
        const dog = new api.WaitingDog(asset), stood = wait(dog, .5), head = up(stood.head), paws = Math.max(...forelegs(stood).map(leg => leg.joints[4].x)), nose = stood.head.x; dog.bowing = true; const pose = wait(dog, 1.5), id = asset.assetId;
        for (const leg of forelegs(pose)) {
            const [withers, shoulder, elbow, wrist, paw] = leg.joints; assert.ok(leg.planted && leg.slip < .5, `${id}: both paws down`);
            assert.ok(up(elbow) < 50 && up(wrist) < 30, `${id}: elbow ${up(elbow).toFixed(0)} and wrist ${up(wrist).toFixed(0)} above the ground`);
            // It used to stand up at the wrist, like a hand on a table.
            assert.ok(up(wrist) - Math.max(up(elbow), up(paw)) < 6, `${id}: no bump at the wrist`); assert.ok(paw.x - elbow.x > 95, `${id}: ${(paw.x - elbow.x).toFixed(0)} from elbow to paw`); assert.ok(paw.x > shoulder.x + 45 && shoulder.x > withers.x, id);
        }
        assert.ok(Math.max(...forelegs(pose).map(leg => leg.joints[4].x)) > paws + 80, `${id}: paws out in front`); assert.ok(up(pose.head) < head * .32 && up(pose.head) > 45, `${id}: head at ${up(pose.head).toFixed(0)}, standing ${head.toFixed(0)}`);
        assert.ok(up(pose.hip) > 185, `${id}: the rump stays up`); assert.ok(up(pose.hip) - up(pose.withers) > 75, `${id}: the back slopes down`); assert.ok(pose.head.x > nose - 60, id);
    }
});

test('it goes down and comes up in one easy movement, and stands as it stood', () => {
    for (const asset of api.CHARACTER_ASSETS) {
        const dog = new api.WaitingDog(asset), before = wait(dog, .5), stood = { withers: up(before.withers), head: up(before.head), paws: forelegs(before).map(leg => leg.joints[4].x) }; let last = null, worst = 0, sunk = 0;
        const smooth = pose => { if (last) for (const [i, p] of [pose.withers, pose.head, ...forelegs(pose).flatMap(leg => [leg.joints[2], leg.joints[3]])].entries()) worst = Math.max(worst, Math.hypot(p.x - last[i].x, p.y - last[i].y)); last = [pose.withers, pose.head, ...forelegs(pose).flatMap(leg => [leg.joints[2], leg.joints[3]])].map(p => ({ ...p })); for (const leg of forelegs(pose)) sunk = Math.min(sunk, up(leg.joints[2]), up(leg.joints[3])); };
        dog.bowing = true; wait(dog, 1.2, smooth); dog.bowing = false; const after = wait(dog, 1.4, smooth);
        assert.ok(worst < 9, `${asset.assetId}: nothing jumps, ${worst.toFixed(1)} in a step`); assert.ok(sunk >= 0, `${asset.assetId}: no elbow in the ground`);
        assert.ok(Math.abs(up(after.withers) - stood.withers) < 3 && Math.abs(up(after.head) - stood.head) < 4, asset.assetId); forelegs(after).forEach((leg, i) => assert.ok(Math.abs(leg.joints[4].x - stood.paws[i]) < 6, `${asset.assetId}: paws back where they were`));
    }
});

test('the bow belongs to the waiting dog alone: the shared skeleton and every other dog are as they were', () => {
    const kept = JSON.stringify(api.DOG_SKELETON), asset = api.CHARACTER_ASSETS[0], run = () => { const rig = new api.DogRig(api.DOG_SHELL_DATA[asset.assetId].material, api.DogBody.of(asset.assetId)); let x = 0; for (let i = 0; i < 400; i++) { if (i > 60) x += 3; rig.step(STEP, { x, y: 0, speed: i > 60 ? 360 : 0 }); } return JSON.stringify(rig.pose); };
    const before = run(), dog = new api.WaitingDog(asset); dog.bowing = true; wait(dog, 1); assert.equal(JSON.stringify(api.DOG_SKELETON), kept); assert.equal(run(), before);
});

// Sagar saw a neck that still pointed up, with the skull on the shoulder: it dived 42 degrees while the head stayed as when he stands.
test('held, back, neck and head make one line, with a length of neck between ear and shoulder', () => {
    for (const asset of api.CHARACTER_ASSETS) {
        const dog = new api.WaitingDog(asset), deg = 180 / Math.PI, stood = wait(dog, .5), length = p => Math.hypot(p.head.x - p.neckBase.x, p.head.y - p.neckBase.y), own = length(stood); dog.bowing = true; const pose = wait(dog, 1.5), id = asset.assetId;
        const back = Math.atan2(pose.withers.y - pose.hip.y, pose.withers.x - pose.hip.x) * deg, neck = Math.atan2(pose.head.y - pose.neckBase.y, pose.head.x - pose.neckBase.x) * deg, look = pose.head.angle * deg, shoulder = forelegs(pose).find(leg => leg.side === 'near').joints[1];
        assert.ok(neck > 0 && neck < 25, `${id}: the neck reaches forward, ${neck.toFixed(0)} below level`); assert.ok(back > neck && neck > look, `${id}: ${back.toFixed(0)}, ${neck.toFixed(0)}, ${look.toFixed(0)}: each a little flatter than the last`); assert.ok(neck - look < 25 && Math.abs(look) < 12, `${id}: the head is not thrown back`);
        assert.ok(pose.head.x - shoulder.x > 20, `${id}: the skull is clear of the shoulder by ${(pose.head.x - shoulder.x).toFixed(0)}`); assert.ok(length(pose) > own * 1.2, `${id}: the neck stretches out`);
        dog.bowing = false; assert.ok(Math.abs(length(wait(dog, 1.5)) - own) < 1, `${id}: and is its own length again`);
    }
});

test('the skin behind the jaw lies on along the neck for the picture of the bow, and is given back to the dog who runs', () => {
    const DogShell = vm.runInContext('DogShell', context), ctx = new Proxy({}, { get: () => () => {}, set: () => true }), kept = skin => JSON.stringify(skin.map(p => [p.grip, p.base]));
    for (const asset of api.CHARACTER_ASSETS) {
        const dog = new api.WaitingDog(asset), skin = DogShell.mesh(dog.shell).parts.head.points, own = skin.map(p => p.grip), before = kept(skin), seen = []; DogShell.draw = () => { seen.push(skin.map(p => p.grip)); return true; };
        wait(dog, .5); dog.draw(ctx, 0, 0, 224); dog.bowing = true; wait(dog, 1.5); dog.draw(ctx, 0, 0, 224); assert.deepEqual(seen[0], own, `${asset.assetId}, standing`);
        const freed = skin.filter((p, i) => seen[1][i] < own[i] - .2); assert.ok(freed.length > 20, `${asset.assetId}: ${freed.length} points let go of the head`); assert.ok(freed.every(p => Number.isFinite(p.u))); assert.equal(kept(skin), before, `${asset.assetId}: the runner's neck is as it was`);
    }
});
