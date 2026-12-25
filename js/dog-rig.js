// One shared dog: a skeleton and the motion that drives it. Every dog in the game
// (Buddy, Neet, and later a dog made from a player's photo) moves by these same
// rules. A dog's build (js/dog-body.js) sets the proportions of its own skeleton, and
// its shell (js/dog-shell.js) is the coat over it. The rig is presentation only: it
// reads the physics body and never writes to it.
//
// Units are source pixels of the 512 px character frame, y down. World x is
// distance travelled, so a planted paw keeps the same world x until it lifts.
//
// Motion, in the order a player sees it:
//   idle    four paws down, breathing.
//   start   weight goes back and all four legs flex, the forelegs lift, both hind
//           legs push, and the dog leaves the ground stretched out. Plays once.
//   gallop  a loop that never replays the start. Each paw reaches, touches down,
//           carries the dog and lifts, in rotary order: far hind, near hind,
//           stretched flight, near fore, far fore, gathered flight.
//   push    a leap grows out of the stride the dog is in: it hurries the rest of that
//           stride along to the next landing of its hind paws, gathers low over them
//           while the front already rises, and pushes itself up and forward.
//   air     the leap itself: the body climbs nose up, tips over at the top and comes down
//           nose first, reaching with the forepaws. Lands into the gallop at the near
//           forepaw's touch-down.
//
// Sources for the numbers (dogs at the gallop, used as targets):
//   Maes et al. 2008, J Exp Biol 211:138      hind lag 15-18 %, fore lag 18-21 %
//   Williams et al. 2009, PMC2726852          hock 140 > 105 (at 40 % of stance) > 155 deg
//   Walter, Carrier & Kim, SICB abstract      standing start: forelegs unweighted,
//                                             all limbs flex, then hindlimb push-off
//   Inkila et al. 2025, PLoS One 20:e0315907  take-off over a bar: each forepaw down 75-91 ms,
//                                             each hind paw 74-84 ms, forelegs about half the
//                                             upward push, hock folding to 103-109 deg
//   Formenton et al. 2019, Front Vet Sci 6    how far a dog's joints fold when folded by
//                                             hand: wrist 32, elbow 50, knee 58, hock 40

const RIG_DEG = Math.PI / 180;

const DOG_SKELETON = Object.freeze({
    schemaVersion: 2,
    // Standing joints, relative to the paw root on level ground.
    hip: Object.freeze({ x: -84, y: -192 }),
    withers: Object.freeze({ x: 64, y: -208 }),   // top of the shoulder blade
    span: 148,                                    // hip to withers at rest
    hind: Object.freeze({ femur: 70, tibia: 76, foot: 57 }),
    fore: Object.freeze({ scapula: 62, humerus: 52, radius: 80, foot: 29 }),
    pawHeight: 15,                                // paw joint above the ground when flat
    toe: Object.freeze({ x: 18, y: 9 }),          // from the paw joint, paw flat
    neckBase: Object.freeze({ x: 12, y: 10 }),    // from the withers, in the body frame
    neck: 57,
    tailBase: Object.freeze({ x: -24, y: -10 }),  // from the hip, in the body frame
    tail: Object.freeze({ segments: 8, length: 18 }),
    standAnkle: Object.freeze({ hind: 129, fore: 4 }),
    standBlade: 34,                               // leans the shoulder forward to the front of the chest
    // Where the paws stand when the dog is still, relative to the paw root.
    stand: Object.freeze({ hindFar: -92, hindNear: -120, foreNear: 74, foreFar: 90 })
});

// The tightest inside angle each joint may fold to (180 = straight). The knee may tuck a
// little further than it does when someone folds a dog's leg by hand (about 58), because a
// hind leg this short needs it to pass under the body at a gallop.
const DOG_JOINTS = Object.freeze({ elbow: 60, wrist: 78, stifle: 48, toes: 152 });

// The gallop, as data. Phases are fractions of one stride; lengths are source px.
// Paw x is relative to the paw root and height is above the ground. `ankle` is what the
// lowest joint does: for a hind leg the angle at the hock (180 = straight, never past
// it), for a foreleg the angle of the pastern (0 = straight down, + = paw ahead of the
// wrist). `blade` is the angle of the shoulder blade from straight down. Swing keys run
// from lift (0) to the next touch-down (1).
const DOG_GALLOP = Object.freeze({
    legs: Object.freeze([
        Object.freeze({ id: 'hindFar', girdle: 'hind', side: 'far', down: 0 }),
        Object.freeze({ id: 'hindNear', girdle: 'hind', side: 'near', down: .13 }),
        Object.freeze({ id: 'foreNear', girdle: 'fore', side: 'near', down: .47 }),
        Object.freeze({ id: 'foreFar', girdle: 'fore', side: 'far', down: .63 })
    ]),
    duty: .25,
    // Middle of the ground contact for each girdle.
    centre: Object.freeze({ hind: -112, fore: 94 }),
    hind: Object.freeze({
        stanceAnkle: [[0, 141], [.2, 120], [.4, 107], [.7, 128], [1, 155]],
        swingX: [[.13, -202], [.3, -168], [.5, -92], [.7, -32], [.87, -20]],
        swingHeight: [[.13, 25], [.3, 58], [.5, 60], [.7, 38], [.87, 13]],
        swingAnkle: [[0, 155], [.13, 142], [.3, 112], [.5, 95], [.7, 104], [.87, 130], [1, 141]]
    }),
    fore: Object.freeze({
        stanceAnkle: [[0, 30], [.3, 32], [.65, 12], [1, -26]],
        swingX: [[.12, 23], [.28, 46], [.48, 98], [.66, 150], [.84, 177]],
        swingHeight: [[.12, 15], [.28, 36], [.48, 54], [.66, 54], [.84, 30]],
        swingAnkle: [[0, -26], [.12, -52], [.28, -66], [.48, -52], [.66, -20], [.84, 16], [1, 30]],
        stanceBlade: [[0, 43], [.5, 35], [1, 28]],
        swingBlade: [[0, 28], [.25, 30], [.55, 37], [.84, 45], [1, 43]]
    }),
    // Heights above the ground through the stride. Hips sink as the hind legs load and
    // rise as they push; the withers do the same half a stride later.
    hipHeight: [[0, 191], [.12, 184], [.24, 184], [.38, 193], [.5, 197], [.65, 198], [.8, 198], [.92, 195]],
    withersHeight: [[0, 205], [.12, 208], [.25, 213], [.38, 214], [.5, 208], [.62, 199], [.75, 197], [.88, 202]],
    flexPeak: .94                                 // back most rounded, legs gathered
});

// The standing start, as data. Keys are fractions of the whole start.
const DOG_START = Object.freeze({
    crouch: .18, drive: .40,                      // seconds: weight back, then push
    hipHeight: [[0, 192], [.16, 178], [.31, 162], [.45, 162], [.62, 174], [.82, 191], [1, 196]],
    withersHeight: [[0, 208], [.14, 198], [.28, 194], [.42, 204], [.58, 218], [.8, 218], [1, 210]],
    flex: [[0, 0], [.3, .75], [.5, .35], [.7, -.45], [.86, -.95], [1, -.98]],
    lean: [[0, 0], [.18, -9], [.31, -11], [.5, -4], [.7, 0], [1, 0]],
    // Hind paws: the near one steps up beside the far one, then both push together.
    hindStep: Object.freeze({ from: .03, to: .27, x: -80, height: 13 }),
    hindLift: Object.freeze({ far: -178, near: -184 }),
    foreLift: Object.freeze({ far: .17, near: .26 }),
    foreSwingFrom: Object.freeze({ far: .42, near: .40 })
});

