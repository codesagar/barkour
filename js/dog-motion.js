// Presentation-only motion for Buddy and Neet. It reads the shared physics body
// (position, velocity, ground, speed) and chooses frames plus a small transform:
// gait phase from distance travelled, body pitch from the flight path, springs
// for landing compression and recoil, and a ground clamp so paws never sink.
// Nothing here feeds back into physics, collision, timing or records.
//
// Measurements come from js/dog-motion-data.js (scripts/analyze-dog-motion.mjs).
// Everything is stepped from Character.update at the fixed 120 Hz rate, so the
// motion is deterministic for a given input sequence.

const DOG_MOTION_PROFILES = Object.freeze({
    // Neet: small, light and quick. Shorter strides at a higher cadence, a
    // springy bound, crisp pitch changes and light, fast landings.
    neet: Object.freeze({
        stride: 168, strideSpeedGain: .4, poweredStride: 1.08,
        flightKeep: .45, contactWeight: 1.45, flightWeight: .62,
        clipScale: Object.freeze({ run: 1, jump: .92, idle: 1 }),
        airPitchGain: .16, airPitchMax: 15 * Math.PI / 180, launchPitchBoost: 1.15,
        pitchSpring: Object.freeze([340, 30]), squashSpring: Object.freeze([1250, 38]),
        landSquash: 1 / 8200, takeoffStretch: 1 / 15000, squashLimit: Object.freeze([-.07, .13]),
        landTiming: Object.freeze({ reach: Object.freeze([24, 40]), compress: Object.freeze([40, 105]), recover: Object.freeze([35, 65]) }),
        resumeFrame: 4, softResumeFrame: 3,
        bump: Object.freeze({ recoil: 12, pitch: -10 * Math.PI / 180, stumble: .32 }),
        idleBreath: .006
    }),
    // Buddy: bigger and looser. Long, ground-covering strides, a flatter gallop,
    // bigger stretch on launches, deeper landings with a little extra settle.
    buddy: Object.freeze({
        stride: 214, strideSpeedGain: .55, poweredStride: 1.12,
        flightKeep: .3, contactWeight: 1.5, flightWeight: .6,
        clipScale: Object.freeze({ run: 1, jump: 1, idle: 1 }),
        airPitchGain: .19, airPitchMax: 17 * Math.PI / 180, launchPitchBoost: 1.25,
        pitchSpring: Object.freeze([230, 20]), squashSpring: Object.freeze([820, 24]),
        landSquash: 1 / 6200, takeoffStretch: 1 / 12000, squashLimit: Object.freeze([-.08, .17]),
        landTiming: Object.freeze({ reach: Object.freeze([30, 50]), compress: Object.freeze([55, 150]), recover: Object.freeze([45, 85]) }),
        resumeFrame: 4, softResumeFrame: 3,
        bump: Object.freeze({ recoil: 16, pitch: -13 * Math.PI / 180, stumble: .4 }),
        idleBreath: .008
    })
});

// Any other dog (a future player-made pack) starts from this neutral profile;
// a pack may supply `motionProfile` overrides. Nothing depends on gender.
const DOG_MOTION_DEFAULT_PROFILE = Object.freeze({ ...DOG_MOTION_PROFILES.buddy,
    stride: 190, flightKeep: .38, airPitchGain: .175, pitchSpring: Object.freeze([280, 25]),
    squashSpring: Object.freeze([1000, 30]), landSquash: 1 / 7000 });

const DogMotionMath = {
    clamp: (value, low, high) => Math.max(low, Math.min(high, value)),
    lerp: (a, b, t) => a + (b - a) * t,
    // Semi-implicit spring step; stable for the stiffness range used at 120 Hz.
    spring(state, target, [stiffness, damping], dt) {
        state.v += (-stiffness * (state.x - target) - damping * state.v) * dt;
        state.x += state.v * dt;
    }
};

