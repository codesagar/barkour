// The five trails as they are run today (layout "recovery-5"): courses fitted to the leap.
//
// Every obstacle used to be drawn at a size and then checked for whether a dog could
// clear it, so most of a leap went to waste above a knee-high fence. Here it is the other
// way round. A trail is written as a score, one letter per leap, and says how much room the
// player should have; the size of each fence, creek or tumbleweed is worked out from the
// real leap, the real running speed at that spot and the least able dog.
//
// Everything that moves is placed by how far away the dog is, never by the clock, so a
// trail is the same trail on every run whatever happened before.
//
// Letters in a score. Each takes one slot, the time from one leap to the next:
//   T t  something tall (two looks per trail)      B  something long and low
//   G    a gap in the trail: water, ice, a fissure R  something rolling at the dog
//   C    a line of crabs, or another low row       U  a low bough: stay down, don't leap
//   S    a step to land on; SSS is a staircase     P  a stone in the water; PPP is a crossing
//   ^    a ramp                                    M  a mushroom or warm vent
//   =    ramp up to the high ledges                +  Super Paws and things to run through
//   o    treats in the air, nothing to clear       *  the same, with a rosette
//   -    a rest    / the trail climbs    \ it eases down    | it drops away
//   @    the water bowl: a rest, a drink, and the place to carry on from

const TRAIL_LAYOUT_REVISION = 5;

// What changes from one mode to the next, besides the score itself.
//   speed  running speed at the start and at the finish (60ths of a second, like CONFIG)
//   slot   seconds from leap to leap, first act to last
//   room   seconds of clean take-off timing left to the least able dog, first act to last
const TRAIL_MODES = Object.freeze({
    EASY:   Object.freeze({ speed: [6, 7.1], slot: [1.98, 1.76], room: [.42, .30], roll: .28, land: 1.00, step: 1, steps: 74, hearts: 3 }),
    MEDIUM: Object.freeze({ speed: [7, 8.3], slot: [1.78, 1.62], room: [.35, .25], roll: .36, land: .74, step: 2, steps: 82, hearts: 3 }),
    HARD:   Object.freeze({ speed: [8, 9.4], slot: [1.64, 1.50], room: [.30, .20], roll: .44, land: .56, step: 3, steps: 88, hearts: 3 })
});

// What stands on each trail. `h` and `w` are the smallest and largest that still look right.
const TRAIL_KINDS = Object.freeze({
    fence: { h: [84, 200], w: [58, 210] }, saguaro: { h: [104, 212], w: [62, 190] }, hay: { h: [84, 104], w: [120, 330], broad: true },
    snowwall: { h: [84, 202], w: [64, 210] }, sapling: { h: [104, 212], w: [62, 190] }, snowbank: { h: [78, 100], w: [120, 340], broad: true },
    groyne: { h: [84, 200], w: [60, 210] }, driftpile: { h: [90, 200], w: [76, 210] }, crabs: { h: [56, 56], w: [66, 330], broad: true },
    stump: { h: [84, 196], w: [72, 210] }, rootwall: { h: [94, 206], w: [70, 200] }, logpile: { h: [80, 104], w: [120, 330], broad: true },
    crystal: { h: [90, 214], w: [66, 200] }, basalt: { h: [88, 202], w: [74, 200] }, cinders: { h: [70, 92], w: [120, 330], broad: true },
    tumbleweed: { round: [76, 168] }, snowball: { round: [80, 172] }
});
const TRAIL_SKINS = Object.freeze({
    texas:  { T: 'fence', t: 'saguaro', B: 'hay', C: 'hay', G: 'wash', R: 'tumbleweed', U: 'mesquite', S: 'mesa', P: 'sandstone', ramp: 'log-ramp', ledge: 'log-ledge', spring: 'spring', smash: 'tumbleweed', big: 'hay' },
    alpine: { T: 'snowwall', t: 'sapling', B: 'snowbank', C: 'snowbank', G: 'melt', R: 'snowball', U: 'snowbough', S: 'snowblock', P: 'icestone', ramp: 'snow-ramp', ledge: 'snow-shelf', spring: 'spring', smash: 'snowpile', big: 'snowball' },
    coast:  { T: 'groyne', t: 'driftpile', B: 'crabs', C: 'crabs', G: 'tide', R: 'tumbleweed', U: 'driftarch', S: 'searock', P: 'searock', ramp: 'sand-ramp', ledge: 'pier', spring: 'spring', smash: 'driftwood', big: 'driftpile' },
    forest: { T: 'stump', t: 'rootwall', B: 'logpile', C: 'logpile', G: 'brook', R: 'tumbleweed', U: 'bough', S: 'mosslog', P: 'mosslog', ramp: 'log-ramp', ledge: 'canopy', spring: 'spring', smash: 'log', big: 'logpile' },
    ember:  { T: 'crystal', t: 'basalt', B: 'cinders', C: 'cinders', G: 'fissure', R: 'tumbleweed', U: 'stonearch', S: 'column', P: 'column', ramp: 'log-ramp', ledge: 'log-ledge', spring: 'vent', smash: 'crystal', big: 'crystal' }
});