// The take-off, as data. Keys are seconds before the dog leaves the ground, so the last
// part, the plant and the push, always looks the same. Whatever time there is before it
// (js/dog-body.js, `plantTime`) goes to finishing the stride the press came in: the body
// fades from its gallop into these curves, and each paw goes on from where it was.
//   A forepaw on the ground stays until it is spent; one on its way down lands and helps;
//   one that has only just lifted stays up. Both hind paws land together, close under the
//   body, and stay to the end.
const DOG_PUSH = Object.freeze({
    fade: .11,                                     // the gallop is gone this long before take-off
    hipHeight: [[-.3, 193], [-.2, 183], [-.15, 166], [-.11, 147], [-.075, 134], [-.05, 135], [-.025, 151], [0, 183]],
    pitch: [[-.3, 0], [-.2, -4], [-.15, -3], [-.11, 2], [-.075, 9], [-.05, 15], [-.025, 22], [0, 28]], // + is nose up
    flex: [[-.3, .3], [-.2, .8], [-.14, 1.35], [-.09, 1.5], [-.05, .9], [0, -.75]],
    lean: [[-.3, 0], [-.2, -6], [-.12, -20], [-.07, -18], [0, 4]], // the weight goes back, then forward
    neck: [[-.3, 54], [-.17, 60], [-.1, 56], [0, 46]], look: [[-.3, 3], [-.17, 7], [-.09, 2], [0, -3]],
    leaveSpeed: 2150, leaveTurn: 200,              // how fast the average dog's body rises, and turns (degrees), as it leaves
    // Hind paws: how long they push for, how fast they may swing in, and where they stand from the hip.
    hind: Object.freeze({ contact: [.105, .16], swing: 1450, apart: .018, leave: Object.freeze({ far: -66, near: -84 }), ahead: 66, behind: -99, ankle: [[0, 132], [.3, 110], [.55, 104], [1, 158]] }),
    // Forepaws: how much of its natural time a landing may be cut to, the least time between
    // it and the hind paws', and when the last one leaves.
    fore: Object.freeze({ hurry: .55, most: .32, before: .02, leave: .072, reach: 80, behind: -20, ankle: [[0, 26], [.5, 44], [1, -10]], blade: [[0, 41], [.5, 34], [1, 26]] }),
    early: .07,                                    // hind legs that run out of length may leave this long before take-off
    trail: .06                                     // hind paws may still be pushing this long after take-off
});

// A leap, keyed by vertical speed over take-off speed: -1 leaving, 0 at the top, +1
// landing. The body tips over at an even rate, as anything does in the air. Hind paws are
// relative to the hip, forepaws to the withers, y down.
const DOG_AIR = Object.freeze({
    pitch: [[-1, 28], [-.9, 34.5], [-.76, 35.5], [-.5, 28], [-.2, 14.5], [.1, 1], [.4, -11], [.7, -20], [1, -26]], // + is nose up
    middle: 200,                                   // height of the body's middle at the top of the leap
    landing: 188,                                  // height of the withers as the forepaws touch
    flex: [[-1, -.75], [-.8, -.8], [-.5, -.3], [0, .8], [.5, .1], [1, -.45]],
    hind: Object.freeze({ x: [[-1, -84], [-.85, -118], [-.5, -98], [0, -26], [.5, -48], [1, -88]], y: [[-1, 166], [-.85, 146], [-.5, 122], [0, 112], [.5, 128], [1, 152]], ankle: [[-1, 158], [-.6, 140], [0, 102], [.5, 116], [1, 136]] }),
    fore: Object.freeze({ x: [[-1, 88], [-.6, 76], [0, 72], [.5, 108], [1, 94]], y: [[-1, 116], [-.6, 110], [0, 122], [.5, 148], [1, 172]], ankle: [[-1, -34], [-.55, -44], [0, -30], [.5, 4], [1, 26]], blade: [[-1, 40], [-.55, 40], [0, 34], [.5, 42], [1, 44]] })
});

// Ears and tail are loose parts with weight, in moving air. They swing under the weight
// they feel (more on landing, none in free fall) and trail in the wind of running, rising
// and falling. How much is a property of the shell's material: a soft drop ear swings
// more than a stiff upright one. These are neutral defaults.
const DOG_RIG_DEFAULT_MATERIAL = Object.freeze({
    // An ear is a strip of four links, wide and firm at the head, thin and soft at the tip.
    // hang: which way it points at rest, in degrees (90 down, -90 up). weight: how hard
    // gravity swings it. stiff: how firmly each link follows the one before it. soft: the
    // bend, in radians, past which it firms up. inner, drag: how fast a swing dies in the ear
    // and in the air. air: how hard wind lifts it. back: degrees it is carried back at a run.
    // flutter: how strongly passing air sets off ripples that run from the head to the tip,
    // beat: how many a second at a full run.
    // most, ease: the hardest jolt it feels (in g) and over how many seconds. at: where the
    // near and the far ear sit, from the head joint.
    ear: Object.freeze({ hang: 90, weight: 130, stiff: Object.freeze([1200, 420, 160, 60]), soft: .7, inner: .04, drag: 6, air: 70, back: 6, flutter: 0, beat: 3.4, most: 1.6, ease: .03, at: Object.freeze([Object.freeze([0, -50]), Object.freeze([30, -56])]) }),
    // rest: the tail's curve standing still, run: at full gallop. Degrees added per joint,
    // + is up.
    tail: Object.freeze({ rest: Object.freeze([4, 2, 2, 2, 2, 2, 2, 2]), run: Object.freeze([20, 8, 6, 6, 6, 6, 6, 6]), stiffness: 190, damping: 12, weight: 5, air: 1.2, wag: .22, runSway: .06 }),
    // Loose hair along the tail. lay: how far it stands off the core at rest, in degrees.
    // lag: how much it stays behind when the tail turns.
    hair: Object.freeze({ lay: 45, stiffness: 46, damping: 7, weight: 26, air: 15, lag: .7, limit: Object.freeze([-.95, .8]) })
});

// How much of the ear hangs from each of its links, head to tip.
const EAR_LOAD = Object.freeze([1, .6, .3, .1]);

const RigMath = {
    clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)),
    lerp: (a, b, t) => a + (b - a) * t,
    smooth: t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); },
    frac: v => v - Math.floor(v),
    rot: (x, y, a) => { const c = Math.cos(a), s = Math.sin(a); return { x: x * c - y * s, y: x * s + y * c }; },
    hermite(a, b, ma, mb, t) {
        const h = b[0] - a[0], u = (t - a[0]) / h, u2 = u * u, u3 = u2 * u;
        return (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * h * ma + (-2 * u3 + 3 * u2) * b[1] + (u3 - u2) * h * mb;
    },
    // Smooth curve through [t, value] keys, with optional slopes at the two ends.
    curve(keys, t, slope0 = null, slope1 = null) {
        const n = keys.length;
        if (t <= keys[0][0]) return keys[0][1];
        if (t >= keys[n - 1][0]) return keys[n - 1][1];
        let i = 0; while (t > keys[i + 1][0]) i++;
        const tangent = k => {
            if (k === 0) return slope0 ?? (keys[1][1] - keys[0][1]) / (keys[1][0] - keys[0][0]);
            if (k === n - 1) return slope1 ?? (keys[n - 1][1] - keys[n - 2][1]) / (keys[n - 1][0] - keys[n - 2][0]);
            return (keys[k + 1][1] - keys[k - 1][1]) / (keys[k + 1][0] - keys[k - 1][0]);
        };
        return RigMath.hermite(keys[i], keys[i + 1], tangent(i), tangent(i + 1), t);
    },
    // The same for a repeating value: keys cover [0, 1) and wrap.
    cycle(keys, t) {
        const n = keys.length; t = RigMath.frac(t);
        const at = k => { const w = Math.floor(k / n), key = keys[k - w * n]; return [key[0] + w, key[1]]; };
        let i = n - 1; while (i >= 0 && keys[i][0] > t) i--;
        const tangent = k => { const a = at(k - 1), b = at(k + 1); return (b[1] - a[1]) / (b[0] - a[0]); };
        return RigMath.hermite(at(i), at(i + 1), tangent(i), tangent(i + 1), t);
    },
    // Two bones a, b from o toward t. bend +1 puts the joint on the clockwise side.
    // `fold` is the tightest angle allowed between them.
    twoBone(o, t, a, b, bend, fold = 0) {
        const dx = t.x - o.x, dy = t.y - o.y, d = Math.hypot(dx, dy) || 1e-6;
        const reach = RigMath.clamp(d, Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(fold)) + 1e-3, a + b - 1e-3);
        const angle = Math.atan2(dy, dx) + bend * Math.acos(RigMath.clamp((a * a + reach * reach - b * b) / (2 * a * reach), -1, 1));
        return { joint: { x: o.x + Math.cos(angle) * a, y: o.y + Math.sin(angle) * a }, end: { x: o.x + dx / d * reach, y: o.y + dy / d * reach } };
    }
};

