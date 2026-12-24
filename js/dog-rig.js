// One shared dog: a skeleton and the motion that drives it. Every dog in the game
// (Buddy, Neet, and later a dog made from a player's photo) runs on this same
// frame. Only the shell (js/dog-shell.js) changes: coat, build, ears, tail,
// face. The rig is presentation only. It reads the physics body and never
// writes to it, so collision, timing and records are untouched.
//
// Units are source pixels of the 512 px character frame, y down. World x is
// distance travelled, so a paw that is planted keeps the same world x until it
// lifts: planted paws cannot slide.
//
// The gait is a rotary gallop, the gait dogs use at speed. Footfalls go round
// the body: far hind, near hind, near fore, far fore, then a gathered
// suspension with all four paws off the ground. Each paw is placed by inverse
// kinematics, and the body height and spine flex follow the paws.

const RIG_DEG = Math.PI / 180;

const DOG_SKELETON = Object.freeze({
    schemaVersion: 1,
    // Joint positions at rest, relative to the paw root on level ground.
    hip: Object.freeze({ x: -84, y: -166 }),
    shoulder: Object.freeze({ x: 72, y: -152 }),
    // Hind leg: femur, tibia, metatarsus. The metatarsus runs nearly parallel to
    // the femur (the pantograph of a dog's hind leg), offset by `metaBend`.
    hind: Object.freeze({ upper: 70, middle: 76, lower: 52, lowerBend: 26 * RIG_DEG, neutral: -6, lift: 50, bend: -1 }),
    // Foreleg: humerus, radius/ulna, pastern. The elbow points back; the pastern
    // folds back hard during the swing.
    fore: Object.freeze({ upper: 60, middle: 84, lower: 26, lowerBend: -14 * RIG_DEG, swingFold: 128 * RIG_DEG, neutral: 6, lift: 66, bend: 1 }),
    neckBase: Object.freeze({ x: 16, y: -46 }),  // from the shoulder, in the body frame
    neck: Object.freeze({ x: 36, y: -34 }),      // neck base to the head joint at rest
    neckRun: Object.freeze({ x: 48, y: -22 }),   // stretched forward at the gallop
    gallopCrouch: Object.freeze({ hind: 14, fore: 12 }), // girdles sink this much at full gallop
    tailBase: Object.freeze({ x: -30, y: -26 }), // from the hip, in the body frame
    tail: Object.freeze({ segments: 7, length: 17 }),
    spanAtRest: 156
});

// Legs in gait order. Far is the dog's right side (away from the camera).
const DOG_GAIT_LEGS = Object.freeze([
    Object.freeze({ id: 'hindFar', girdle: 'hind', side: 'far', offset: 0 }),
    Object.freeze({ id: 'hindNear', girdle: 'hind', side: 'near', offset: .09 }),
    Object.freeze({ id: 'foreNear', girdle: 'fore', side: 'near', offset: .42 }),
    Object.freeze({ id: 'foreFar', girdle: 'fore', side: 'far', offset: .52 })
]);

// Secondary motion is a property of the shell's material (a soft drop ear swings
// more than a stiff upright one). The engine is shared; these are neutral defaults.
const DOG_RIG_DEFAULT_MATERIAL = Object.freeze({
    ear: Object.freeze({ stiffness: 260, damping: 14, inertia: .0016, limit: [-.9, 1.1] }),
    tail: Object.freeze({ rest: Object.freeze([28, 10, 6, 2, -2, -4, -6]), stiffness: 220, damping: 13, inertia: .0011, wag: .22, runSway: .1 })
});

