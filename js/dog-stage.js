// Puts the painted dogs on the game's stage. The game keeps its simple physics, one point
// that runs and leaps (js/character.js). This follows that point with the skeleton of
// js/dog-rig.js and hands the pose to js/dog-shell.js. Nothing here feeds back into play.
//
// Where the painted dogs cannot be drawn (no WebGL2), `shellFor` returns null and every
// screen keeps the older sprite frames.

const DogStage = {
    // Decode the art. This never fails: a dog whose art does not load keeps its sprites.
    load(art = typeof DOG_ART !== 'undefined' ? DOG_ART : {}) {
        return Promise.all(Object.entries(art).map(([id, source]) => new Promise(done => {
            const image = new Image(); image.onload = () => { DogShell.images.set(id, image); done(); }; image.onerror = () => done(); image.src = source;
        })));
    },
    shellFor(asset) { const shell = DOG_SHELL_DATA[asset?.assetId]; return shell && DogShell.ready(shell) ? shell : null; },

    // A dog standing about, for the menus. Every picture of the same dog shares one pose.
    standing: new Map(),
    idle(asset, ms) {
        const id = asset.assetId, step = 1 / 120; let dog = this.standing.get(id);
        if (!dog || ms < dog.ms) {
            dog = { rig: new DogRig(DOG_SHELL_DATA[id].material, DogBody.of(id)), ms }; this.standing.set(id, dog);
            for (let i = 0; i < 120; i++) dog.rig.step(step, { x: 0, y: 0 }); // let ears and tail settle
        }
        if (ms - dog.ms > 500) dog.ms = ms - 500; // back from a run or another tab
        while (ms - dog.ms >= step * 1000) { dog.rig.step(step, { x: 0, y: 0 }); dog.ms += step * 1000; }
        return dog.rig.pose;
    },

    // ---- One pose as a short list of numbers, for the finish photos -------------------
    LEGS: Object.freeze([['hindFar', 5], ['hindNear', 5], ['foreFar', 6], ['foreNear', 6]]),
    EARS: 4, TAIL: 9,
    pack(pose) {
        const to = (v, places) => Math.round(v * places) / places, out = [];
        const point = p => out.push(to(p.x - pose.rootX, 10), to(p.y - pose.rootY, 10)), angle = v => out.push(to(v, 1000));
        for (const v of [pose.phase, pose.wind, pose.running, pose.blink, pose.time % 100, pose.head.angle]) angle(v);
        for (const p of [pose.hip, pose.spineMid, pose.neckBase, pose.head]) point(p);
        for (const [id] of this.LEGS) pose.legs.find(leg => leg.id === id).joints.forEach(point);
        for (const ear of pose.ears) ear.forEach(angle);
        pose.tail.forEach(point); pose.tailHair.forEach(angle); angle(pose.bodyAngle); angle(pose.flex);
        return out;
    },
    unpack(list) {
        const joints = this.LEGS.reduce((sum, [, n]) => sum + n, 0), size = 6 + 2 * (4 + joints + this.TAIL) + 2 * this.EARS + this.TAIL - 1;
        // Photos kept before the trunk's own angle and bend were saved end two numbers earlier.
        const whole = list?.length === size + 2;
        if (!Array.isArray(list) || (list.length !== size && !whole) || !list.every(Number.isFinite)) return null;
        let at = 0; const next = () => list[at++], point = () => ({ x: next(), y: next() }), many = (n, one) => Array.from({ length: n }, one);
        const pose = { rootX: 0, rootY: 0, phase: next(), wind: next(), running: next(), blink: next(), time: next() }, tilt = next();
        pose.hip = point(); pose.spineMid = point(); pose.neckBase = point(); pose.head = { ...point(), angle: tilt };
        pose.legs = this.LEGS.map(([id, n]) => ({ id, joints: many(n, point) }));
        pose.ears = many(2, () => many(this.EARS, next)); pose.tail = many(this.TAIL, point); pose.tailHair = many(this.TAIL - 1, next);
        pose.bodyAngle = whole ? next() : Math.atan2(pose.neckBase.y - pose.hip.y, pose.neckBase.x - pose.hip.x) + .04; pose.flex = whole ? next() : 0;
        return pose;
    }
};