// A value that follows its target exactly, except just after the target jumps (gallop
// to leap and back): the jump becomes an offset that dies away, so nothing pops.
class RigChannel {
    constructor(value = 0) { this.value = value; this.offset = 0; this.velocity = 0; }
    set(value) { this.value = value; this.offset = 0; this.velocity = 0; return value; }
    // `moved` is how far the target itself travelled in this step, so that a jump in the
    // target does not also stop the motion the value already had.
    follow(target, dt, omega, zeta = 1, changed = false, moved = 0) {
        if (changed) this.offset = this.value - (target - moved);
        this.velocity += (-omega * omega * this.offset - 2 * zeta * omega * this.velocity) * dt;
        this.offset += this.velocity * dt;
        return this.value = target + this.offset;
    }
}

class DogRig {
    constructor(material = {}, body = {}) {
        this.body = { trunk: 1, leg: 1, mass: 1, ...body };
        this.skeleton = DogRig.skeletonFor(this.body);
        this.material = {
            ear: { ...DOG_RIG_DEFAULT_MATERIAL.ear, ...(material.ear || {}) },
            tail: { ...DOG_RIG_DEFAULT_MATERIAL.tail, ...(material.tail || {}) },
            hair: { ...DOG_RIG_DEFAULT_MATERIAL.hair, ...(material.hair || {}) }
        };
        this.reset();
    }

    // The same skeleton in this dog's proportions. `shift` is how far each pair of legs
    // stands from where the average dog's do.
    static skeletonFor({ trunk, leg }) {
        const k = DOG_SKELETON, grow = k.span * (trunk - 1) / 2, long = bones => Object.fromEntries(Object.entries(bones).map(([name, v]) => [name, v * leg]));
        return { ...k, leg, span: k.span * trunk, shift: { hind: -grow, fore: grow },
            hip: { x: k.hip.x - grow, y: k.hip.y * leg }, withers: { x: k.withers.x + grow, y: k.withers.y * leg },
            hind: long(k.hind), fore: long(k.fore),
            stand: { hindFar: k.stand.hindFar - grow, hindNear: k.stand.hindNear - grow, foreNear: k.stand.foreNear + grow, foreFar: k.stand.foreFar + grow } };
    }

    // Ground covered by one stride. Longer dogs cover a little more, so at the same speed
    // their legs turn over a little slower. Slowing down shortens the stride.
    static stride(speed, { trunk = 1, leg = 1 } = {}) {
        return Math.min(476 + .24 * (speed - 823), 590, Math.max(90, speed / 1.55)) * (1 + .12 * (trunk * leg - 1));
    }

    // The start at a given running speed: how long it takes and how far the dog
    // travels from a standstill until it is galloping at that speed. The caller moves
    // the dog along x(t); the paws are planted on that same ground.
    static startProfile(speed) {
        const { crouch, drive } = DOG_START, duration = crouch + drive, distance = speed * drive / 2;
        return { duration, distance, x: t => { const u = RigMath.clamp((t - crouch) / drive, 0, 1); return distance * u * u + Math.max(0, t - duration) * speed; } };
    }

    reset(x = 0, ground = 0) {
        const k = this.skeleton;
        this.x = x; this.y = ground; this.rose = 0; this.time = 0; this.phase = 0; this.speed = 0; this.vy = 0;
        this.mode = 'idle'; this.modeTime = 0; this.changed = false; this.takeoffVy = 2194; this.startSpeed = 0; this.running = 0;
        this.reaction = ''; this.reactionTime = 0; this.thrown = false; this.push = 0; this.pushTime = .26;
        this.hipH = new RigChannel(-k.hip.y); this.withersH = new RigChannel(-k.withers.y);
        this.flex = new RigChannel(0); this.lean = new RigChannel(0); this.neckAngle = new RigChannel(34 * RIG_DEG);
        this.kick = new RigChannel(0); this.headAngle = new RigChannel(0); this.headY = null; this.headVy = 0;
        this.groundHip = new RigChannel(ground); this.groundWithers = new RigChannel(ground); this.lastGround = null;
        this.hip = this.withers = null; this.bodyAngle = 0; this.sag = { hip: 0, withers: 0 }; this.sagging = { hip: 0, withers: 0 };
        this.ears = [0, 1].map(() => ({ line: null })); this.feel = {}; this.wind = 0; this.carriage = 0;
        this.tail = this.material.tail.rest.slice(0, k.tail.segments).map(a => ({ x: a * RIG_DEG, v: 0 }));
        this.hair = this.tail.map(() => ({ x: 0, v: 0, line: null })); this.travel = 0;
        this.legs = DOG_GALLOP.legs.map(def => ({ ...def, planted: true, plant: { x: x + k.stand[def.id], y: ground },
            stepped: false, waiting: false, pushed: false, pull: 0, stays: false, skips: false, touch: 0, leave: 1, spot: 0, was: null, vx: 0, vh: 0, liftU: 0, swing: 0, x: new RigChannel(k.stand[def.id]), h: new RigChannel(0),
            ankle: new RigChannel(k.standAnkle[def.girdle] * RIG_DEG), blade: new RigChannel(k.standBlade * RIG_DEG), curl: new RigChannel(0) }));
        this.events = [];
        this.pose = null;
    }

    // Leave a standstill. `speed` is the running speed the start ends at.
    start(speed) { this.setMode('start'); this.startSpeed = speed; for (const leg of this.legs) leg.stepped = false; }

    setMode(mode) { if (this.mode === mode) return; this.mode = mode; this.modeTime = 0; this.changed = true; }

    react(kind) {
        this.reaction = kind; this.reactionTime = { bump: .3, impact: .16, launch: .15, finish: 1.2 }[kind] || .18;
        if (kind === 'bump') { this.kick.velocity -= 3.4; this.withersH.velocity -= 170; }
        else if (kind === 'impact') this.kick.velocity += 1.4;
    }

    // One fixed step. s = { x, y, vy, airborne, speed, ground(x), push, pushTime } in source
    // px: x is distance travelled, y the physics root, ground(x) the floor at world x.
    // `push` is how far a take-off has got (0 to 1) and `pushTime` how long it takes.
    // `solid(x)` says whether there is anything to stand on at x; without it there always is.
    step(dt, s) {
        const dx = this.travel = s.x - this.x, ground = s.ground || (() => 0), impact = this.vy, rose = (s.y || 0) - this.y, before = this.last = this.mode;
        this.time += dt; this.modeTime += dt; this.solid = s.solid || (() => true);
        this.x = s.x; this.y = s.y || 0; this.speed = s.speed || 0; this.vy = s.vy || 0;
        this.reactionTime = Math.max(0, this.reactionTime - dt);

        if (s.airborne && this.mode !== 'air') { this.thrown = s.vy < 0 && (before !== 'push' || this.push < this.pushTime - .04); this.setMode('air'); this.takeoffVy = Math.max(1400, Math.abs(this.vy)); }
        else if (!s.airborne && s.push > 0) {
            if (this.mode === 'air') this.land(impact);
            if (this.mode !== 'push') this.beginPush((s.pushTime || .26) - dt); // the last step on the ground is the end of the push
            this.push = Math.min(this.pushTime, s.push * (this.pushTime + dt)); this.phase = RigMath.frac(this.phase + dx / this.strideAt(this.speed));
        } else if (this.mode === 'push' && !s.airborne) { this.setMode('gallop'); this.phase = .38; }
        else if (!s.airborne && this.mode === 'air') this.land(impact);
        else if (this.mode === 'start') {
            if (this.modeTime >= DOG_START.crouch + DOG_START.drive - 1e-9) { this.setMode('gallop'); this.phase = DOG_GALLOP.legs[2].down; }
        } else if (this.mode === 'idle' && this.speed > 1) { this.setMode('gallop'); this.phase = .38; }
        else if (this.mode === 'gallop') {
            if (this.speed > 1) this.phase = RigMath.frac(this.phase + dx / this.strideAt(this.speed));
            else this.setMode('idle');
        }
        // In the air the body goes where the physics goes. As it lands it has its own way to
        // stop (land); the last bit of the fall must not be added to that.
        this.rose = this.mode === 'air' ? rose : 0;
        // Thrown by a ramp or a spring, with no push of its own: the paws go up first and the
        // body follows on bending legs.
        if (this.mode !== 'air') this.thrown = false;
        else if (this.thrown && this.changed) this.groundHip.velocity = this.groundWithers.velocity = -rose / dt;
        const goal = this.goals(this.strideAt(this.mode === 'start' ? this.startSpeed : this.speed));
        this.moveBody(dt, goal, ground);
        for (const leg of this.legs) {
            const x = leg.x.value, h = leg.h.value; this.moveLeg(dt, leg, goal, ground);
            leg.vx = (leg.x.value - x) / dt; leg.vh = (leg.h.value - h) / dt;
        }
        this.settle(); // again, for a paw that has just landed
        for (const part of ['hip', 'withers']) this.sagging[part] = (this.sag[part] - this.sagged[part]) / dt;
        this.publish(dt, goal, ground);
        this.changed = false;
        return this.pose;
    }