const RigMath = {
    clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)),
    lerp: (a, b, t) => a + (b - a) * t,
    smooth: t => t * t * (3 - 2 * t),
    frac: v => v - Math.floor(v),
    rot: (x, y, a) => { const c = Math.cos(a), s = Math.sin(a); return { x: x * c - y * s, y: x * s + y * c }; },
    // Two-bone IK in the plane. Returns the middle joint for bones a, b from
    // origin o to target t. bend = +1 puts the joint on the clockwise side.
    twoBone(o, t, a, b, bend) {
        let dx = t.x - o.x, dy = t.y - o.y, d = Math.hypot(dx, dy);
        const max = a + b - 1e-3, min = Math.abs(a - b) + 1e-3;
        const reach = RigMath.clamp(d, min, max);
        if (d < 1e-6) { dx = 0; dy = 1; d = 1; }
        const base = Math.atan2(dy, dx);
        const cosA = RigMath.clamp((a * a + reach * reach - b * b) / (2 * a * reach), -1, 1);
        const angle = base + bend * Math.acos(cosA);
        const joint = { x: o.x + Math.cos(angle) * a, y: o.y + Math.sin(angle) * a };
        const end = { x: o.x + dx / d * reach, y: o.y + dy / d * reach };
        return { joint, end, angle, reached: d <= max + 1e-6 };
    },
    spring(s, target, omega, zeta, dt) {
        // Critically damped (or tuned) spring, semi-implicit Euler at 120 Hz.
        s.v += (-omega * omega * (s.x - target) - 2 * zeta * omega * s.v) * dt;
        s.x += s.v * dt;
    }
};

class DogRig {
    constructor(material = {}) {
        this.skeleton = DOG_SKELETON;
        this.material = {
            ear: { ...DOG_RIG_DEFAULT_MATERIAL.ear, ...(material.ear || {}) },
            tail: { ...DOG_RIG_DEFAULT_MATERIAL.tail, ...(material.tail || {}) }
        };
        this.reset();
    }

    reset(x = 0, ground = 0) {
        const k = this.skeleton;
        this.x = x; this.y = ground; this.time = 0; this.phase = 0; this.speed = 0;
        this.airborne = false; this.airTime = 0; this.landTime = -1; this.vy = 0; this.takeoffVy = 960;
        this.hipY = { x: ground + k.hip.y, v: 0 }; this.shoulderY = { x: ground + k.shoulder.y, v: 0 };
        this.flex = { x: 0, v: 0 }; this.surge = { x: 0, v: 0 }; this.pitchKick = { x: 0, v: 0 };
        this.headY = { x: ground - 232, v: 0 }; this.headAngle = { x: 0, v: 0 }; this.headVy = 0; this.headAy = 0;
        this.stumble = 0; this.reaction = ''; this.reactionTime = 0;
        this.ears = [{ x: 0, v: 0 }, { x: 0, v: 0 }];
        this.tail = this.material.tail.rest.map(a => ({ x: a * RIG_DEG, v: 0 }));
        this.legs = DOG_GAIT_LEGS.map(def => {
            const g = this.skeleton[def.girdle], attach = def.girdle === 'hind' ? k.hip : k.shoulder;
            const px = x + attach.x + g.neutral;
            return { ...def, planted: true, paw: { x: px, y: ground }, plant: { x: px, y: ground }, off: { x: 0, y: 0 },
                swingFrom: { x: px - x, y: ground }, want: true, skip: false, goalKind: null };
        });
        this.events = [];
        this.pose = null;
    }

    stride(speed) { return RigMath.clamp(400 + .12 * (speed - 820), 380, 470); }
    duty(speed) { return .36 - .06 * RigMath.clamp((speed - 820) / 420, 0, 1); }

    // Physics events. `react` mirrors Character.react; none of this alters physics.
    react(kind) {
        this.reaction = kind; this.reactionTime = { bump: .3, impact: .16, launch: .15, finish: 1.2 }[kind] || .18;
        if (kind === 'bump') { this.stumble = .4; this.surge.v -= 260; this.pitchKick.v -= 3.2; for (const e of this.ears) e.v += 9; }
        else if (kind === 'impact') { this.pitchKick.v += 1.6; for (const e of this.ears) e.v += 5; }
        else if (kind === 'launch') { this.flex.v -= 4; }
    }

