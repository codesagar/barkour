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

// Neet's coat is short: folded, it drew a line across the cheek and left a pale patch with an edge under the chin.
test('with the chin down the skin of the throat goes with the head for that one picture, and is given back to the neck', () => {
    const DogShell = vm.runInContext('DogShell', context), dab = { addColorStop() {} }, ctx = new Proxy({ createRadialGradient: () => dab }, { get: (o, k) => o[k] || (() => {}), set: () => true });
    for (const asset of api.CHARACTER_ASSETS) {
        const dog = new api.WaitingDog(asset), skin = DogShell.mesh(dog.shell).parts.head.points, own = JSON.stringify(skin.map(p => p.grip)), seen = []; DogShell.draw = () => { seen.push(skin.map(p => p.grip)); return true; };
        wait(dog, .5); dog.draw(ctx, 0, 0, 224); dog.bowing = true; wait(dog, 1.5); dog.draw(ctx, 0, 0, 224); assert.equal(JSON.stringify(seen[0]), own, `${asset.assetId}, standing`);
        if (asset.assetId === 'neet') assert.ok(seen[1].every(grip => grip > .999), 'no fold left'); else assert.equal(JSON.stringify(seen[1]), own, 'long hair hides it');
        assert.equal(JSON.stringify(skin.map(p => p.grip)), own, `${asset.assetId}: the dog who runs has the same neck as ever`);
    }
});