    strideAt(speed) { return DogRig.stride(speed, this.body); }

    // ---- What the whole body aims for right now --------------------------------
    // Heights are written for the average dog and grow with the legs.
    goals(stride) {
        const g = this.aims(stride), k = this.skeleton, long = h => h * k.leg;
        g.hip = long(g.hip); g.withers = g.pitch === undefined ? long(g.withers) : g.hip + long(16) * Math.cos(g.pitch * RIG_DEG) + Math.sin(g.pitch * RIG_DEG) * k.span;
        if (this.mode !== 'push') return g;
        // Fade out of the gallop, which has been running on underneath.
        const from = this.gallopAims(stride), t = RigMath.smooth(this.push / (this.pushTime - DOG_PUSH.fade));
        from.hip = long(from.hip); from.withers = long(from.withers);
        for (const part of ['hip', 'withers', 'flex', 'lean', 'neck', 'look']) g[part] = RigMath.lerp(from[part], g[part], t);
        return g;
    }
    gallopAims(stride) {
        const p = this.phase, ramp = RigMath.clamp(this.speed / 823, .15, 1.1);
        return { stride, hip: RigMath.cycle(DOG_GALLOP.hipHeight, p), withers: RigMath.cycle(DOG_GALLOP.withersHeight, p),
            flex: ramp * Math.cos(2 * Math.PI * (p - DOG_GALLOP.flexPeak)), lean: 0,
            neck: (54 + 4 * Math.cos(2 * Math.PI * (p - .7))) * RIG_DEG, look: 3 * RIG_DEG };
    }
    aims(stride) {
        const C = RigMath.curve;
        if (this.mode === 'push') {
            const t = this.push - this.pushTime, P = DOG_PUSH;
            const deep = h => 192 - (192 - h) * (h < 192 ? 1 + .3 * (this.body.mass - 1) : 1); // weight settles deeper
            // It leaves as fast as this dog's own leap (js/dog-body.js); the turn does part of that.
            const { leg, mass } = this.body, rise = P.leaveSpeed * Math.sqrt(leg * Math.pow(mass, -.55)) - P.leaveTurn * RIG_DEG * Math.cos(P.pitch.at(-1)[1] * RIG_DEG) * this.skeleton.span / 2;
            return { stride, t, hip: deep(C(P.hipHeight, t, 0, rise / leg)), pitch: C(P.pitch, t, 0, P.leaveTurn),
                flex: C(P.flex, t), lean: C(P.lean, t), neck: C(P.neck, t) * RIG_DEG, look: C(P.look, t) * RIG_DEG };
        }
        if (this.mode === 'gallop') return this.gallopAims(stride);
        if (this.mode === 'start') {
            const u = this.modeTime / (DOG_START.crouch + DOG_START.drive), D = DOG_START;
            return { stride, u, hip: C(D.hipHeight, u, 0), withers: C(D.withersHeight, u, 0), flex: C(D.flex, u, 0), lean: C(D.lean, u, 0, 0),
                neck: RigMath.lerp(34, 55, RigMath.smooth(u / .6)) * RIG_DEG, look: 0 };
        }
        if (this.mode === 'air') {
            const u = RigMath.clamp(this.vy / this.takeoffVy, -1, 1), A = DOG_AIR, pitch = C(A.pitch, u), k = this.skeleton;
            // Height of the middle of the body: it leaves as the push left it and arrives with
            // the forepaws just reaching the ground.
            const half = at => Math.sin(at * RIG_DEG) * k.span / 2 / k.leg, up = 191 + half(A.pitch[0][1]), down = A.landing - 8 - half(A.pitch.at(-1)[1]);
            const middle = C([[-1, up], [-.5, RigMath.lerp(up, A.middle, .6)], [0, A.middle], [.5, RigMath.lerp(A.middle, down, .4)], [1, down]], u);
            return { stride, u, hip: middle - 8 - half(pitch), pitch, flex: C(A.flex, u), lean: 0,
                neck: (50 + 8 * u) * RIG_DEG, look: -pitch * .2 * RIG_DEG };
        }
        const breath = Math.sin(this.time * 2.1);
        return { stride, hip: 192, withers: 208 + breath * 1.1, flex: 0, lean: 0, neck: (34 + breath * .5) * RIG_DEG,
            look: Math.sin(this.time * .7) * 2.4 * RIG_DEG };
    }

    moveBody(dt, goal, ground) {
        const k = this.skeleton, air = this.mode === 'air', omega = air ? 20 : this.mode === 'push' ? 24 : 17;
        this.flex.follow(goal.flex, dt, omega, 1, this.changed);
        this.lean.follow(goal.lean, dt, 17, 1, this.changed);
        if (this.changed && this.hip) { // go on from where the body really was, which the legs may have been holding down
            this.hipH.value = this.groundHip.value - this.hip.y; this.withersH.value = this.groundWithers.value - this.withers.y + this.kick.value * 50;
            this.sag.hip = this.sag.withers = this.sagging.hip = this.sagging.withers = 0;
        }
        this.kick.follow(0, dt, 13, .55);
        // The trunk turns as one piece: tilted, it reaches less far along the ground.
        const span = k.span * (1 - .11 * this.flex.value) * Math.cos(this.bodyAngle) - Math.abs(k.withers.y - k.hip.y) * Math.sin(-this.bodyAngle), centre = this.x + (k.hip.x + k.withers.x) / 2 + this.lean.value;
        const hx = centre - span / 2, wx = centre + span / 2;
        // The body rides on the ground under each girdle. A sudden step in the ground
        // (a ledge) fades in; in the air the physics root is the floor, followed exactly.
        const under = x => air ? this.y : (ground(x - 30) + 2 * ground(x) + ground(x + 30)) / 4;
        const gh = under(hx), gw = under(wx), last = this.lastGround;
        const jump = Boolean(last) && (this.changed || (!air && (Math.abs(gh - last.gh) > 7 || Math.abs(gw - last.gw) > 7)));
        const catching = air && this.thrown ? 25 : 15;
        this.groundHip.follow(gh, dt, catching, 1, jump, this.rose); this.groundWithers.follow(gw, dt, catching, 1, jump, this.rose);
        this.lastGround = { gh, gw };
        this.hipH.follow(goal.hip, dt, omega, .8, this.changed);
        this.withersH.follow(goal.withers, dt, omega, .8, this.changed);
        // What a stretched leg has pulled the body down by wears off once the paw lets go,
        // starting from the speed it was being pulled at.
        const w = 15; this.sagged = { ...this.sag };
        for (const part of ['hip', 'withers']) {
            this.sagging[part] -= (w * w * this.sag[part] + 2 * w * this.sagging[part]) * dt;
            this.sag[part] = Math.max(0, this.sag[part] + this.sagging[part] * dt);
        }
        this.hip = { x: hx, y: this.groundHip.value - this.hipH.value + this.sag.hip };
        this.withers = { x: wx, y: this.groundWithers.value - this.withersH.value + this.kick.value * 50 + this.sag.withers };
        this.settle();
    }