    // One fixed step. s = { x, y, vy, airborne, speed, ground(x) } in source units:
    // x is distance travelled, y the physics root, ground(x) the floor at world x.
    step(dt, s) {
        const k = this.skeleton, m = this.material;
        const dx = s.x - this.x;
        this.time += dt; this.x = s.x; this.y = s.y; this.vy = s.vy || 0; this.speed = s.speed || 0;
        this.reactionTime = Math.max(0, this.reactionTime - dt);
        this.stumble = Math.max(0, this.stumble - dt);
        const ground = s.ground || (() => 0);
        const moving = this.speed > 1;

        if (s.airborne && !this.airborne) this.beginAir(s);
        else if (!s.airborne && this.airborne) this.beginLand(s);
        this.airborne = !!s.airborne;
        if (this.airborne) this.airTime += dt;
        if (this.landTime >= 0) { this.landTime += dt; if (this.landTime > .5) this.landTime = -1; }

        const stride = this.stride(this.speed), duty = this.duty(this.speed);
        const legDuty = girdle => girdle === 'fore' ? duty - .04 : duty;
        if (!this.airborne && moving) this.phase = RigMath.frac(this.phase + dx / stride * (this.stumble > 0 ? .8 : 1));

        // ---- Body: flex, girdle heights, pitch --------------------------------
        const ramp = RigMath.clamp(this.speed / 820, 0, 1.3);
        let flexTarget = 0;
        if (this.airborne) {
            const u = this.vy / this.takeoffVy;                 // -1 leaving, 0 apex, +1 falling
            flexTarget = u < -.35 ? -.7 : u < .35 ? .9 : -.5;   // stretch, tuck over the top, reach
        } else if (moving) flexTarget = .95 * ramp * Math.cos(2 * Math.PI * (this.phase - .9));
        RigMath.spring(this.flex, flexTarget, this.airborne ? 16 : 30, .85, dt);
        RigMath.spring(this.surge, 0, 14, .8, dt);
        RigMath.spring(this.pitchKick, 0, 11, .55, dt);
        const flex = this.flex.x, span = k.spanAtRest * (1 - .11 * flex);
        const cx = this.x - 6 + this.surge.x * .1;
        let hipTarget, shoulderTarget, hx = cx - span / 2, sx = cx + span / 2;
        if (this.airborne) {
            const angle = RigMath.clamp(Math.atan2(this.vy, Math.max(600, this.speed)) * .42, -.36, .36);
            const cy = this.y - 159 - (this.airTime < .08 ? 0 : 0);
            hx = cx - Math.cos(angle) * span / 2; sx = cx + Math.cos(angle) * span / 2;
            hipTarget = cy - Math.sin(angle) * span / 2; shoulderTarget = cy + Math.sin(angle) * span / 2;
        } else {
            const load = girdle => {
                let best = 0;
                for (const leg of this.legs) if (leg.girdle === girdle) {
                    const lp = RigMath.frac(this.phase - leg.offset);
                    if (moving && lp < legDuty(girdle)) best = Math.max(best, Math.sin(Math.PI * lp / legDuty(girdle)));
                }
                return best;
            };
            const bob = moving ? ramp : 0, breathe = moving ? 0 : Math.sin(this.time * 2.1) * 1.2;
            const crouch = Math.min(1, ramp);
            hipTarget = ground(hx) + k.hip.y + crouch * k.gallopCrouch.hind + bob * (6 * load('hind') - 4);
            shoulderTarget = ground(sx) + k.shoulder.y + crouch * k.gallopCrouch.fore + bob * (7 * load('fore') - 4) + breathe;
        }
        const omega = this.airborne ? 26 : 34;
        RigMath.spring(this.hipY, hipTarget, omega, .8, dt);
        RigMath.spring(this.shoulderY, shoulderTarget, omega, .8, dt);

        // A planted paw holds its girdle within reach: the body sinks rather than the paw sliding.
        const reachOf = g => { const L = k[g]; return Math.hypot(L.upper + L.lower * Math.cos(L.lowerBend), L.lower * Math.sin(L.lowerBend)) + L.middle; };
        const girdlePoint = g => g === 'hind' ? { x: hx, y: this.hipY.x } : { x: sx, y: this.shoulderY.x };
        for (const leg of this.legs) {
            if (!leg.planted) continue;
            const R = reachOf(leg.girdle) * .965, a = girdlePoint(leg.girdle), ddx = leg.plant.x - a.x;
            if (Math.abs(ddx) >= R) continue;
            const minY = leg.plant.y - Math.sqrt(R * R - ddx * ddx);
            const spring = leg.girdle === 'hind' ? this.hipY : this.shoulderY;
            if (spring.x < minY && !(this.airborne && leg.girdle === 'hind')) { spring.x = minY; spring.v = Math.max(0, spring.v); }
        }
        const hip = { x: hx, y: this.hipY.x }, shoulder = { x: sx, y: this.shoulderY.x };
        let bodyAngle = Math.atan2(shoulder.y - hip.y, shoulder.x - hip.x) + this.pitchKick.x * .1;

        // ---- Legs ----------------------------------------------------------------
        const airGoal = leg => {
            const u = RigMath.clamp(this.vy / this.takeoffVy, -1, 1.2), far = leg.side === 'far' ? 1 : 0;
            const toGround = DogRig.timeToGround(this.y, this.vy, s.groundY ?? ground(this.x));
            const keys = leg.girdle === 'fore'
                ? [[-1, 26, 92], [0, 44, 96], [.6, 70, 140], [1.2, 64, 150]]
                : [[-1, -96, 136], [0, 20, 112], [.6, 8, 128], [1.2, 18, 140]];
            let i = 0; while (i < keys.length - 2 && u > keys[i + 1][0]) i++;
            const t = RigMath.smooth(RigMath.clamp((u - keys[i][0]) / (keys[i + 1][0] - keys[i][0]), 0, 1));
            let gx = RigMath.lerp(keys[i][1], keys[i + 1][1], t) - far * 10, gy = RigMath.lerp(keys[i][2], keys[i + 1][2], t) - far * 4;
            if (leg.girdle === 'fore' && this.vy > 0 && toGround < .12) { gx = 62 - far * 14; gy = 152; }
            const a = girdlePoint(leg.girdle), r = RigMath.rot(gx, gy, bodyAngle);
            return { x: a.x + r.x, y: a.y + r.y };
        };
        for (const leg of this.legs) {
            const g = k[leg.girdle], a = girdlePoint(leg.girdle);
            const lp = RigMath.frac(this.phase - leg.offset), d = legDuty(leg.girdle);
            const want = this.airborne ? false : moving ? lp < d : true;
            const reach = d * stride / 2;
            const tdLocal = a.x - this.x + g.neutral + reach;
            if (this.airborne) {
                if (leg.planted) {
                    const over = Math.hypot(leg.plant.x - a.x, leg.plant.y - a.y) > reachOf(leg.girdle) * .99;
                    if (leg.girdle === 'fore' || over || this.airTime > .11) this.lift(leg);
                }
                if (!leg.planted) this.follow(leg, airGoal(leg), dt, 16, 'air');
            } else if (!moving) {
                if (!leg.planted) {
                    const goal = { x: a.x + g.neutral + (leg.side === 'far' ? 8 : 0), y: ground(a.x + g.neutral) };
                    const lift = Math.min(28, Math.hypot(leg.off.x, leg.off.y) * .6);
                    this.follow(leg, { x: goal.x, y: goal.y - lift }, dt, 12, 'idle');
                    if (Math.hypot(leg.off.x, leg.off.y) < 2) this.plantAt(leg, leg.paw.x, ground);
                }
            } else {
                if (leg.planted && !want) this.lift(leg);
                else if (leg.planted && (Math.abs(leg.plant.x - (a.x + g.neutral)) > reach * 1.3 + 8)) { this.lift(leg); leg.skip = true; }
                if (!leg.planted) {
                    if (want) {
                        // In its stance window but not yet down (just landed): reach for the
                        // touchdown spot and plant as soon as the paw meets the ground. A paw
                        // that had to lift early (overstretched) waits for its next stride.
                        const gx = this.x + tdLocal, clearance = leg.skip ? 22 : 0;
                        this.follow(leg, { x: gx, y: ground(gx) - clearance - Math.min(24, Math.abs(leg.off.x) * .4) }, dt, 22, 'reach');
                        if (!leg.skip && leg.paw.y >= ground(leg.paw.x) - 12) this.plantAt(leg, leg.paw.x, ground);
                    } else {
                        leg.skip = false;
                        if (leg.want) { leg.swingFrom = { x: leg.paw.x - this.x, y: leg.paw.y }; leg.goalKind = null; } // window ended unplanted
                        const sw = RigMath.clamp((lp - d) / (1 - d), 0, 1), e = RigMath.smooth(sw);
                        // Hinds follow through backward before they fold forward; fores reach past
                        // the touchdown spot and pull back onto it (swing retraction).
                        const shape = leg.girdle === 'hind'
                            ? -34 * ramp * Math.sin(Math.PI * Math.min(1, sw * 2.2)) * (1 - sw)
                            : 34 * ramp * Math.sin(Math.PI * sw) * sw;
                        const lx = RigMath.lerp(leg.swingFrom.x, tdLocal, e) + shape, wx = this.x + lx;
                        const height = g.lift * (.55 + .45 * ramp) * Math.pow(Math.sin(Math.PI * Math.min(1, sw * (leg.girdle === 'fore' ? 1.12 : 1))), .85);
                        this.follow(leg, { x: wx, y: ground(wx) - height }, dt, 18, 'swing');
                    }
                }
            }
            leg.want = want;
            if (leg.planted) { leg.paw.x = leg.plant.x; leg.paw.y = leg.plant.y; }
            else { const floor = ground(leg.paw.x); if (leg.paw.y > floor) leg.paw.y = floor; }
        }

        // ---- Head, ears, tail ------------------------------------------------------
        const neckBase = DogRig.local(shoulder, k.neckBase, bodyAngle);
        const run = RigMath.clamp(this.speed / 820, 0, 1), neckVec = { x: RigMath.lerp(k.neck.x, k.neckRun.x, run), y: RigMath.lerp(k.neck.y, k.neckRun.y, run) };
        const headRest = DogRig.local(neckBase, neckVec, bodyAngle * .35);
        const prevHeadVy = this.headVy;
        RigMath.spring(this.headY, headRest.y, this.airborne ? 18 : 13, .9, dt);
        this.headVy = this.headY.v; this.headAy = (this.headVy - prevHeadVy) / dt;
        let lookTarget = bodyAngle * .28 + (this.airborne ? RigMath.clamp(this.vy / 2600, -.18, .3) : 0);
        if (!moving && !this.airborne) lookTarget += Math.sin(this.time * .7) * .05;
        RigMath.spring(this.headAngle, lookTarget, 12, .85, dt);
        const head = { x: headRest.x, y: this.headY.x, angle: this.headAngle.x };
        const accel = RigMath.clamp(this.headAy, -9000, 9000);
        for (const [i, ear] of this.ears.entries()) {
            const e = m.ear;
            ear.v += (-e.stiffness * ear.x - e.damping * ear.v + accel * e.inertia * (i ? .85 : 1)) * dt;
            ear.x += ear.v * dt; ear.x = RigMath.clamp(ear.x, e.limit[0], e.limit[1]);
        }
        const tailBase = DogRig.local(hip, k.tailBase, bodyAngle);
        const baseAy = this.hipY.v; this._hipVPrev ??= baseAy; const hipAy = (baseAy - this._hipVPrev) / dt; this._hipVPrev = baseAy;
        const tm = m.tail, wagRate = this.reaction === 'finish' && this.reactionTime > 0 ? 11 : moving ? 6.5 : 4.2;
        const wagAmp = (this.reaction === 'finish' && this.reactionTime > 0 ? 2.2 : moving ? tm.runSway : tm.wag);
        const tailPoints = [tailBase];
        let worldAngle = bodyAngle + Math.PI;
        for (const [i, seg] of this.tail.entries()) {
            const rest = (tm.rest[i] ?? 0) * RIG_DEG * (1 - .55 * run) + Math.sin(this.time * wagRate - i * .55) * wagAmp * (i + 1) / this.tail.length;
            seg.v += (-tm.stiffness * (seg.x - rest) - tm.damping * seg.v + RigMath.clamp(hipAy, -9000, 9000) * tm.inertia * Math.cos(worldAngle)) * dt;
            seg.x += seg.v * dt;
            worldAngle += seg.x; // positive lift raises the tail
            const p = tailPoints[i];
            tailPoints.push({ x: p.x + Math.cos(worldAngle) * k.tail.length, y: p.y + Math.sin(worldAngle) * k.tail.length });
        }

        // ---- Solve the legs and publish the pose ---------------------------------
        const legs = this.legs.map(leg => this.solveLeg(leg, girdlePoint(leg.girdle), bodyAngle, stride, legDuty(leg.girdle)));
        const mouth = this.airborne ? .18 : moving ? .32 + .3 * RigMath.clamp((this.speed - 700) / 600, 0, 1) : .14 + .06 * Math.sin(this.time * 6);
        const blinkClock = RigMath.frac(this.time / 3.7);
        this.pose = {
            rootX: this.x, rootY: this.y, hip, shoulder, bodyAngle, flex,
            spineMid: DogRig.spineMid(hip, shoulder, flex), neckBase, head, mouth,
            blink: blinkClock < .035 ? 1 : 0,
            ears: this.ears.map(e => e.x), tail: tailPoints, legs,
            airborne: this.airborne, phase: this.phase, speed: this.speed
        };
        return this.pose;
    }