class DogMotion {
    // `asset` is a character pack (or an asset id). Frame data and profile are looked
    // up by id; a pack can carry its own `motionData` and `motionProfile`.
    constructor(asset, displaySize = 224) {
        const id = typeof asset === 'string' ? asset : asset?.assetId;
        this.assetId = id;
        this.profile = { ...(DOG_MOTION_PROFILES[id] || DOG_MOTION_DEFAULT_PROFILE), ...(asset?.motionProfile || {}) };
        const data = asset?.motionData || (typeof DOG_MOTION_DATA !== 'undefined' ? DOG_MOTION_DATA.dogs[id] : null) || null;
        this.data = data;
        this.displaySize = displaySize;
        this.sourceToWorld = displaySize / 512;
        this.run = DogMotion.buildRunTable(data, this.profile);
        this.reset();
    }

    // Converts measured run frames into phase spans, root offsets and footfalls.
    // The generated frames do not follow one paw consistently enough to drive
    // foot-locking, so the gait uses stance/suspension weighting instead: support
    // frames hold longer, suspension frames pass quickly and ride lower.
    static buildRunTable(data, profile) {
        const frames = data?.clips?.run?.frames;
        if (!frames) return null;
        const root = data.pivot.y, count = frames.length;
        const contact = frames.map(frame => frame.contacts.length > 0 || frame.pawLine >= root - 16);
        const weights = contact.map(planted => planted ? profile.contactWeight : profile.flightWeight);
        const total = weights.reduce((sum, w) => sum + w, 0);
        const span = weights.map(w => w / total);
        const start = []; span.reduce((sum, w, i) => { start[i] = sum; return sum + w; }, 0);
        // Support frames put the lowest paw on the ground; suspension frames keep only
        // part of the art's clearance so the gallop stops hovering.
        const dy = frames.map((frame, i) => {
            const clearance = root - frame.pawLine;
            return contact[i] ? clearance : clearance * (1 - profile.flightKeep);
        });
        // A footfall is a contact that was not already planted in the previous frame.
        const centres = frames.map(frame => frame.contacts.map(([a, b]) => (a + b) / 2));
        const footfalls = centres.map((list, i) => {
            const previous = centres[(i - 1 + count) % count];
            return list.filter(x => !previous.some(p => p - x >= -6 && p - x <= 90));
        });
        const airborneShare = span.reduce((sum, w, i) => sum + (contact[i] ? 0 : w), 0);
        return { count, span, start, dy, contact, footfalls, airborneShare };
    }

    // Root height through the stride: suspension frames glide between their
    // neighbours instead of stepping, while support frames stay planted.
    runLift(phase) {
        const run = this.run, f = this.frame, next = (f + 1) % run.count;
        if (run.contact[f]) return run.dy[f];
        const local = DogMotionMath.clamp((phase - run.start[f]) / run.span[f], 0, 1);
        const blend = local * local * (3 - 2 * local);
        return DogMotionMath.lerp(run.dy[f], run.contact[next] ? run.dy[f] : run.dy[next], blend);
    }

    reset() {
        this.phase = 0; this.frame = 0; this.clip = 'idle';
        this.airborne = false; this.airTime = 0; this.takeoffVelocity = 960; this.launch = false; this.stepOff = false;
        this.landTime = -1; this.landSeverity = 0; this.landDurations = null; this.landSoft = false;
        this.bumpTime = -1; this.stumble = 0;
        this.pitch = { x: 0, v: 0 }; this.squash = { x: 0, v: 0 }; this.surge = { x: 0, v: 0 };
        this.idleTime = 0; this.events = []; this.slope = 0;
        this.pendingTakeoff = false;
    }

    stride(speed, powered) {
        const p = this.profile, ratio = Math.max(.6, speed / 360);
        return p.stride * (1 + p.strideSpeedGain * (ratio - 1)) * (powered ? p.poweredStride : 1);
    }

    // Physics events, reported by Character at the moment they happen.
    takeoff(velocity, automatic) {
        this.airborne = true; this.airTime = 0; this.stepOff = velocity >= 0;
        this.takeoffVelocity = Math.max(640, Math.abs(velocity) || 960);
        this.launch = automatic || Math.abs(velocity) > 1000;
        this.landTime = -1;
        if (!this.stepOff) this.squash.v += -Math.abs(velocity) * this.profile.takeoffStretch * 60;
    }