    // A planted paw holds its girdle within reach: the body sinks, the paw never slides.
    settle() {
        const k = this.skeleton;
        for (const leg of this.legs) {
            if (!leg.planted || this.mode === 'air' || this.lifting(leg)) continue;
            const hind = leg.girdle === 'hind', a = hind ? this.hip : this.withers, chain = DogRig.chain(k, leg);
            const R = chain.reach * .985, ddx = leg.plant.x - chain.foot.x - (a.x + chain.top.x);
            const low = Math.abs(ddx) < R ? leg.plant.y - k.pawHeight - chain.foot.y - Math.sqrt(R * R - ddx * ddx) - chain.top.y : a.y;
            leg.pull = Math.max(0, low - a.y) + (hind ? this.sag.hip : this.sag.withers);
            // Uphill the hind paws are lower than the dog, and the legs run out before the push
            // does. Then they let go: they would only hold the body back.
            if (low - a.y + this.sag.hip > 5 && hind && this.mode === 'push' && leg.pushed && this.pushTime - this.push < DOG_PUSH.early) { leg.planted = false; leg.spent = 1; continue; }
            if (low > a.y) { this.sag[hind ? 'hip' : 'withers'] += low - a.y; a.y = low; }
        }
        this.bodyAngle = Math.atan2(this.withers.y - this.hip.y, this.withers.x - this.hip.x) - Math.atan2(k.withers.y - k.hip.y, k.withers.x - k.hip.x);
    }

    // A paw that lifts in this very step no longer holds anything.
    lifting(leg) {
        if (this.mode === 'gallop') return RigMath.frac(this.phase - leg.down + 1e-9) >= DOG_GALLOP.duty;
        return this.mode === 'push' && (!(leg.stays || leg.pushed) || (leg.girdle === 'fore' && this.push >= leg.leave));
    }

    // ---- One leg: where its paw is, and whether it carries weight -----------------
    // The paw's path through the air, q from lift (0) to touch-down (1). At both ends it
    // moves back at the speed of the ground, so contact starts and ends without a skid.
    swingAt(leg, q, stride) {
        const G = DOG_GALLOP, g = G[leg.girdle], k = this.skeleton, by = k.shift[leg.girdle], C = RigMath.curve, half = G.duty * stride / 2, slope = -(1 - G.duty) * stride;
        const short = Math.min(1, stride / 440), mid = G.centre[leg.girdle], reach = g.swingX.map(([at, x]) => [at, mid + (x - mid) * short]);
        return { x: by + C([[0, mid - half], ...reach, [1, mid + half]], q, slope, slope),
            h: k.leg * (.35 + .65 * short) * C([[0, 0], ...g.swingHeight, [1, 0]], q, 150, -110), ankle: C(g.swingAnkle, q) * RIG_DEG,
            blade: g.swingBlade ? C(g.swingBlade, q) * RIG_DEG : 0, curl: RigMath.smooth(q / .16) * RigMath.smooth((1 - q) / .22) };
    }
    stanceAt(leg, q) {
        const g = DOG_GALLOP[leg.girdle];
        return { ankle: RigMath.curve(g.stanceAnkle, q) * RIG_DEG, blade: g.stanceBlade ? RigMath.curve(g.stanceBlade, q) * RIG_DEG : 0 };
    }
    // Paw off the ground, following t.
    swing(dt, leg, t, changed, omega = 22) {
        leg.planted = false;
        leg.x.follow(t.x, dt, omega, 1, changed); leg.h.follow(t.h, dt, omega, 1, changed);
        if (leg.h.value < 0 && this.mode !== 'air') { leg.h.value = 0; leg.h.offset = -t.h; leg.h.velocity = Math.max(0, leg.h.velocity); }
        leg.ankle.follow(t.ankle, dt, omega, 1, changed); leg.blade.follow(t.blade, dt, omega, 1, changed);
        leg.curl.follow(t.curl || 0, dt, omega, 1, changed);
    }
    // Paw planted: its world position does not move.
    hold(dt, leg, t, changed) {
        leg.x.set(leg.plant.x - this.x); leg.h.set(0); leg.swing = 0;
        leg.ankle.follow(t.ankle, dt, 24, 1, changed); leg.blade.follow(t.blade, dt, 24, 1, changed); leg.curl.follow(0, dt, 45, 1, changed);
    }
    plant(leg, ground) {
        // It lands where the leg really reaches, which after a hard landing can be a
        // little short of the spot it was swinging for.
        const k = this.skeleton, a = leg.girdle === 'hind' ? this.hip : this.withers, c = DogRig.chain(k, leg);
        const root = a.x + c.top.x + c.foot.x, rise = ground(this.x + leg.x.value) - k.pawHeight - c.foot.y - a.y - c.top.y;
        const span = Math.sqrt(Math.max(0, (c.reach * .985) ** 2 - rise * rise));
        const x = RigMath.clamp(this.x + leg.x.value, root - span, root + span); leg.x.set(x - this.x);
        leg.planted = true; leg.plant = { x, y: ground(x) }; leg.h.set(0);
        this.events.push({ type: 'footfall', x, y: leg.plant.y, girdle: leg.girdle, side: leg.side });
    }

    moveLeg(dt, leg, goal, ground) {
        // On the ground a lifted paw's height is measured from the ground under it, in the air
        // from the dog's own floor. On a slope those differ.
        if (this.changed && !leg.planted && (this.mode === 'air') !== (this.last === 'air')) leg.h.value += (ground(this.x) - ground(this.x + leg.x.value)) * (this.mode === 'air' ? 1 : -1);
        if (this.mode === 'gallop') return this.gallopLeg(dt, leg, goal, ground);
        if (this.mode === 'start') return this.startLeg(dt, leg, goal, ground);
        if (this.mode === 'push') return this.pushLeg(dt, leg, goal, ground);
        if (this.mode === 'air') return this.airLeg(dt, leg, goal);
        // Standing: any paw that is not on its spot steps there.
        const spot = this.skeleton.stand[leg.id], rest = { ankle: this.skeleton.standAnkle[leg.girdle] * RIG_DEG, blade: this.skeleton.standBlade * RIG_DEG };
        if (leg.planted && Math.abs(leg.plant.x - this.x - spot) < 40) return this.hold(dt, leg, rest, this.changed);
        this.swing(dt, leg, { x: spot, h: Math.min(16, Math.abs(leg.x.offset) * .4), ...rest }, leg.planted || this.changed, 14);
        if (Math.abs(leg.x.offset) < 2) this.plant(leg, ground);
    }

    gallopLeg(dt, leg, goal, ground) {
        const G = DOG_GALLOP, half = G.duty * goal.stride / 2, down = G.centre[leg.girdle] + this.skeleton.shift[leg.girdle] + half, lift = down - 2 * half;
        const p = RigMath.frac(this.phase - leg.down + 1e-9);
        // Past the edge of a ledge there is nothing to land on: the leg reaches out into the
        // drop, as it will be held in the air, instead of treading on nothing.
        const over = !leg.planted && (p >= G.duty ? p > (1 + G.duty) / 2 && !this.solid(this.x + down + (1 - p) * goal.stride) : !leg.waiting && !this.solid(this.x + leg.x.value));
        if (over) { const starts = !leg.over; leg.over = true; return this.swing(dt, leg, this.airAt(leg, 0, ground(this.x)), starts || this.changed, 20); }
        if (leg.over) { leg.over = false; leg.waiting = p < G.duty; }
        if (p >= G.duty) {
            leg.swing = (p - G.duty) / (1 - G.duty); leg.waiting = false;
            return this.swing(dt, leg, this.swingAt(leg, leg.swing, goal.stride), leg.planted || this.changed);
        }
        const q = p / G.duty, pose = this.stanceAt(leg, q), along = RigMath.lerp(down, lift, q);
        if (leg.planted) {
            const at = leg.plant.x - this.x;
            // Uphill the paw falls away behind and the leg is spent sooner: it lets go rather
            // than drag the body down, and skims the ground until its swing begins.
            if (leg.pull > 7 && q > .4) { leg.waiting = true; return this.swing(dt, leg, { x: along, h: 3, ...pose }, true, 34); }
            if (at > lift - 46 && at < down + 60) return this.hold(dt, leg, pose, this.changed);
            leg.waiting = true; // overstretched (a speed change or a ledge): lift early, wait a stride
            return this.swing(dt, leg, { x: along, h: 26, ...pose }, true, 34);
        }
        // The swing has normally just brought the paw to the ground here. Right after a
        // landing it may still be on its way down.
        if (!leg.waiting && leg.h.value < 8 && q < .8) { this.plant(leg, ground); return this.hold(dt, leg, pose, true); }
        this.swing(dt, leg, { x: along, h: leg.waiting ? leg.pull > 7 ? 3 : 26 : 0, ...pose }, this.changed, 34);
    }