    static local(origin, offset, angle) { const r = RigMath.rot(offset.x, offset.y, angle); return { x: origin.x + r.x, y: origin.y + r.y }; }
    // The spine bows up when the dog gathers and flattens when it extends.
    static spineMid(hip, shoulder, flex) {
        const mx = (hip.x + shoulder.x) / 2, my = (hip.y + shoulder.y) / 2;
        const dx = shoulder.x - hip.x, dy = shoulder.y - hip.y, len = Math.hypot(dx, dy) || 1;
        const arch = 5 + 16 * flex;
        return { x: mx + dy / len * arch, y: my - dx / len * arch };
    }

    beginAir(s) {
        this.airTime = 0; this.takeoffVy = Math.max(640, Math.abs(s.vy) || 960); this.landTime = -1;
        if ((s.vy || 0) < 0) this.flex.v -= 3;
    }

    beginLand(s) {
        const impact = Math.max(0, this.vy);
        this.landTime = 0; this.airTime = 0;
        this.phase = .425; // the leading forepaw plants first, the hinds follow under the body
        const sink = RigMath.clamp((impact - 300) / 1100, 0, 1);
        this.shoulderY.v += 260 * sink + 60; this.hipY.v += 150 * sink + 30;
        this.pitchKick.v += .8 * sink;
        for (const e of this.ears) e.v += 6 * sink;
        this.events.push({ type: 'land', severity: sink });
    }