// The scores. An act is a place on the trail, with one line for each mode.
const act = (id, name, EASY, MEDIUM, HARD) => Object.freeze({ id, name, EASY, MEDIUM, HARD });
const TRAIL_SCORES = Object.freeze({
    // Texas gallops: fences in twos and threes, tumbleweeds, and a long run home.
    texas: { signature: 'Fence line', souvenir: 'Canyon rosette', rosettes: ['|', '=', '*'], acts: [
        act('fences', 'First fences',       'T-T-',      'T-TT-',     'TT-TT-'),
        act('bench', 'Tumbleweed bench',    '/R-R|',     '/R-RR|',    '/RR-R|'),
        act('wash', 'The dry wash',         'G-TG-',     'GT-G-',     'GTG-'),
        act('ledges', 'Log ledges',         '=',         '=',         '='),
        act('bowl', 'Shady rest',           '@',         '@',         '@'),
        act('hay', 'Hay meadow',            'B-SS',      'BT-SS',     'BTB-SS'),
        act('stampede', 'Tailwind',         '+',         '+',         '+'),
        act('home', 'Golden-hour home run', 'T-TT*',     'TtT-T*',    'TtTG-Tt*') ] },
    // Alpine flies: powder lips, walls of snow, one snowball at a time.
    alpine: { signature: 'Powder flight', souvenir: 'Summit snowflake', rosettes: ['^', '=', '*'], acts: [
        act('lip', 'Powder lip',            '^T-',       '^TT-',      '^TT-'),
        act('walls', 'Snow walls',          '/T-TT|',    '/TT-T|',    '/TTt-T|'),
        act('chute', 'Snowball run',        'R-GT-',     'R-RG-',     'RG-R-'),
        act('shelf', 'The snow shelf',      '=',         '=',         '='),
        act('bowl', 'Sheltered hollow',     '@',         '@',         '@'),
        act('twin', 'Twin lips',            '^^',        '^^T-',      '^^TG-'),
        act('rush', 'Powder rush',          '+',         '+',         '+'),
        act('summit', 'Summit dash',        't-GT*',     'tG-TT*',    'tGt-TR*') ] },
    // The coast waits, then goes: crabs that scuttle and settle, tide channels, sea rocks.
    coast: { signature: 'Tide line', souvenir: 'Pearl shell', rosettes: ['P', '=', '*'], acts: [
        act('crabs', 'Crab beach',          'C-C-',      'C-CT-',     'CT-C-'),
        act('dunes', 'The dunes',           '/T\\G-',    '/TT\\G-',   '/TtT\\G-'),
        act('rocks', 'Tide rocks',          'PP-',       'PPP-',      'PPPP-'),
        act('pier', 'The old pier',         '=',         '=',         '='),
        act('bowl', 'Beach hut',            '@',         '@',         '@'),
        act('race', 'Tide race',            'CG-',       'CGU-',      'GCU-GC-'),
        act('scatter', 'Driftwood scatter', '+',         '+',         '+'),
        act('sunset', 'Sunset run',         'T-CT*',     'TCt-T*',    'TCtG-tT*') ] },
    // Mosswood bounces and ducks: mushrooms in chains, low boughs, logs and a brook.
    forest: { signature: 'Mushroom ring', souvenir: 'Canopy acorn', rosettes: ['M', '=', '*'], acts: [
        act('ring', 'Mushroom ring',        'M-T-',      'MM-T-',     'MM-TT-'),
        act('moss', 'Hanging moss',         '/UT-U|',    '/UT-UT|',   '/TUT-UT|'),
        act('brook', 'The brook',           'G-TT-',     'GT-G-',     'GTG-'),
        act('canopy', 'The canopy',         '=',         '=',         '='),
        act('bowl', 'Fern hollow',          '@',         '@',         '@'),
        act('bounce', 'Mushroom run',       'MMM',       'MMMT-',     'MMMTT-'),
        act('oak', 'Fallen oak',            '+',         '+',         '+'),
        act('clearing', 'Into the clearing','B-TU*',     'BUT-T*',    'BTUt-GT*') ] },
    // Ember keeps a beat: crystals rise in time, columns to climb, vents that lift.
    ember: { signature: 'Crystal beat', souvenir: 'Ember prism', rosettes: ['S', 'M', '*'], acts: [
        act('beat', 'First crystals',       'T-T-',      'T-TT-',     'TT-TT-'),
        act('stairs', 'Basalt stairs',      'SS',        'SSS',       'SSS'),
        act('fissure', 'Glowing ground',    'G-T-',      'GT-G-',     'GTG-'),
        act('vents', 'Warm vents',          'MM',        'MMT-',      'MMMt-'),
        act('bowl', 'Quiet ledge',          '@',         '@',         '@'),
        act('pulse', 'Crystal beat',        'TTT-G-',    'TTT-tG-',   'TTTT-tG-'),
        act('glow', 'Crystal glow',         '+',         '+',         '+'),
        act('ridge', 'Over the ridge',      'U-TT*',     'UTT-G*',    'UTTG-tT*') ] }
});