    startLeg(dt, leg, goal, ground) {
        const D = DOG_START, G = DOG_GALLOP, u = goal.u, far = leg.side === 'far', spot = this.skeleton.stand[leg.id], by = this.skeleton.shift.hind;
        const crouched = { ankle: (leg.girdle === 'hind' ? RigMath.lerp(129, 106, RigMath.smooth(u / .3)) : 10) * RIG_DEG, blade: 32 * RIG_DEG };
        // How far through its swing this leg is when the gallop takes over.
        const join = leg.id === 'foreNear' ? 1 : (RigMath.frac(G.legs[2].down - leg.down) - G.duty) / (1 - G.duty);
        if (leg.girdle === 'fore') {
            const liftU = far ? D.foreLift.far : D.foreLift.near, from = far ? D.foreSwingFrom.far : D.foreSwingFrom.near;
            if (u < liftU) return this.hold(dt, leg, crouched, this.changed);
            leg.swing = RigMath.lerp(from, join, RigMath.clamp((u - liftU) / (1 - liftU), 0, 1));
            return this.swing(dt, leg, this.swingAt(leg, leg.swing, goal.stride), leg.planted, 13);
        }
        const step = D.hindStep;
        if (!far && !leg.stepped) {
            if (u < step.from) return this.hold(dt, leg, crouched, this.changed);
            const q = RigMath.smooth((u - step.from) / (step.to - step.from));
            this.swing(dt, leg, { x: RigMath.lerp(spot, step.x + by, q), h: step.height * Math.sin(Math.PI * q), ...crouched }, leg.planted, 30);
            if (u >= step.to) { leg.stepped = true; this.plant(leg, ground); }
            return;
        }
        const back = leg.plant.x - this.x, limit = by + (far ? D.hindLift.far : D.hindLift.near), from = far ? spot : step.x + by;
        if (leg.planted && back > limit) {
            const q = RigMath.clamp((from - back) / (from - limit), 0, 1);
            return this.hold(dt, leg, { ankle: RigMath.lerp(106, 158, RigMath.smooth(q)) * RIG_DEG, blade: 0 }, this.changed);
        }
        const lifted = leg.planted; if (lifted) leg.liftU = u;
        leg.swing = join * RigMath.clamp((u - leg.liftU) / Math.max(.02, 1 - leg.liftU), 0, 1);
        this.swing(dt, leg, this.swingAt(leg, leg.swing, goal.stride), lifted);
    }

    // The press has come. The dog does not drop its stride: settle, for every paw, how it
    // goes on from here to the plant.
    beginPush(time) {
        const flowing = this.mode === 'gallop' && !this.changed;
        this.setMode('push'); this.pushTime = time; this.changed = !flowing; // out of a gallop nothing jumps
        const G = DOG_GALLOP, H = DOG_PUSH.hind, F = DOG_PUSH.fore, v = Math.max(1, this.speed), stride = this.strideAt(this.speed);
        for (const leg of this.legs) {
            const x = leg.x.value, near = leg.side === 'near'; leg.pushed = leg.over = false; leg.spent = 0; leg.was = { x, h: leg.h.value, vx: leg.vx, vh: leg.vh, ankle: leg.ankle.value, blade: leg.blade.value, curl: leg.curl.value };
            if (leg.girdle === 'hind') {
                const end = this.girdleAt('hind', 0), longest = Math.min(H.contact[1], (this.girdleAt('hind', -H.contact[0]) + H.ahead - end - H.behind) / v);
                leg.stays = leg.planted && x - v * time > end + H.behind; leg.leave = time;
                const place = contact => Math.min(end + H.leave[leg.side] + v * contact, this.girdleAt('hind', -contact) + H.ahead);
                const contact = RigMath.clamp(time - Math.abs(place(longest) - x) / H.swing, Math.min(H.contact[0], longest), longest) - (near ? H.apart : 0);
                leg.touch = time - contact; leg.spot = place(contact);
                // At the very edge of a ledge it pushes off from a little further back.
                for (let i = 0; i < 12 && !leg.stays && !this.solid(this.x + v * leg.touch + leg.spot); i++) leg.spot -= 8;
            } else {
                const p = RigMath.frac(this.phase - leg.down + 1e-9), due = p < G.duty ? .03 : (1 - p) * stride / v; // seconds until it would land by itself
                const last = time - H.contact[0] - F.before, spent = at => this.girdleAt('fore', at - time) + F.behind;
                leg.stays = leg.planted; leg.touch = Math.max(.03, Math.min(last, due * F.hurry));
                leg.skips = !leg.planted && due * F.most > last;
                leg.spot = this.girdleAt('fore', leg.touch - time) + F.reach;
                if (!leg.stays && !this.solid(this.x + v * leg.touch + leg.spot)) leg.skips = true;
                leg.leave = leg.stays ? Math.min(time - F.leave, (x - spent(0)) / v) : Math.min(time - F.leave, leg.touch + (F.reach - F.behind) / v);
            }
            if (leg.stays) leg.touch = 0;
        }
    }
    // Where the hips or the withers will be `t` seconds before take-off (negative), from the root.
    girdleAt(girdle, t) {
        const k = this.skeleton, C = RigMath.curve, P = DOG_PUSH, half = k.span * (1 - .11 * C(P.flex, t)) * Math.cos(C(P.pitch, t) * RIG_DEG) / 2;
        return (k.hip.x + k.withers.x) / 2 + C(P.lean, t) + (girdle === 'hind' ? -half : half);
    }
    pushLeg(dt, leg, goal, ground) {
        const now = this.push, fore = leg.girdle === 'fore', P = DOG_PUSH[leg.girdle];
        // How far through its work a paw is: by time, or for one that was already down by how far
        // it has come under the body.
        const spent = fore ? (P.reach - (leg.x.value - this.girdleAt('fore', now - this.pushTime))) / (P.reach - P.behind) : 0;
        const at = RigMath.clamp(fore && leg.stays ? spent : (now - leg.touch) / Math.max(.01, leg.leave - leg.touch), 0, 1);
        const load = { ankle: RigMath.curve(P.ankle, at) * RIG_DEG, blade: fore ? RigMath.curve(P.blade, at) * RIG_DEG : 0 };
        if (leg.stays) leg.pushed = true;
        if (leg.spent) return this.swing(dt, leg, this.airAt(leg, -1, ground(this.x + leg.x.value)), leg.spent++ === 1, 20);
        if (leg.pushed && (!fore || (leg.planted && now < leg.leave))) return this.hold(dt, leg, load, this.changed || leg.stays && now <= dt);
        // A foreleg that has done its part, or is not needed, folds up on the way to the leap.
        if (fore && (leg.pushed || leg.skips)) return this.swing(dt, leg, this.airAt(leg, -1, ground(this.x)), leg.planted || now <= dt + 1e-9, leg.pushed ? 20 : 13);
        // The paw swings in to its spot, matching the ground's speed as it lands. The further
        // it has to come, the higher it is carried and the more its leg folds.
        const q = RigMath.clamp(now / leg.touch, 0, 1), T = leg.touch, was = leg.was, far = RigMath.clamp(Math.abs(leg.spot - was.x) / 220, 0, 1), arc = Math.sin(Math.PI * q);
        leg.planted = false; leg.swing = q;
        leg.x.set(RigMath.hermite([0, was.x], [1, leg.spot], RigMath.clamp(was.vx, -2400, 2400) * T, -this.speed * T * .5, q));
        leg.h.set(Math.max(0, RigMath.hermite([0, was.h], [1, 0], RigMath.clamp(was.vh, -900, 900) * T, -30, q) + (8 + 26 * far) * arc));
        leg.ankle.set(RigMath.lerp(was.ankle, load.ankle, RigMath.smooth(q)) - (fore ? 24 : 30) * far * arc * RIG_DEG); leg.blade.set(RigMath.lerp(was.blade, load.blade, RigMath.smooth(q)));
        leg.curl.set(RigMath.lerp(was.curl, 0, RigMath.smooth(q)) + (1 - was.curl) * far * arc * .8);
        if (q >= 1) { leg.pushed = true; this.plant(leg, ground); }
    }

