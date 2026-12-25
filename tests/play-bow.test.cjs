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

test('held, it has the measures of dogs photographed in a play bow', () => {
    for (const asset of api.CHARACTER_ASSETS) {
        const dog = new api.WaitingDog(asset), deg = 180 / Math.PI, stood = wait(dog, .5), head = up(stood.head), paws = Math.max(...forelegs(stood).map(leg => leg.joints[4].x)); dog.bowing = true; const pose = wait(dog, 1.5), id = asset.assetId, rump = up(pose.hip);
        for (const leg of forelegs(pose)) {
            const [withers, shoulder, elbow, wrist, paw] = leg.joints; assert.ok(leg.planted && leg.slip < .5, `${id}: both paws down`);
            assert.ok(up(elbow) < 32 && up(wrist) < 32, `${id}: elbow ${up(elbow).toFixed(0)} and wrist ${up(wrist).toFixed(0)}: the forearm lies on the ground`);
            assert.ok(up(wrist) - Math.max(up(elbow), up(paw)) < 12, `${id}: no bump at the wrist`); assert.ok(paw.x - elbow.x > 95, `${id}: ${(paw.x - elbow.x).toFixed(0)} from elbow to paw`); assert.ok(elbow.x > withers.x, `${id}: elbows a little ahead of the withers`);
        }
        assert.ok(Math.max(...forelegs(pose).map(leg => leg.joints[4].x)) > paws + 80, `${id}: paws out in front`); assert.ok(rump > 185, `${id}: the rump stays up`);
        // The shoulders hang at about six tenths of the rump's height. Lower, there was no room left for a breast.
        const withers = up(pose.withers) / rump, back = Math.atan2(up(pose.hip) - up(pose.withers), pose.withers.x - pose.hip.x) * deg; assert.ok(withers > .55 && withers < .72, `${id}: withers at ${withers.toFixed(2)}`); assert.ok(back > 15 && back < 38, `${id}: the back slopes ${back.toFixed(0)} degrees`);
        const look = pose.head.angle * deg, neck = pose.neckAngle * deg, long = Math.hypot(pose.head.x - pose.neckBase.x, pose.head.y - pose.neckBase.y); assert.ok(up(pose.head) < head * .64 && up(pose.head) > 80, `${id}: head low, at ${up(pose.head).toFixed(0)}, standing ${head.toFixed(0)}`); assert.ok(neck > 48 && neck < 92, `${id}: the neck comes forward out of the shoulders, ${neck.toFixed(0)}`); assert.ok(Math.abs(look) < 14, `${id}: looking ahead, ${look.toFixed(0)}`);
        assert.ok(pose.head.x - pose.neckBase.x > 48, `${id}: with a length of neck behind the ear`);
        // Slim as he is, Neet shows all of his neck. With the head as low as Buddy's, his ear sat on a flat back and the head looked plugged into the shoulders.
        if (id === 'neet') { assert.ok(neck < 62 && long > 75, `${id}: ${long.toFixed(0)} of neck, rising ${(90 - neck).toFixed(0)} degrees`); assert.ok(up(pose.head) > up(pose.withers) + 24, `${id}: the head is above the back`); }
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

// A neck coming off the top of the shoulder over a bite where the breast should be: Sagar asked when anyone had last seen a dog like that.
test('the breast stays under the throat in the bow, in front of the elbow', () => {
    for (const asset of api.CHARACTER_ASSETS) {
        const dog = new api.WaitingDog(asset); dog.bowing = true; const pose = wait(dog, 1.5), id = asset.assetId, mould = pose.mould, near = forelegs(pose).find(leg => leg.side === 'near'), elbow = near.joints[2];
        assert.ok(mould.length >= 4, id); const breast = mould[0]; assert.ok(breast.dx > 20 && breast.dy > 0, `${id}: it is brought forward and down`);
        assert.ok(breast.x + breast.dx > elbow.x + 15, `${id}: ahead of the elbow`); assert.ok(breast.x + breast.dx < pose.head.x + 60 && up(breast) < up(pose.head) - 5, `${id}: under the head`);
        dog.bowing = false; const after = wait(dog, 1.5); assert.equal(after.mould.length, 0, `${id}: standing he is as he was painted`); assert.equal(after.open, 0); assert.equal(after.bare, undefined);
    }
});

test('flesh is moved by one rule for trunk, legs and head, and flattened on the ground', () => {
    const DogShell = vm.runInContext('DogShell', context), push = [{ x: 100, y: -50, dx: 20, dy: 10, r: 30 }], points = [100, -50, 0, 0, 1, 130, -50, 0, 0, 1, 200, -50, 0, 0, 1, 40, 21, 0, 0, 1];
    DogShell.press(points, 0, points.length, push, { y: 1, flat: .5 });
    assert.deepEqual([points[0], points[1]], [120, -40]); assert.ok(points[5] > 137 && points[5] < 138, 'less with the distance'); assert.equal(points[10], 200, 'and not at all far off'); assert.ok(Math.abs(points[16] - 11) < .1, 'half as deep in the ground');
});

test('chin up on a forward neck, the head lies over the neck by its collar and fades out behind it; on a run it never does', () => {
    const DogShell = vm.runInContext('DogShell', context), faded = pose => { const v = DogShell.vertices(dog.shell, pose).vertices; let n = 0; for (let i = 4; i < v.length; i += 5) { assert.ok(v[i] >= 0 && v[i] <= 2); if (v[i] > 1) n++; } return n; }; let dog = null;
    for (const asset of api.CHARACTER_ASSETS) {
        dog = new api.WaitingDog(asset); assert.equal(faded(wait(dog, .5)), 0, `${asset.assetId}, standing`); dog.bowing = true; const bowed = wait(dog, 1.5); if (asset.assetId === 'buddy') assert.ok(faded(bowed) > 6, 'buddy, in the bow'); else assert.equal(faded(bowed), 0, 'neet, whose neck stays up'); // and at the winner's chin: tests/licks.test.cjs
        const rig = new api.DogRig(dog.shell.material, api.DogBody.of(asset.assetId)); let x = 0; for (let i = 0; i < 300; i++) { x += 3; rig.step(STEP, { x, y: 0, speed: 360 }); } assert.equal(faded(rig.pose), 0, `${asset.assetId}, running`);
    }
});