    land(impactSpeed) {
        const p = this.profile, severity = DogMotionMath.clamp((impactSpeed - 600) / 650, 0, 1);
        this.airborne = false; this.landTime = 0; this.landSeverity = severity;
        this.landSoft = impactSpeed < 760;
        const pick = ([soft, hard]) => DogMotionMath.lerp(soft, hard, severity) / 1000;
        this.landDurations = this.landSoft
            ? { reach: pick(p.landTiming.reach) * .7, compress: pick(p.landTiming.compress) * .6, recover: 0 }
            : { reach: pick(p.landTiming.reach), compress: pick(p.landTiming.compress), recover: pick(p.landTiming.recover) };
        this.squash.v += impactSpeed * p.landSquash * 60;
        this.pitch.v += -this.pitch.x * 6; // front paws plant first, the body rocks back level
        this.events.push({ type: 'land', severity });
    }

    react(kind) {
        const p = this.profile;
        if (kind === 'bump') {
            this.bumpTime = 0; this.stumble = p.bump.stumble;
            this.surge.v += -p.bump.recoil * 14; this.pitch.v += p.bump.pitch * 14; this.squash.v += .9;
        } else if (kind === 'impact') {
            this.pitch.v += .9; this.squash.v += .5;
        } else if (kind === 'launch') {
            this.squash.v -= .8;
        }
    }

    // One fixed 120 Hz step. `c` is the Character (read-only here).
    step(dt, c, speed) {
        const p = this.profile;
        this.idleTime += dt;
        if (this.pendingTakeoff && c.isJumping) { this.pendingTakeoff = false; this.takeoff(c.velocityY, c.automaticLaunch); }
        if (this.airborne) this.airTime += dt;
        if (this.landTime >= 0) this.landTime += dt;
        if (this.bumpTime >= 0) { this.bumpTime += dt; if (this.bumpTime > .5) this.bumpTime = -1; }
        this.stumble = Math.max(0, this.stumble - dt);

        // Gait phase follows distance, so paws keep pace with the ground at any speed.
        if (!c.isJumping && speed > 0 && this.run) {
            const rate = this.stumble > 0 ? .72 : 1;
            this.phase = (this.phase + speed * dt * rate / this.stride(speed, c.powered)) % 1;
        }

        // Pitch target: the flight path while airborne, level on the ground.
        // Grounded on an incline (slope in radians, uphill positive) the body follows the surface.
        let pitchTarget = c.isJumping ? 0 : -(this.slope || 0);
        if (c.isJumping) {
            const horizontal = Math.max(240, speed || 360);
            const gain = p.airPitchGain * (this.launch ? p.launchPitchBoost : 1);
            pitchTarget = DogMotionMath.clamp(Math.atan2(c.velocityY, horizontal) * gain, -p.airPitchMax, p.airPitchMax);
        }
        DogMotionMath.spring(this.pitch, pitchTarget, p.pitchSpring, dt);
        DogMotionMath.spring(this.squash, 0, p.squashSpring, dt);
        DogMotionMath.spring(this.surge, 0, [260, 26], dt);
        this.squash.x = DogMotionMath.clamp(this.squash.x, p.squashLimit[0], p.squashLimit[1]);

        const previousFrame = this.frame, previousClip = this.clip;
        this.selectFrame(c, speed);
        if (this.clip === 'run' && previousClip === 'run' && this.frame !== previousFrame && this.run.footfalls[this.frame].length)
            this.events.push({ type: 'footfall', xs: this.run.footfalls[this.frame] });
    }