    // Where a paw belongs in the air at `u` through the leap, over a floor at `floor`.
    airAt(leg, u, floor) {
        const air = DOG_AIR[leg.girdle], far = leg.side === 'far' ? 1 : 0, long = this.skeleton.leg, C = RigMath.curve;
        const a = leg.girdle === 'hind' ? this.hip : this.withers;
        return { x: a.x + C(air.x, u) * long + far * (leg.girdle === 'fore' ? -24 : 22) - this.x, h: floor - (a.y + C(air.y, u) * long - far * 7) - this.skeleton.pawHeight, ankle: C(air.ankle, u) * RIG_DEG,
            blade: air.blade ? C(air.blade, u) * RIG_DEG : 0, curl: 1 - RigMath.smooth((u - .5) / .5) };
    }
    airLeg(dt, leg, goal) {
        // The hind paws stay down until the legs behind them are straight.
        if (leg.planted && leg.pushed && this.modeTime < DOG_PUSH.trail) {
            const c = DogRig.chain(this.skeleton, leg), dx = leg.plant.x - this.hip.x, dy = leg.plant.y - this.skeleton.pawHeight - this.hip.y;
            if (Math.hypot(dx, dy) < c.reach * .985) return this.hold(dt, leg, { ankle: 164 * RIG_DEG, blade: 0 }, this.changed);
        }
        const lifted = leg.planted; if (lifted) { leg.pushed = false; leg.h.value = this.y - leg.plant.y < 0 ? this.y - leg.plant.y : 0; }
        this.swing(dt, leg, this.airAt(leg, goal.u, this.y), lifted || this.changed, 20);
    }

    land(impact) {
        this.setMode('gallop'); this.phase = DOG_GALLOP.legs[2].down; // forepaws first, hinds follow under the body
        const sink = RigMath.clamp((Math.max(0, impact) - 500) / 2600, 0, 1);
        this.events.push({ type: 'land', severity: sink });
        const weight = this.body.mass; // a heavier dog gives more at the knees
        // The body is still falling as the forepaws touch: the legs take that up as they fold.
        this.withersH.velocity = -(60 + 1900 * sink) * weight; this.hipH.velocity = -(60 + 1900 * sink) * weight;
    }

    // ---- Head, ears, tail, then solve every joint ----------------------------------
    publish(dt, goal, ground) {
        const k = this.skeleton, m = this.material, moving = this.mode !== 'idle';
        const base = DogRig.local(this.withers, k.neckBase, this.bodyAngle);
        const neck = this.neckAngle.follow(goal.neck, dt, 14, 1, this.changed) + this.bodyAngle * .4;
        const rest = { x: base.x + Math.sin(neck) * k.neck, y: base.y - Math.cos(neck) * k.neck };
        // The head is steadied: it takes up only part of the body's bounce.
        this.headY ??= rest.y; const w = this.mode === 'air' || this.mode === 'push' ? 26 : 15;
        this.headVy += (w * w * (rest.y - this.headY) - 2 * w * this.headVy) * dt; this.headY += this.headVy * dt;
        // Never more than 12 away, and it eases into that limit rather than hitting it.
        const head = { x: rest.x, y: rest.y + 12 * Math.tanh((this.headY - rest.y) / 12), angle: this.headAngle.follow(goal.look, dt, 12, 1, this.changed) + this.bodyAngle * .25 + this.kick.value * .5 };
        this.guide?.(head); // someone else leads the head for a moment (the licks in js/homecoming.js)
        this.wind += (RigMath.clamp(this.travel / dt / 823, 0, 2) - this.wind) * Math.min(1, dt * 14);
        // The ears are moved only by the head they grow on and the air, so a landing, a stop or
        // a nod all reach them the same way. The far one is a touch slacker: they never move as one.
        const E = m.ear, aim = E.hang * RIG_DEG + head.angle;
        for (const [i, ear] of this.ears.entries()) DogRig.swingEar(ear, E, i ? .88 : 1, DogRig.local(head, { x: E.at[i][0], y: E.at[i][1] }, head.angle), aim - E.back * this.wind * RIG_DEG, this.wind, dt);
        const tailBase = DogRig.local(this.hip, k.tailBase, this.bodyAngle), atHip = this.felt('hip', this.hip, dt);
        const cheer = this.reaction === 'finish' && this.reactionTime > 0, tm = m.tail;
        const glad = cheer && this.glad, rate = cheer ? 11 : moving ? 6.5 : 4.2, amp = glad ? glad.amp : cheer ? 2.2 : moving ? tm.runSway : tm.wag;
        this.running = RigMath.clamp(this.running + (moving ? dt : -dt) * 3, 0, 1);
        // A running dog carries its tail up, more the faster it goes, and lets it down again
        // more slowly than it raised it. The base evens out half of the body's pitch.
        const lift = this.mode === 'air' ? 1.1 : glad ? glad.lift : Math.min(1.1, this.wind);
        this.carriage += (lift - this.carriage) * Math.min(1, dt * (lift > this.carriage ? 5 : 2.6));
        const tail = [tailBase], soft = { ...atHip, weight: atHip.weight - 1 }; let angle = this.bodyAngle * .5 + Math.PI;
        for (const [i, seg] of this.tail.entries()) {
            const want = RigMath.lerp(tm.rest[i] ?? 0, tm.run[i] ?? 0, this.carriage) * RIG_DEG + Math.sin(this.time * rate - i * .55) * amp * (i + 1) / this.tail.length;
            seg.v += (-tm.stiffness * (seg.x - want) - tm.damping * seg.v + DogRig.sway(tm, angle, soft)) * dt;
            seg.x = RigMath.clamp(seg.x + seg.v * dt, -.6, .6 + Math.max(0, want)); angle += seg.x;
            // Its hair is softer still: it hangs, streams, and follows the core late.
            const h = this.hair[i], hm = m.hair, at = angle - hm.lay * RIG_DEG + h.x; h.x -= h.line === null ? 0 : (angle - h.line) * hm.lag; h.line = angle;
            h.v += (-hm.stiffness * h.x - hm.damping * h.v + DogRig.sway(hm, at, atHip)) * dt; h.x = RigMath.clamp(h.x + h.v * dt, hm.limit[0], hm.limit[1]);
            tail.push({ x: tail[i].x + Math.cos(angle) * k.tail.length, y: tail[i].y + Math.sin(angle) * k.tail.length });
        }
        const legs = this.legs.map(leg => this.solveLeg(leg, ground));
        const flex = this.flex.value, mx = (this.hip.x + this.withers.x) / 2, my = (this.hip.y + this.withers.y) / 2;
        const len = Math.hypot(this.withers.x - this.hip.x, this.withers.y - this.hip.y) || 1, arch = 13 * flex;
        const spineMid = { x: mx + (this.withers.y - this.hip.y) / len * arch, y: my - (this.withers.x - this.hip.x) / len * arch };
        this.pose = { rootX: this.x, rootY: this.y, mode: this.mode, phase: this.phase, speed: this.speed, hip: this.hip, withers: this.withers,
            bodyAngle: this.bodyAngle, flex, spineMid, neckBase: base, neckAngle: Math.atan2(head.x - base.x, base.y - head.y), head,
            ears: this.ears.map(ear => ear.line.map(a => a - aim)), tail, tailHair: this.hair.map(h => h.x), legs, time: this.time, wind: this.wind, blink: RigMath.frac(this.time / 3.7) < .035 ? 1 : 0, running: this.running };
    }

    // A leg as a two-bone problem. Hind: thigh, then shin and foot as one bent piece set
    // by the hock angle. Fore: upper arm and forearm, hung from the shoulder blade and
    // reaching for the wrist.
    static chain(k, leg) {
        const L = k[leg.girdle], a = leg.ankle.value;
        if (leg.girdle === 'hind') {
            const shank = Math.sqrt(L.tibia * L.tibia + L.foot * L.foot - 2 * L.tibia * L.foot * Math.cos(a));
            return { upper: L.femur, lower: shank, reach: L.femur + shank, top: { x: 0, y: 0 }, foot: { x: 0, y: 0 },
                bend: Math.acos(RigMath.clamp((L.tibia * L.tibia + shank * shank - L.foot * L.foot) / (2 * L.tibia * shank), -1, 1)) };
        }
        const b = leg.blade.value;
        return { upper: L.humerus, lower: L.radius, reach: L.humerus + L.radius, top: { x: Math.sin(b) * L.scapula, y: Math.cos(b) * L.scapula },
            foot: { x: Math.sin(a) * L.foot, y: Math.cos(a) * L.foot }, bend: 0 };
    }