// What a leap can do, from the same numbers the dogs run on.
const LeapRoom = {
    dogs() { return typeof DOG_BODIES === 'undefined' ? [] : Object.values(DOG_BODIES).filter(body => !body.fixed); },
    scale() { return CONFIG.CHARACTER.DISPLAY_SIZE / 512; },
    // How high paws rise, for one dog.
    rise(body, momentum = 1) { const speed = CONFIG.PHYSICS.JUMP_VELOCITY * DogBody.leap(body, momentum); return speed * speed / (2 * CONFIG.PHYSICS.GRAVITY); },
    // The least any dog can do: the lowest leap and the longest body.
    least(momentum = 1) {
        const dogs = LeapRoom.dogs();
        return { rise: Math.min(...dogs.map(body => LeapRoom.rise(body, momentum))),
            length: Math.max(...dogs.map(body => DogBody.bounds(body, EQUAL_PET_GAMEPLAY_BODY.bounds).w)) * LeapRoom.scale() };
    },
    average() { return LeapRoom.rise(DogBody.average); },
    // Seconds of a leap spent with paws above a height.
    above(rise, height) { return rise <= height ? 0 : 2 * Math.sqrt(2 * (rise - height) / CONFIG.PHYSICS.GRAVITY); },
    // What is drawn is a little bigger than what can be bumped, in the player's favour: paws
    // may brush the top of a fence (it rattles) and the very edges never count.
    TOP: 26, SIDE: 16, WET: 22,
    grace(h) { return Math.min(LeapRoom.TOP, h * .2); },
    paws(h) { return h - LeapRoom.grace(h) - 7; }, // paw height that clears a drawn height
    // Seconds of take-off timing that clear an obstacle closing at `speed`.
    room(dog, speed, h, w) { return LeapRoom.above(dog.rise, LeapRoom.paws(h)) - (w - 2 * LeapRoom.SIDE + dog.length) / speed; },
    // The tallest, then widest, version of a kind that still leaves `room` seconds.
    fit(kind, dog, speed, room, grown = 1) {
        const spec = TRAIL_KINDS[kind], clamp = (value, [lo, hi]) => Math.max(lo, Math.min(hi, value));
        if (spec.round) {
            let lo = spec.round[0], hi = lo + (spec.round[1] - lo) * grown;
            if (LeapRoom.room(dog, speed, hi, hi) >= room) return { w: Math.round(hi), h: Math.round(hi) };
            for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (LeapRoom.room(dog, speed, mid, mid) >= room) lo = mid; else hi = mid; }
            return { w: Math.round(lo), h: Math.round(lo) };
        }
        const wide = h => speed * (LeapRoom.above(dog.rise, LeapRoom.paws(h)) - room) + 2 * LeapRoom.SIDE - dog.length;
        if (spec.broad) { const h = spec.h[0] + (spec.h[1] - spec.h[0]) * .5; return { h: Math.round(h), w: Math.round(clamp(wide(h), spec.w)) }; }
        const time = room + (spec.w[0] - 2 * LeapRoom.SIDE + dog.length) / speed;
        const h = clamp(dog.rise - CONFIG.PHYSICS.GRAVITY * time * time / 8 + LeapRoom.TOP + 7, [spec.h[0], spec.h[0] + (spec.h[1] - spec.h[0]) * grown]);
        return { h: Math.round(h), w: Math.round(clamp(wide(h), spec.w)) };
    }
};