// One dog on the trail. Distances here are game pixels; the skeleton works in the pixels
// of the 512 frame, `k` times finer.
class DogRunner {
    static for(asset, size) { const shell = DOG_SHELL_DATA[asset?.assetId]; return shell ? new DogRunner(shell, DogBody.of(asset.assetId), size) : null; }

    constructor(shell, body, size) {
        this.k = 512 / size; this.body = body; this.rig = new DogRig(shell.material, body);
        this.floor = new Float64Array(2 * DogRunner.SAMPLES + 1); this.brink = [Infinity, Infinity]; this.fresh = true;
    }

    // Stand still wherever the next step finds the dog.
    reset() { this.fresh = true; this.rig.pose = null; }
    get pose() { return this.rig.pose; }

    // The start from a standstill: `x(t)` is how far the dog has come after `t` seconds.
    startProfile(speed) {
        const { duration, distance, x } = DogRig.startProfile(speed * this.k), k = this.k;
        return { duration, distance: distance / k, x: t => x(t) / k };
    }
    start(speed) { this.rig.start(speed * this.k); }

    // One step of the game. `distance` is how far along the trail the dog is, `floorAt(d)`
    // the height of the trail there.
    step(dt, dog, distance, speed, floorAt) {
        const k = this.k, y = dog.isJumping ? dog.y : dog.groundY;
        this.feel(distance, dog.groundY, floorAt);
        if (this.fresh) { this.rig.reset(distance * k, y * k); this.fresh = false; }
        const ground = x => {
            const at = Math.max(0, Math.min(this.floor.length - 1.001, (x / k - distance) / DogRunner.SPACING + DogRunner.SAMPLES)), i = Math.floor(at);
            return (this.floor[i] + (this.floor[i + 1] - this.floor[i]) * (at - i)) * k;
        };
        this.rig.step(dt, { x: distance * k, y: y * k, vy: dog.velocityY * k, airborne: dog.isJumping, speed: speed * k, ground, solid: x => x > (distance - this.brink[0]) * k && x < (distance + this.brink[1]) * k,
            push: dog.planting > 0 ? 1 - dog.planting / dog.plantTime + 1e-9 : 0, pushTime: dog.plantTime });
        // Where paws came down, measured from the dog.
        return this.rig.drainEvents().filter(event => event.type === 'footfall').map(event => ({ x: event.x / k - distance, y: event.y / k }));
    }

    // How the ground slopes under the dog, for its shadow.
    get tilt() { const n = DogRunner.SAMPLES, reach = 4; return Math.atan((this.floor[n + reach] - this.floor[n - reach]) / (2 * reach * DogRunner.SPACING)); }

    // The trail under the dog, felt outward from where it stands. Slopes are followed. At the
    // edge of a ledge the ground carries on level, for the dog is on it until the game says it
    // has left, but `brink` says how far each way there is something for a paw to stand on.
    feel(distance, here, floorAt) {
        const n = DogRunner.SAMPLES, gap = DogRunner.SPACING; this.floor[n] = here; this.brink = [Infinity, Infinity];
        for (const side of [-1, 1]) for (let i = 1, last = here, edge = false; i <= n; i++) {
            const y = edge ? last : floorAt(distance + side * i * gap);
            if (Math.abs(y - last) > gap * DogRunner.STEEPEST) {
                edge = true;
                if (y > last) { // a drop: find where it begins, less a little for the width of a paw
                    let near = (i - 1) * gap, far = i * gap;
                    for (let j = 0; j < 4; j++) { const mid = (near + far) / 2; if (Math.abs(floorAt(distance + side * mid) - last) > gap * DogRunner.STEEPEST) far = mid; else near = mid; }
                    this.brink[side < 0 ? 0 : 1] = near - 3;
                }
            } else last = y;
            this.floor[n + side * i] = last;
        }
    }
}
DogRunner.SPACING = 10; DogRunner.SAMPLES = 14; DogRunner.STEEPEST = .8;

if (typeof module !== 'undefined') module.exports = { DogStage, DogRunner };