    solveLeg(leg, ground) {
        const k = this.skeleton, hind = leg.girdle === 'hind', a = hind ? this.hip : this.withers, c = DogRig.chain(k, leg);
        const wx = leg.planted ? leg.plant.x : this.x + leg.x.value;
        const floor = leg.planted ? leg.plant.y : this.mode === 'air' ? this.y : ground(wx);
        const aim = { x: wx - c.foot.x, y: floor - leg.h.value - k.pawHeight - c.foot.y }, top = { x: a.x + c.top.x, y: a.y + c.top.y };
        // A swinging leg folds no tighter than its joints allow; the paw follows from that.
        const free = !leg.planted, fold = !free ? 0 : hind ? DOG_JOINTS.stifle * RIG_DEG + c.bend : DOG_JOINTS.elbow * RIG_DEG;
        const ik = RigMath.twoBone(top, aim, c.upper, c.lower, hind ? -1 : 1, fold), end = ik.end, knee = ik.joint;
        // Beyond reach the paw comes with the leg. Tests hold this at zero for planted paws.
        const slip = Math.hypot(end.x - aim.x, end.y - aim.y), foot = { ...c.foot };
        if (free && !hind) {
            const forearm = Math.atan2(end.x - knee.x, end.y - knee.y), low = forearm - Math.PI + DOG_JOINTS.wrist * RIG_DEG, now = Math.atan2(foot.x, foot.y);
            if (now < low) { foot.x = Math.sin(low) * k.fore.foot; foot.y = Math.cos(low) * k.fore.foot; }
        }
        const paw = { x: end.x + foot.x, y: end.y + foot.y };
        let ankle = end;
        if (hind) { const d = Math.atan2(end.y - knee.y, end.x - knee.x) + c.bend; ankle = { x: knee.x + Math.cos(d) * k.hind.tibia, y: knee.y + Math.sin(d) * k.hind.tibia }; }
        // Toes lie flat under load. In the air they hang loosely in line with the foot.
        const t = (Math.atan2(k.toe.x, k.toe.y) - Math.PI + DOG_JOINTS.toes * RIG_DEG - Math.atan2(paw.x - ankle.x, paw.y - ankle.y)) * leg.curl.value;
        const tip = RigMath.rot(k.toe.x, k.toe.y, t), toe = { x: paw.x + tip.x, y: paw.y + tip.y };
        return { id: leg.id, girdle: leg.girdle, side: leg.side, planted: leg.planted, height: leg.planted ? 0 : Math.max(0, leg.h.value), swing: leg.swing,
            joints: hind ? [a, knee, ankle, paw, toe] : [a, top, knee, ankle, paw, toe], toeAngle: t, slip, plant: leg.planted ? { ...leg.plant } : null };
    }

    // What a loose part hung at point p feels: its weight (1 standing still, 0 in free
    // fall), the surge of the stride that throws it back and forth (both in units of
    // gravity), and the wind of its own movement, in units of the slowest running speed.
    felt(name, p, dt) {
        const G = 3771, x = p.x - this.x, f = this.feel[name] ??= { x, y: p.y, vx: 0, v: 0 }, vx = f.vx, v = f.v, ease = Math.min(1, dt / .022);
        f.vx += ((x - f.x) / dt - f.vx) * ease; f.v += ((p.y - f.y) / dt - f.v) * ease; f.x = x; f.y = p.y;
        return { weight: RigMath.clamp(1 - (f.v - v) / dt / G, -2, 4), surge: RigMath.clamp((vx - f.vx) / dt / G, -2, 2),
            x: -this.wind, y: RigMath.clamp(-f.v / 823, -1.7, 1.7) };
    }
    // One step of an ear: four links in a row, the first held by the head. Each carries the
    // ones after it, so a movement of the head reaches the root first and the tip last, and
    // the tip, with nothing hanging from it, stays the straightest part. `at` is where the
    // ear grows, `aim` the way it points at rest. The equations of the four joints are
    // solved together with their stiffness and damping, which keeps any ear stable.
    static swingEar(ear, m, slack, at, aim, wind, dt) {
        const load = EAR_LOAD, n = load.length;
        if (!ear.line) Object.assign(ear, { line: load.map(() => aim), turn: load.map(() => 0), wave: slack * 9, x: at.x, y: at.y, vx: null, vy: 0, aim });
        const vx = (at.x - ear.x) / dt, vy = (at.y - ear.y) / dt, nod = (aim - ear.aim) / dt;
        ear.x = at.x; ear.y = at.y; ear.aim = aim;
        if (ear.vx === null) { ear.vx = vx; ear.vy = vy; }
        // What the ear feels: the head speeding up (gently limited) and the wind of its movement.
        const ease = Math.min(1, dt / m.ease), dvx = (vx - ear.vx) * ease, dvy = (vy - ear.vy) * ease, limit = g => g / Math.sqrt(1 + (g / m.most) ** 2);
        ear.vx += dvx; ear.vy += dvy;
        const weight = m.weight * slack, up = -ear.vy / 823, speed = Math.hypot(wind, up), air = m.air * speed / (1 + speed), drag = m.drag * (1 + speed / 2);
        const fx = -weight * limit(dvx / dt / 3771) - air * wind, fy = weight * (1 - limit(dvy / dt / 3771)) + air * up, still = weight * Math.cos(m.hang * RIG_DEG);
        // Air slides past in ripples, the way it does along a flag: each link feels them a little
        // later than the one before, and only as strongly as the air is moving.
        ear.wave += dt * 2 * Math.PI * m.beat * (.35 + .65 * Math.min(1.6, speed)); const ripple = m.flutter * Math.min(1.8, speed * speed);
        const { line, turn } = ear, pull = [], hold = [], A = [], b = [];
        for (let i = 0; i < n; i++) {
            const bend = line[i] - (i ? line[i - 1] : aim), firm = (bend / m.soft) ** 2, stiff = m.stiff[i] * slack;
            pull[i] = stiff * bend * (1 + firm); hold[i] = dt * dt * stiff * (1 + 3 * firm) + dt * m.inner * stiff;
        }
        for (let i = 0; i < n; i++) {
            A[i] = []; b[i] = dt * (load[i] * (Math.cos(line[i]) * fy - Math.sin(line[i]) * fx - still + ripple * Math.sin(ear.wave - i * 1.25)) - pull[i] + (pull[i + 1] || 0));
            for (let j = 0; j < n; j++) {
                const share = load[Math.max(i, j)], q = line[i] - line[j];
                A[i][j] = share * Math.cos(q) * (1 + dt * drag); b[i] += share * turn[j] * (Math.cos(q) - dt * turn[j] * Math.sin(q));
            }
            A[i][i] += hold[i] + (hold[i + 1] || 0);
            if (i) A[i][i - 1] -= hold[i]; else b[0] += hold[0] * nod;
            if (i + 1 < n) A[i][i + 1] -= hold[i + 1];
        }
        for (let p = 0; p < n; p++) for (let i = p + 1; i < n; i++) { const f = A[i][p] / A[p][p]; for (let j = p; j < n; j++) A[i][j] -= f * A[p][j]; b[i] -= f * b[p]; }
        for (let i = n - 1; i >= 0; i--) { for (let j = i + 1; j < n; j++) b[i] -= A[i][j] * turn[j]; turn[i] = b[i] / A[i][i]; }
        for (let i = 0; i < n; i++) line[i] += turn[i] * dt;
    }
    // The turn that weight and wind give a part pointing along `angle`.
    static sway(part, angle, felt) {
        const x = Math.cos(angle), y = Math.sin(angle);
        return part.weight * (x * felt.weight - y * felt.surge) + part.air * (x * felt.y - y * felt.x) * Math.hypot(felt.x, felt.y);
    }

    static local(origin, offset, angle) { const r = RigMath.rot(offset.x, offset.y, angle); return { x: origin.x + r.x, y: origin.y + r.y }; }
    drainEvents() { const e = this.events; this.events = []; return e; }
}

if (typeof module !== 'undefined') module.exports = { DogRig, DOG_SKELETON, DOG_JOINTS, DOG_GALLOP, DOG_START, DOG_PUSH, DOG_AIR, DOG_RIG_DEFAULT_MATERIAL, RigMath };