// Turns a score into a course. Mixed into Course for layout revision 5.
const FittedCourse = {
    // Running speed belongs to the place, not to the clock: a bump or a burst of Super Paws
    // never changes how fast the next stretch is run.
    paceAt(distance) { const [from, to] = this.mode.speed; return from + (to - from) * Math.max(0, Math.min(1, distance / this.length)); },
    // Distance reached after t seconds of undisturbed running, and back.
    distanceAt(t) { const [from, to] = this.mode.speed, k = 60 * (to - from) / this.length; return 60 * from / k * (Math.exp(k * t) - 1); },

    buildFitted(track, difficulty) {
        const key = Object.keys(CONFIG.DIFFICULTY).find(name => CONFIG.DIFFICULTY[name] === difficulty) || 'EASY';
        const score = TRAIL_SCORES[track.id], skin = TRAIL_SKINS[track.id], mode = TRAIL_MODES[key];
        Object.assign(this, { track, fitted: true, modeKey: key, mode, skin, version: 3, layoutId: `${track.id}-v3-recovery-${TRAIL_LAYOUT_REVISION}`,
            journey: { ...JOURNEYS[track.id], signature: score.signature, souvenir: score.souvenir }, unit: difficulty.INITIAL_SPEED * 60,
            obstacles: [], pickups: [], surfaces: [], platforms: [], landmarks: [], routeGates: [], recoveryZones: [], warnings: [], powerMoments: [],
            bowls: [], phrases: {}, activeRoute: 'main', routeHistory: [], events: [], lastDynamicDistance: 0, lastDynamicTime: 0 });
        const plan = this.planScore(score, key, mode);
        const [from, to] = mode.speed;
        this.length = 60 * (to - from) * plan.end / Math.log(to / from);
        this.raiseGround(plan);
        this.beats = plan.acts.map((item, index) => ({ id: item.id, at: item.from, label: item.name, name: item.name, index, x: index ? this.distanceAt(item.from) : 0,
            intent: { warning: { cue: '', minSeconds: 1.8 } }, recovery: { until: item.to, exit: index === plan.acts.length - 1 ? 'finish' : 'main' }, primitives: [] }));
        this.beatById = Object.fromEntries(this.beats.map(beat => [beat.id, beat]));
        this.sections = this.beats.map(beat => ({ x: beat.x, name: beat.label, index: beat.index, beatId: beat.id }));
        this.practiceSections = this.sections.slice(1).map((section, i) => ({ id: `${track.id}-section-${section.index}`, sectionIndex: section.index, title: section.name,
            entryX: Math.max(0, section.x - this.unit * .8), exitX: Math.min(this.length, (this.sections[i + 2]?.x || this.length) + this.unit * .35) }));
        for (const item of plan.items) this.place(item);
        this.obstacles.sort((a, b) => a.meetX - b.meetX);
        this.obstacles.forEach((item, index) => { item.id = `${track.id}:${item.beatId}:${index}`; item.originX = item.meetX; item.worldX = item.meetX; item.baseHeight = item.height; item.baseWidth = item.width; item.baseY = this.groundAt(item.worldX); });
        this.pickups.sort((a, b) => a.worldX - b.worldX);
        this.totalTreats = this.pickups.filter(item => item.type === 'treat').length;
        this.moveFitted(0);
    },

    // Letters to times. Everything is placed by the moment the dog is over it.
    planScore(score, key, mode) {
        const items = [], acts = [], ground = [[0, 0]], mix = ([a, b], p) => a + (b - a) * p;
        const total = score.acts.reduce((sum, item) => sum + item[key].length, 0);
        let t = 3.3, level = 0, done = 0, tall = 0;
        for (const part of score.acts) {
            const letters = part[key], from = t;
            for (let i = 0; i < letters.length; i++, done++) {
                const letter = letters[i], p = done / total, slot = mix(mode.slot, p), room = mix(mode.room, p);
                const item = { letter, t, slot, room, p, act: part.id, first: acts.length === 0 && !items.some(other => !'-@/\\|'.includes(other.letter)) };
                let run = 1; while (letters[i + run] === letter) run++;
                if (letter === '/' ) { const to = level + 84; ground.push([t - slot * .55, level], [t + slot * .25, to]); level = to; items.push(item); t += slot; }
                else if (letter === '\\') { ground.push([t - slot * .45, level], [t + slot * .3, 0]); level = 0; items.push(item); t += slot * .95; }
                else if (letter === '|') { ground.push([t, level], [t, 0]); level = 0; items.push(item); t += slot * 1.05 + .35; }
                else if (letter === '-') { items.push(item); t += slot * .86; }
                else if (letter === '@') { items.push(item); t += slot * 1.25; }
                else if (letter === '^') {
                    // The ramp throws the dog for about a second and a half. A second ramp follows straight on.
                    item.lip = t; items.push(item);
                    t = item.lip + (letters[i + 1] === '^' ? 2.5 : 1.55 + .84 + mode.land * .8);
                } else if (letter === 'M') {
                    item.index = 0; while (letters[i - item.index - 1] === 'M') item.index++;
                    item.last = run === 1; items.push(item);
                    t += item.last ? 1.5 + .84 + mode.land * .8 : 1.405;
                } else if (letter === '=') {
                    item.lip = t; item.level = level; items.push(item);
                    const flight = this.flightBack(), hop = Math.max(slot, 1.62) + .06, count = mode.step === 3 ? 4 : 3;
                    item.segments = [[item.lip + .26, item.lip + 1.42 + .5 + mode.land * .55]];
                    for (let k = 1; k < count; k++) { const start = item.segments.at(-1)[1] + flight - room - .02; item.segments.push([start, start + hop - flight + room + (k === count - 1 ? .25 : 0)]); }
                    item.end = item.segments.at(-1)[1]; t = item.end + 1.3 + .84 + mode.land * .25;
                } else if (letter === 'S') {
                    item.times = []; const pace = Math.max(slot, 1.6);
                    for (let k = 0; k < run; k++) item.times.push(t + k * pace);
                    item.end = item.times.at(-1) + pace * .94; item.rise = run === 1 ? 118 : run === 2 ? mode.steps + 14 : mode.steps; item.level = level; items.push(item);
                    t = item.end + 1.38 + .84 + mode.land * .25; i += run - 1; done += run - 1;
                } else if (letter === 'P') {
                    const pace = Math.max(slot, 1.66), flight = this.flightBack(); item.times = [];
                    for (let k = 0; k < run; k++) item.times.push(t + k * pace);
                    item.stone = pace - flight + room; item.gap = flight - room; item.level = level; items.push(item);
                    t = item.times.at(-1) + pace + slot; i += run - 1; done += run - 1;
                } else if (letter === '+') {
                    item.clusters = 4; items.push(item); t += 8.5;
                } else {
                    // One tall, one wide: the same leap, asked two ways.
                    item.grown = tall++ % 2 ? .6 + .35 * p : .86 + .14 * p;
                    items.push(item); t += slot;
                }
            }
            acts.push({ id: part.id, name: part.name, from, to: t });
        }
        // Three rosettes to a trail, each at the top of a leap or kick the player has to choose.
        for (const letter of score.rosettes) { const found = items.filter(item => item.letter === letter && (letter !== 'M' || item.last)); (letter === 'M' ? found.at(-1) : found[0]).rosette = true; }
        // The last leap carries the dog through the gate.
        const last = items.at(-1), end = last.letter === '*' ? last.t + .3 : t;
        return { items, acts, ground: [...ground, [end, level]], end };
    },
    // Seconds in the air from one height back to the same height, for the dog that leaps lowest.
    flightBack() { return 2 * Math.sqrt(2 * LeapRoom.least(.93).rise / CONFIG.PHYSICS.GRAVITY); },
    raiseGround(plan) {
        this.terrain = [];
        for (const [t, h] of plan.ground) { const x = Math.min(this.length, this.distanceAt(Math.max(0, t))); if (this.terrain.length && x < this.terrain.at(-1).x) continue; this.terrain.push({ x, h }); }
    },

    place(item) {
        const { letter, t } = item, x = time => this.distanceAt(time), speed = 60 * this.paceAt(x(t)), dog = LeapRoom.least(item.slot > 1.75 ? 1 : .8);
        const beatId = item.act, grown = item.grown ?? 1, tall = LeapRoom.average(), skin = this.skin;
        const treat = (time, height, extra = {}) => { const worldX = x(time); this.addTreat({ worldX, y: 600 - (extra.base ?? this.liftAt(worldX)) - height, beatId, ...extra }); };
        const line = (from, count, gap = .17) => { for (let i = 0; i < count; i++) treat(from + i * gap, 60, { bonus: true }); };
        // Treats hang on the leap that clears the thing below them, so eating the whole arc
        // is what a leap right over the top looks like.
        const arc = (center, base, count = 3, spread = .22, extra = {}) => {
            const phrase = `${beatId}:${Math.round(center * 100)}`;
            for (let i = 0; i < count; i++) { const dt = (i - (count - 1) / 2) * spread; treat(center + dt, tall - CONFIG.PHYSICS.GRAVITY * dt * dt / 2 + 52, { base, phrase, ...extra }); }
            return phrase;
        };
        const rosette = (time, y) => this.pickups.push({ worldX: x(time), y, type: 'souvenir', collected: false, beatId, slot: this.pickups.filter(p => p.type === 'souvenir').length });
        const obstacle = (kind, size, extra = {}) => {
            const o = { type: kind, meetX: x(t), width: size.w, height: size.h, hit: false, passed: false, beatId, room: item.room, seed: Math.round(t * 10), tutorial: item.first, ...extra };
            this.obstacles.push(o); this.warnings.push({ beatId, worldX: o.meetX, kind: 'obstacle', target: o, lead: 700, cue: '', minSeconds: 1.8 }); return o;
        };
        const ramp = (lip, launchKind) => {
            const width = 156, worldX = x(lip) - width / 2, groundY = this.groundAt(worldX);
            const s = { beatId, worldX, groundY, width, used: false, kind: launchKind, velocity: -1080, kick: -1240, climb: true, lip: 40 };
            this.surfaces.push(s); this.warnings.push({ beatId, worldX, kind: 'surface', target: s, lead: 700, cue: '', minSeconds: 1.8 }); return s;
        };
        const flight = (from, kicked, base) => { // treats along a launch; the top one only for a timed kick
            const v = kicked ? 1240 : 1080, top = v / 1650;
            for (const at of [top - .34, top - .17, top + .17, top + .34]) treat(from + at, 40 + v * at - 825 * at * at + 48, { base, phrase: `${beatId}:launch:${Math.round(from * 10)}`, optional: true, bonus: true });
        };
        const base = this.liftAt(x(t));
        switch (letter) {
        case 'T': case 't': case 'B': case 'C': {
            const kind = skin[letter], size = LeapRoom.fit(kind, dog, speed, item.room, grown);
            obstacle(kind, size, { move: kind === 'crabs' ? 'scuttle' : kind === 'crystal' ? 'rise' : null });
            arc(t, base, item.first ? 5 : 3, item.first ? .17 : .22); break;
        }
        case 'R': {
            const kind = skin.R, closing = speed * (1 + this.mode.roll), size = LeapRoom.fit(kind, dog, closing, item.room, grown);
            obstacle(kind, size, { move: 'roll', roll: this.mode.roll }); arc(t, base); break;
        }
        case 'G': {
            // Only paws get wet, and the first and last few inches of a bank are dry.
            const w = Math.round(speed * (LeapRoom.above(dog.rise, 12) - item.room * .92) - 2 * LeapRoom.WET);
            obstacle(skin.G, { w: Math.max(130, w), h: 14 }, { gap: true }); arc(t, base); break;
        }
        case 'U': {
            obstacle(skin.U, { w: 104 + 26 * this.mode.step, h: 250 }, { over: 172 }); line(t - .2, 3, .2); break;
        }
        case 'o': arc(t, base, 5, .17, { optional: true, bonus: true }); break;
        case '*': arc(t, base, 4, .2, { optional: true, bonus: true }); rosette(t, 600 - base - tall - 66); break;
        case '-': line(t - .25, 4); break;
        case '/': line(t + .02, 3); break;
        case '\\': line(t - .3, 4); break;
        case '|': {
            // Leaping off the edge flies further than any leap from the flat.
            const edge = t - .04, h = this.liftAt(x(t) - 6);
            for (const at of [.24, .42, .6, .78, .96]) treat(edge + at, 960 * at - 825 * at * at + 48, { base: h, phrase: `${beatId}:rim`, optional: true, bonus: true });
            if (item.rosette) rosette(edge + .6, 600 - h - tall - 66);
            break;
        }
        case '@': this.bowls.push({ worldX: x(t + .1), beatId, reached: false }); line(t - .7, 3); line(t + .4, 4); break;
        case '^': ramp(item.lip, skin.ramp); flight(item.lip, false, base); if (item.rosette) rosette(item.lip + .75, 600 - base - 596); break;
        case 'M': {
            const worldX = x(t), s = { beatId, worldX, groundY: this.groundAt(worldX), width: 168, used: false, kind: skin.spring, velocity: -1080, kick: -1240, triggerRadius: 84 };
            this.surfaces.push(s); this.warnings.push({ beatId, worldX, kind: 'surface', target: s, lead: 700, cue: '', minSeconds: 1.8 });
            for (const at of [.32, .49, .82, .99]) treat(t - .1 + at, 1080 * at - 825 * at * at + 48, { base, phrase: `${beatId}:bounce:${item.index}`, optional: true, bonus: true });
            if (item.rosette) rosette(t + .68, 600 - base - 552); break;
        }
        case '=': {
            const top = 600 - base - 150; ramp(item.lip, skin.ramp); flight(item.lip, false, base);
            item.segments.forEach(([a, b], segmentIndex) => {
                this.platforms.push({ beatId, worldStart: x(a), worldEnd: x(b), y: top, style: skin.ledge, segmentIndex });
                if (!segmentIndex) return;
                const mid = (item.segments[segmentIndex - 1][1] + a) / 2;
                arc(mid, base + 150, 3, .22, { optional: true });
                if (segmentIndex === item.segments.length - 1 && item.rosette) rosette(mid, top - tall - 66);
                else for (const at of [.45, .6]) treat(a + (b - a) * at, 60, { base: base + 150, optional: true, bonus: true });
            });
            const half = (item.lip + item.end) / 2; line(half - .2, 3); break;
        }
        case 'S': {
            item.times.forEach((at, i) => {
                const start = x(at), stop = i === item.times.length - 1 ? x(item.end) : x(item.times[i + 1]), lift = item.rise * (i + 1);
                this.platforms.push({ beatId, worldStart: start, worldEnd: stop, y: 600 - base - lift, base: 600 - base, style: 'step', kind: skin.S, front: item.rise, segmentIndex: i, count: item.times.length });
                arc(at - .04, base + lift - item.rise, 3, .2, { optional: true });
            });
            const lift = base + item.rise * item.times.length;
            for (const dt of [.24, .44, .64, .84]) treat(item.end - .04 + dt, 960 * dt - 825 * dt * dt + 48, { base: lift, phrase: `${beatId}:off`, optional: true, bonus: true });
            if (item.rosette) rosette(item.end - .04 + .54, 600 - lift - tall - 66);
            break;
        }
        case 'P': {
            const top = 58, end = item.times.at(-1) + item.stone;
            for (const [i, at] of item.times.entries()) {
                this.platforms.push({ beatId, worldStart: x(at), worldEnd: x(at + item.stone), y: 600 - base - top, base: 600 - base, style: 'step', kind: skin.P, front: top, segmentIndex: i, count: item.times.length, stone: true });
                arc(i ? (item.times[i - 1] + item.stone + at) / 2 : at - .2, base + (i ? top : 0), 3, .22);
            }
            arc(end + item.gap / 2, base + top, 3, .22);
            if (item.rosette) rosette(end + item.gap / 2, 600 - base - top - tall - 70);
            const from = x(item.times[0]) - speed * .34, to = x(end + item.gap) - 8;
            this.obstacles.push({ type: skin.G, meetX: (from + to) / 2, width: to - from, height: 14, gap: true, crossing: true, hit: false, passed: false, beatId, room: item.room, seed: 3 });
            break;
        }
        case '+': {
            const power = { worldX: x(t), y: 600 - base - 66, type: 'star', collected: false, beatId, powerMoment: true, powerCue: 'SUPER PAWS' };
            this.pickups.push(power); this.powerMoments.push(power);
            for (let k = 1; k <= item.clusters; k++) {
                const at = t + 1.7 * k, last = k === item.clusters, count = last ? 1 : 2 + Number(this.mode.step > 1 && k % 2 === 0);
                const pace = 60 * this.paceAt(x(at));
                for (let j = 0; j < count; j++) {
                    const size = last ? LeapRoom.fit(TRAIL_KINDS[skin.big] ? skin.big : 'hay', dog, pace, item.room + .05) : { w: 66 + 6 * (j % 2), h: 66 + 8 * ((j + k) % 2) };
                    const o = obstacle(last ? skin.big : skin.smash, size, { smash: true, meetX: x(at + (j - (count - 1) / 2) * .16), seed: k * 7 + j });
                    if (skin.smash === 'tumbleweed' && !last) o.sway = j;
                }
                if (!last) line(at + .62, 3, .16);
                // Run through it, or leap for these: with Super Paws both are good.
                if (k > 1 && !last) arc(at, base, 3, .22, { optional: true, bonus: true });
            }
            break;
        }
        }
    },
    addTreat({ worldX, y, beatId, phrase, optional = false, bonus = false }) {
        const item = { worldX, y, type: 'treat', collected: false, beatId, phrase, optional, bonus };
        this.pickups.push(item);
        if (phrase) (this.phrases[phrase] ||= { id: phrase, optional, pickups: [], completed: false }).pickups.push(item);
    },

    // Where moving things are when the dog is `distance` along. Nothing here reads a clock.
    moveFitted(distance) {
        for (const o of this.obstacles) {
            if (o.hit) continue;
            const ahead = o.meetX - distance, clamp = v => Math.max(0, Math.min(1, v));
            if (o.move === 'roll') {
                o.worldX = o.meetX + o.roll * ahead;
                if (o.type === 'snowball') { const size = .55 + .45 * clamp(1 - (ahead - 420) / 700); o.width = o.baseWidth * size; o.height = o.baseHeight * size; }
                o.rotation = (o.roll * ahead) / Math.max(20, o.width / 2);
                const hop = o.type === 'tumbleweed' ? Math.abs(Math.sin(ahead / 150)) * 34 * clamp((ahead - 380) / 260) : 0;
                o.baseY = this.groundAt(o.worldX) - hop;
            } else if (o.move === 'scuttle') {
                // Crabs run to and fro while there is time to watch, then settle.
                o.worldX = o.meetX + Math.sin(ahead / 95) * 52 * clamp((ahead - 430) / 260); o.settled = ahead < 430;
            } else if (o.move === 'rise') {
                const pace = 60 * this.paceAt(o.meetX), up = clamp((1.95 - ahead / pace) / .34), ease = 1 + 2.2 * Math.pow(up - 1, 3) + 1.2 * Math.pow(up - 1, 2);
                if (o.smash) continue;
                o.grown = up; o.height = o.baseHeight * (.14 + .86 * (up >= 1 ? 1 : Math.max(0, ease)));
                if (up > 0 && !o.rang) { o.rang = true; this.pushEvent({ kind: 'rise', obstacleId: o.id, worldX: o.worldX, order: this.obstacles.filter(other => other.move === 'rise' && other.meetX < o.meetX).length }); }
            }
        }
    },
    updateFitted(dt, distance, time) {
        this.moveFitted(distance);
        for (const surface of this.surfaces) {
            if (surface.used && surface.usedAt === undefined) surface.usedAt = time;
            surface.compression = surface.used ? Math.max(0, 1 - (time - surface.usedAt) / .22) : 0;
            surface.rebound = surface.used ? Math.max(0, 1 - (time - surface.usedAt) / .65) : 0;
        }
        this.lastDynamicDistance = distance; this.lastDynamicTime = time;
    },
    // The face of a step the dog has run into, if its paws are below the top.
    faceAt(from, to, pawY) { return this.platforms.find(p => p.front && from < p.worldStart && to >= p.worldStart && pawY > p.y + 14 && pawY <= p.y + p.front + 60) || null; }
};
if (typeof Course !== 'undefined') Object.assign(Course.prototype, FittedCourse);
if (typeof module !== 'undefined') module.exports = { TRAIL_SCORES, TRAIL_MODES, TRAIL_KINDS, TRAIL_SKINS };