    selectFrame(c, speed) {
        const p = this.profile;
        if (c.reaction === 'finish' && c.reactionTime > 0) { this.clip = 'idle'; this.frame = Character.frameAt(c.asset, 'idle', (1.2 - c.reactionTime) * 1000); return; }
        if (c.isJumping) {
            this.clip = 'jump';
            const v = c.velocityY, u = v / this.takeoffVelocity, t = this.airTime * 1000;
            const toGround = DogMotion.timeToGround(c.y, v, c.groundY);
            if (!this.stepOff && t < (this.launch ? 55 : 40)) this.frame = 1;          // hind legs drive
            else if (!this.stepOff && t < (this.launch ? 150 : 115)) this.frame = 2;   // leaving the ground
            else if (v > 120 && toGround < .085) this.frame = 5;                       // forelegs reach for the ground
            else if (this.stepOff || u > .28) this.frame = 4;                          // descending, legs extending
            else if (u > -.38) this.frame = 3;                                         // tucked over the top
            else this.frame = 2;
            return;
        }
        if (this.landTime >= 0 && this.landDurations) {
            const d = this.landDurations, t = this.landTime;
            if (t < d.reach) { this.clip = 'jump'; this.frame = 5; return; }
            if (t < d.reach + d.compress) { this.clip = 'jump'; this.frame = 6; return; }
            if (t < d.reach + d.compress + d.recover) { this.clip = 'jump'; this.frame = 7; return; }
            // Rejoin the gallop on a support frame, not mid-suspension.
            const resume = this.landSoft ? p.softResumeFrame : p.resumeFrame;
            this.phase = this.run ? this.run.start[resume] : 0;
            this.landTime = -1;
        }
        if (this.bumpTime >= 0 && this.bumpTime < .14) { this.clip = 'jump'; this.frame = 6; return; }
        if (this.bumpTime >= .14 && this.bumpTime < .26) { this.clip = 'jump'; this.frame = 7; return; }
        if (!(speed > 0) || !this.run) { this.clip = 'idle'; this.frame = Character.frameAt(c.asset, 'idle', this.idleTime * 1000); return; }
        this.clip = 'run';
        let frame = 0;
        while (frame < this.run.count - 1 && this.phase >= this.run.start[frame + 1]) frame++;
        this.frame = frame;
    }

    static timeToGround(y, v, groundY) {
        const g = CONFIG.PHYSICS.GRAVITY, gap = groundY - y;
        if (gap <= 0) return 0;
        const disc = v * v + 2 * g * gap;
        return (-v + Math.sqrt(Math.max(0, disc))) / g;
    }

    // The pose to draw at world root (x, y). Offsets and pivots are world units.
    pose(x, y, groundY, asset) {
        const p = this.profile, s = this.sourceToWorld, clipScale = p.clipScale[this.clip] || 1;
        let dx = this.surge.x, dy = 0;
        if (this.clip === 'run' && this.run) dy += this.runLift(this.phase) * s;
        const squash = this.squash.x, sy = 1 - squash, sx = 1 + squash * .45;
        let breath = 0;
        if (this.clip === 'idle') breath = Math.sin(this.idleTime * Math.PI * 2 * .32) * p.idleBreath;
        const presentation = asset?.focusPoint ? asset : (typeof PetManifest !== 'undefined' ? PetManifest.presentationFor(asset) : null);
        const focus = presentation?.focusPoint || { x: 256, y: 258 }, root = presentation?.pawRoot || { x: 256, y: 456 };
        const pivotX = (focus.x - root.x) * s, pivotY = (focus.y - root.y) * s;
        const rotation = this.pitch.x;
        // Ground clamp: lift the pose until both measured paws sit on or above ground.
        const frame = this.data?.clips?.[this.clip]?.frames?.[this.frame];
        if (frame) {
            const cos = Math.cos(rotation), sin = Math.sin(rotation);
            let lowest = -Infinity;
            for (const [fx, fy] of [frame.hindFoot, frame.frontFoot]) {
                const lx = (fx - root.x) * s * clipScale * sx, ly = (fy - root.y) * s * clipScale * (sy + breath);
                const ry = pivotY + (lx - pivotX) * sin + (ly - pivotY) * cos;
                lowest = Math.max(lowest, y + dy + ry);
            }
            const floor = groundY + 1;
            if (lowest > floor) dy -= lowest - floor;
        }
        return { clip: this.clip, frame: this.frame, dx, dy, rotation, pivotX, pivotY, sx, sy: sy + breath, clipScale };
    }

    drainEvents() { const events = this.events; this.events = []; return events; }
}

if (typeof module !== 'undefined') module.exports = { DogMotion, DOG_MOTION_PROFILES, DOG_MOTION_DEFAULT_PROFILE };