    lift(leg) {
        leg.planted = false; leg.goalKind = null;
        leg.swingFrom = { x: leg.paw.x - this.x, y: leg.paw.y };
    }

    plantAt(leg, x, ground) {
        leg.planted = true; leg.off = { x: 0, y: 0 }; leg.goalKind = null;
        leg.plant = { x, y: ground(x) }; leg.paw = { ...leg.plant };
        this.events.push({ type: 'footfall', x, y: leg.plant.y, girdle: leg.girdle, side: leg.side });
    }

    // A swinging paw tracks its goal; any jump in goal (gait to air and back)
    // becomes an offset that fades out instead of a pop.
    follow(leg, goal, dt, rate, kind) {
        if (leg.goalKind !== kind) { leg.goalKind = kind; leg.off = { x: leg.paw.x - goal.x, y: leg.paw.y - goal.y }; }
        const decay = Math.exp(-rate * dt);
        leg.off.x *= decay; leg.off.y *= decay;
        leg.paw = { x: goal.x + leg.off.x, y: goal.y + leg.off.y };
    }

    solveLeg(leg, a, bodyAngle, stride, duty) {
        const L = this.skeleton[leg.girdle];
        let lowerBend = L.lowerBend, swing = 0;
        if (!leg.planted) {
            const lp = RigMath.frac(this.phase - leg.offset);
            swing = this.airborne ? .7 : Math.sin(Math.PI * RigMath.clamp((lp - duty) / (1 - duty), 0, 1));
            if (leg.girdle === 'fore') lowerBend = RigMath.lerp(L.lowerBend, L.swingFold, swing);
            else lowerBend = L.lowerBend + .35 * swing;
        }
        const target = leg.paw;
        let upper, middle, lower;
        if (leg.girdle === 'hind') {
            // Pantograph: femur and metatarsus move together, so solve a two-bone
            // chain whose first bone is femur + metatarsus.
            const cx = L.upper + L.lower * Math.cos(lowerBend), cy = L.lower * Math.sin(lowerBend);
            const combined = Math.hypot(cx, cy), phi = Math.atan2(cy, cx);
            const ik = RigMath.twoBone(a, target, combined, L.middle, L.bend);
            const femurAngle = ik.angle - phi;
            const stifle = { x: a.x + Math.cos(femurAngle) * L.upper, y: a.y + Math.sin(femurAngle) * L.upper };
            const tibiaAngle = Math.atan2(ik.end.y - (a.y + Math.sin(ik.angle) * combined), ik.end.x - (a.x + Math.cos(ik.angle) * combined));
            const hock = { x: stifle.x + Math.cos(tibiaAngle) * L.middle, y: stifle.y + Math.sin(tibiaAngle) * L.middle };
            const paw = { x: hock.x + Math.cos(femurAngle + lowerBend) * L.lower, y: hock.y + Math.sin(femurAngle + lowerBend) * L.lower };
            upper = stifle; middle = hock; lower = paw;
        } else {
            const cx = L.middle + L.lower * Math.cos(lowerBend), cy = L.lower * Math.sin(lowerBend);
            const combined = Math.hypot(cx, cy), psi = Math.atan2(cy, cx);
            const ik = RigMath.twoBone(a, target, L.upper, combined, L.bend);
            const elbow = ik.joint;
            const forearmAngle = Math.atan2(ik.end.y - elbow.y, ik.end.x - elbow.x) - psi;
            const wrist = { x: elbow.x + Math.cos(forearmAngle) * L.middle, y: elbow.y + Math.sin(forearmAngle) * L.middle };
            const paw = { x: wrist.x + Math.cos(forearmAngle + lowerBend) * L.lower, y: wrist.y + Math.sin(forearmAngle + lowerBend) * L.lower };
            upper = elbow; middle = wrist; lower = paw;
        }
        // Toes lie flat on the ground when planted and curl with the swing.
        const lowerAngle = Math.atan2(lower.y - middle.y, lower.x - middle.x);
        const toeAngle = leg.planted ? 0 : RigMath.lerp(0, lowerAngle - Math.PI / 2, .55 + .3 * swing);
        return { id: leg.id, girdle: leg.girdle, side: leg.side, planted: leg.planted,
            joints: [a, upper, middle, lower], toeAngle, plant: leg.planted ? { ...leg.plant } : null };
    }

    static timeToGround(y, v, groundY) {
        const g = 1650 * (512 / 224), gap = groundY - y;
        if (gap <= 0) return 0;
        return (-v + Math.sqrt(Math.max(0, v * v + 2 * g * gap))) / g;
    }

    drainEvents() { const e = this.events; this.events = []; return e; }
}

if (typeof module !== 'undefined') module.exports = { DogRig, DOG_SKELETON, DOG_GAIT_LEGS, DOG_RIG_DEFAULT_MATERIAL, RigMath };
