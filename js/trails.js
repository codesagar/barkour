// The five trails as they are run today (layout "recovery-5"): courses fitted to the leap.
//
// Every obstacle used to be drawn at a size and then checked for whether a dog could
// clear it, so most of a leap went to waste above a knee-high fence. Here it is the other
// way round. A trail is written as a score, one letter per leap, and says how much room the
// player should have; the size of each fence, creek or tumbleweed is worked out from the
// real leap of the dog that is running and its real speed at that spot. Neet leaps higher
// than Buddy, so Neet's fences are taller, and both have the same time to press.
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
//   =    up to the high ledges                     +  Super Paws and things to run through
//   W    the big one: a launch over a giant. Trailblazer's needs the kick.
//   o    treats in the air, nothing to clear       *  the same, on the way through the gate
//   -    a rest    . a short one    / the trail climbs    \ it eases down    | it drops away
//   @    the water bowl: a rest, a drink, and the place to carry on from

const TRAIL_LAYOUT_REVISION = 5;

// What changes from one mode to the next, besides the score itself.
//   speed  running speed at the start and at the finish (60ths of a second, like CONFIG)
//   slot   seconds from leap to leap, first act to last
//   room   seconds of clean take-off timing left to the dog, first act to last
const TRAIL_MODES = Object.freeze({
    EASY:   Object.freeze({ speed: [6, 7.1], slot: [1.98, 1.76], room: [.42, .30], roll: .24, land: 1.00, step: 1, steps: 74, hearts: 3 }),
    MEDIUM: Object.freeze({ speed: [7, 8.3], slot: [1.78, 1.62], room: [.35, .25], roll: .28, land: .74, step: 2, steps: 82, hearts: 3 }),
    HARD:   Object.freeze({ speed: [8, 9.4], slot: [1.56, 1.46], room: [.30, .20], roll: .30, land: .56, step: 3, steps: 88, hearts: 3 })
});

// What stands on each trail. `h` and `w` are the smallest and largest that still look right.
const TRAIL_KINDS = Object.freeze({
    fence: { h: [84, 200], w: [58, 210] }, saguaro: { h: [104, 212], w: [62, 190] }, hay: { h: [84, 104], w: [120, 330], broad: true },
    snowwall: { h: [84, 202], w: [64, 210] }, sapling: { h: [104, 212], w: [62, 190] }, snowbank: { h: [78, 100], w: [120, 340], broad: true },
    groyne: { h: [84, 200], w: [60, 210] }, driftpile: { h: [90, 200], w: [76, 210] }, crabs: { h: [104, 150], w: [130, 330], dome: true },
    stump: { h: [84, 196], w: [72, 210] }, rootwall: { h: [94, 206], w: [70, 200] }, logpile: { h: [80, 104], w: [120, 330], broad: true },
    crystal: { h: [90, 214], w: [66, 200] }, basalt: { h: [88, 202], w: [74, 200] }, cinders: { h: [70, 92], w: [120, 330], broad: true },
    tumbleweed: { round: [76, 168] }, snowball: { round: [80, 172] }
});
const TRAIL_SKINS = Object.freeze({
    texas:  { T: 'fence', t: 'saguaro', B: 'hay', C: 'hay', G: 'wash', R: 'tumbleweed', U: 'mesquite', S: 'mesa', P: 'sandstone', ramp: 'log-ramp', ledge: 'log-ledge', spring: 'spring', smash: 'tumbleweed', giant: 'haymound' },
    alpine: { T: 'snowwall', t: 'sapling', B: 'snowbank', C: 'snowbank', G: 'melt', R: 'snowball', U: 'snowbough', S: 'snowblock', P: 'icestone', ramp: 'snow-ramp', ledge: 'snow-shelf', spring: 'spring', smash: 'snowpile', giant: 'snowdog' },
    coast:  { T: 'groyne', t: 'driftpile', B: 'crabs', C: 'crabs', G: 'tide', R: 'tumbleweed', U: 'driftarch', S: 'searock', P: 'searock', ramp: 'sand-ramp', ledge: 'pier', spring: 'spring', smash: 'driftwood', giant: 'sandcastle' },
    forest: { T: 'stump', t: 'rootwall', B: 'logpile', C: 'logpile', G: 'brook', R: 'tumbleweed', U: 'bough', S: 'mosslog', P: 'mosslog', ramp: 'log-ramp', ledge: 'canopy', spring: 'spring', smash: 'log', giant: 'oldoak' },
    ember:  { T: 'crystal', t: 'basalt', B: 'cinders', C: 'cinders', G: 'fissure', R: 'tumbleweed', U: 'stonearch', S: 'column', P: 'column', ramp: 'log-ramp', ledge: 'log-ledge', spring: 'vent', smash: 'crystal', giant: 'geode' }
});
// The giants, as [height, width]: the launch flies over the first two by itself, and only a
// kicked one clears the third.
const TRAIL_GIANTS = Object.freeze({ EASY: [236, 380], MEDIUM: [262, 430], HARD: [392, 470] });

// The scores. An act is a place on the trail, with one line for each mode. `ledges` says how
// high each ledge stands, and how the dog gets up there; `rush` is what Super Paws goes
// through: s small things, S one at full size, X the biggest, on beats that change length
// from the first to the second number of seconds.
const act = (id, name, EASY, MEDIUM, HARD) => Object.freeze({ id, name, EASY, MEDIUM, HARD });
const TRAIL_SCORES = Object.freeze({
    // Texas gallops: fences in twos and threes, tumbleweeds, ledges that climb, a harvest to fly over.
    texas: { signature: 'Fence line', souvenir: 'Canyon rosette', rosettes: ['|', '=', 'W'],
        ledges: { up: 'ramp', tops: [150, 188, 226], more: [150, 184, 218, 250] },
        rush: { EASY: 'ssSsSX', MEDIUM: 'ssSsSSX', HARD: 'sSsSSsSX', beat: [1, .54] }, acts: [
        act('fences', 'First fences',       'T-t-',      'T-Tt-',     'Tt-TT-'),
        act('bench', 'Tumbleweed bench',    '/R-R|',     '/R-RR|',    '/RtR-R|'),
        act('creek', 'The creek',           'G-TG-',     'GT-G-',     'GTG-'),
        act('ledges', 'Canyon ledges',      '=',         '=',         '='),
        act('bowl', 'Shady rest',           '@',         '@',         '@'),
        act('hay', 'Hay meadow',            'B-SS',      'BT-SS',     'BTB-SS'),
        act('stampede', 'Tailwind',         '+',         '+',         '+'),
        act('home', 'Golden-hour home run', 'T-tW*',     'TtT-W*',    'TtTG.tW*') ] },
    // Alpine flies: powder lips, walls of snow, a shelf that steps down like a ski jump.
    alpine: { signature: 'Powder flight', souvenir: 'Summit snowflake', rosettes: ['^', '=', 'W'],
        ledges: { up: 'ramp', tops: [236, 192, 148], more: [240, 206, 172, 138] },
        rush: { EASY: 'ss.SS.X', MEDIUM: 'ss.SS.sSX', HARD: 'ss.SS.SS.SX', beat: [.66, .62] }, acts: [
        act('lip', 'Powder lip',            '^T-',       '^TT-',      '^TT-'),
        act('walls', 'Snow walls',          '/T-tT|',    '/TT-t|',    '/TTt-T|'),
        act('chute', 'Snowball run',        'R-GT-',     'R-RG-',     'RG-RR-'),
        act('bowl', 'Sheltered hollow',     '@',         '@',         '@'),
        act('twin', 'Twin lips',            't-^^T',     'T-^^T-',    'Tt-^^TG-'),
        act('shelf', 'The snow shelf',      '=',         '=',         '='),
        act('rush', 'Powder rush',          '+',         '+',         '+'),
        act('summit', 'Summit dash',        't-GW*',     'tG-TW*',    'tGT.RW*') ] },
    // The coast waits, then goes: piles of crabs, tide channels, sea rocks, a dive off the pier.
    coast: { signature: 'Tide line', souvenir: 'Pearl shell', rosettes: ['P', '=', 'W'],
        ledges: { up: 'ramp', tops: [150, 150, 150], more: [150, 176, 150, 176], dive: true },
        rush: { EASY: 'sss.S.X', MEDIUM: 'sss.S.sssX', HARD: 'sss.S.sss.SSX', beat: [.6, .56] }, acts: [
        act('crabs', 'Crab beach',          'C-C-',      'C-CT-',     'CT-C-'),
        act('dunes', 'The dunes',           '/T\\G-',    '/Tt\\G-',   '/TtT\\G-'),
        act('rocks', 'Tide rocks',          'PP-',       'PPP-',      'PPPP-'),
        act('bowl', 'Beach hut',            '@',         '@',         '@'),
        act('race', 'Tide race',            'tG-U',      'CGU-',      'GCU-GC-'),
        act('pier', 'The old pier',         '=',         '=',         '='),
        act('scatter', 'Driftwood scatter', '+',         '+',         '+'),
        act('sunset', 'Sunset run',         'T-CW*',     'TCt-W*',    'TCtG.TW*') ] },
    // Mosswood bounces and ducks: mushrooms in chains, low boughs, a brook, a bounce up to the canopy.
    forest: { signature: 'Mushroom ring', souvenir: 'Canopy acorn', rosettes: ['M', '=', 'W'],
        ledges: { up: 'spring', tops: [150, 204, 162], more: [150, 200, 160, 210] },
        rush: { EASY: 'S.sss.SX', MEDIUM: 'S.sss.SS.X', HARD: 'S.sss.S.sss.SX', beat: [.62, .56] }, acts: [
        act('ring', 'Mushroom ring',        'M-T-',      'MM-T-',     'MM-TT-'),
        act('moss', 'Hanging moss',         '/UT-U|',    '/UT-Ut|',   '/TUT-Ut|'),
        act('brook', 'The brook',           'G-Tt-',     'GT-G-',     'GTG-'),
        act('canopy', 'The canopy',         '=',         '=',         '='),
        act('bowl', 'Fern hollow',          '@',         '@',         '@'),
        act('bounce', 'Mushroom run',       'T-MMM-T',   'T-MMMT-',   'TtMMMT-'),
        act('oak', 'Fallen logs',           '+',         '+',         '+'),
        act('clearing', 'Into the clearing','B-UW*',     'BUt-W*',    'BTUt.GW*') ] },
    // Ember keeps a beat: crystals rise in time, columns to climb, vents that lift.
    ember: { signature: 'Crystal beat', souvenir: 'Ember prism', rosettes: ['S', 'M', 'W'],
        rush: { EASY: 'sSsSsX', MEDIUM: 'sSsSsSX', HARD: 'sSsSsSSX', beat: [.74, .56] }, acts: [
        act('beat', 'First crystals',       'T-T-',      'T-TT-',     'TT-TT-'),
        act('stairs', 'Basalt stairs',      'SS',        'SSS',       'SSS'),
        act('fissure', 'Glowing ground',    'G-t-',      'Gt-G-',     'GtG-'),
        act('vents', 'Warm vents',          'MM',        'MMT-',      'MMMt-'),
        act('bowl', 'Quiet ledge',          '@',         '@',         '@'),
        act('pulse', 'Crystal beat',        'TTT-Gt-',   'TTT-tG-',   'TTTT-tG-'),
        act('glow', 'Crystal glow',         '+',         '+',         '+'),
        act('ridge', 'Over the ridge',      'U-TW*',     'UTT-W*',    'UTTG.tW*') ] }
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
    // The same for one dog, with where its body begins and ends around its paws.
    of(body, momentum = 1) {
        if (!body || body.fixed) return { ...LeapRoom.least(momentum), back: -60, front: 60, plant: .26 };
        const box = DogBody.bounds(body, EQUAL_PET_GAMEPLAY_BODY.bounds), root = EQUAL_PET_GAMEPLAY_BODY.pawRoot.x, k = LeapRoom.scale();
        return { rise: LeapRoom.rise(body, momentum), length: box.w * k, back: (box.x - root) * k, front: (box.x + box.w - root) * k, plant: DogBody.plantTime(body, momentum) };
    },
    average() { return LeapRoom.rise(DogBody.average); },
    // Seconds of a leap spent with paws above a height.
    above(rise, height) { return rise <= height ? 0 : 2 * Math.sqrt(2 * (rise - height) / CONFIG.PHYSICS.GRAVITY); },
    // What is drawn is a little bigger than what can be bumped, in the player's favour: paws
    // may brush the top of a fence (it rattles) and the very edges never count.
    TOP: 26, SIDE: 16, DRY: 20,
    grace(h) { return Math.min(LeapRoom.TOP, h * .2); },
    paws(h) { return h - LeapRoom.grace(h) - 7; }, // paw height that clears a drawn height
    // Seconds of take-off timing that clear an obstacle closing at `speed`.
    room(dog, speed, h, w) { return LeapRoom.above(dog.rise, LeapRoom.paws(h)) - (w - 2 * LeapRoom.SIDE + dog.length) / speed; },
    // A dome, as the giants and the piles of crabs are: how high paws have to be this far from its middle.
    dome(h, w, dx) { const over = 1 - (2 * dx / w) ** 2; return over <= 0 ? 0 : LeapRoom.paws(h) * over; },
    // From where a dog can leave the ground and clear something closing at `speed`: the nearest
    // and the furthest its paws can be from the middle of it. `high(dx)` is the height to beat.
    clears(dog, speed, half, high, step = 1 / 120) {
        const v = Math.sqrt(2 * CONFIG.PHYSICS.GRAVITY * dog.rise), air = 2 * v / CONFIG.PHYSICS.GRAVITY; let near = null, far = null;
        for (let s = 0; s < speed * air + half; s += speed * step) {
            let clear = true;
            for (let t = 0; t <= air + 1e-9 && clear; t += 1 / 90) {
                const lo = speed * t - s + dog.back, hi = lo + dog.front - dog.back; if (hi <= -half || lo >= half) continue;
                clear = v * t - CONFIG.PHYSICS.GRAVITY * t * t / 2 > high(Math.max(lo, Math.min(hi, 0)));
            }
            // Coming down before it is no good either: the dog has to land beyond.
            if (clear && speed * air - s + dog.back < half) clear = false;
            if (clear) { near ??= s; far = s; } else if (near !== null) break;
        }
        return near === null ? null : [near, far];
    },
    // The tallest, then widest, version of a kind that still leaves `room` seconds.
    fit(kind, dog, speed, room, grown = 1) {
        // The sizes in TRAIL_KINDS suit Buddy's leap; a dog that leaps higher gets more of each.
        const kinds = TRAIL_KINDS[kind], more = Math.max(1, dog.rise / 262), spec = { ...kinds, h: kinds.h?.map((h, i) => i ? h * more : h) }, clamp = (value, [lo, hi]) => Math.max(lo, Math.min(hi, value));
        if (spec.dome) {
            const h = Math.round(spec.h[0] + (spec.h[1] - spec.h[0]) * grown); let [lo, hi] = spec.w;
            for (let i = 0; i < 9; i++) { const w = (lo + hi) / 2, range = LeapRoom.clears(dog, speed, w / 2, dx => LeapRoom.dome(h, w, dx)); if (range && (range[1] - range[0]) / speed >= room) lo = w; else hi = w; }
            return { w: Math.round(lo), h };
        }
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

    buildFitted(track, difficulty, body = null) {
        const key = Object.keys(CONFIG.DIFFICULTY).find(name => CONFIG.DIFFICULTY[name] === difficulty) || 'EASY';
        const score = TRAIL_SCORES[track.id], skin = TRAIL_SKINS[track.id], mode = TRAIL_MODES[key];
        Object.assign(this, { track, fitted: true, modeKey: key, mode, skin, body, score, version: 3, layoutId: `${track.id}-v3-recovery-${TRAIL_LAYOUT_REVISION}`,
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
        const own = LeapRoom.of(this.body), air = LeapRoom.above(own.rise, 0); let landed = -9;
        let t = 3.3, level = 0, done = 0, tall = 0;
        for (const part of score.acts) {
            const letters = part[key], from = t;
            for (let i = 0; i < letters.length; i++, done++) {
                const letter = letters[i], p = done / total, slot = mix(mode.slot, p), room = mix(mode.room, p);
                const item = { letter, t, slot, room, p, act: part.id, first: acts.length === 0 && !items.some(other => !'-.@/\\|'.includes(other.letter)) };
                let run = 1; while (letters[i + run] === letter) run++;
                if (letter === '/' ) { const to = level + 84; ground.push([t - slot * .55, level], [t + slot * .25, to]); level = to; items.push(item); t += slot; }
                else if (letter === '\\') { ground.push([t - slot * .45, level], [t + slot * .3, 0]); level = 0; items.push(item); t += slot * .95; }
                else if (letter === '|') { ground.push([t, level], [t, 0]); level = 0; items.push(item); t += slot * 1.05 + .35; }
                else if (letter === '-') { items.push(item); t += slot * .86; }
                else if (letter === '.') { items.push(item); t += slot * .42; }
                else if (letter === '@') { items.push(item); t += slot * 1.25; }
                else if (letter === '^') {
                    // The ramp throws the dog for about a second and a half. A second ramp follows straight on.
                    item.lip = t; items.push(item);
                    t = item.lip + (letters[i + 1] === '^' ? 2.5 : 1.55 + .84 + mode.land * .8);
                } else if (letter === 'W') {
                    item.lip = t; items.push(item); t += 1.55 + .84 + mode.land * .8;
                } else if (letter === 'M') {
                    item.index = 0; while (letters[i - item.index - 1] === 'M') item.index++;
                    item.last = run === 1; items.push(item);
                    t += item.last ? 1.5 + .84 + mode.land * .8 : 1.405;
                } else if (letter === '=') {
                    // Up onto the first ledge, then from one to the next. Each gap is the leap from
                    // this height to that one, less the time the player has to choose it in.
                    item.lip = t; item.level = level; items.push(item);
                    const { tops, more, dive } = score.ledges, high = mode.step === 3 ? more : tops, hop = Math.max(slot, 1.62) + .06;
                    item.tops = high; item.segments = [[item.lip + Math.max(.26, this.rising(1080, high[0]) + .05), item.lip + this.falling(1240, high[0]) + .05 + .5 + mode.land * .55]];
                    for (let k = 1; k < high.length; k++) {
                        const flight = this.flightBack(high[k] - high[k - 1]), start = item.segments.at(-1)[1] + flight - room - .02, last = k === high.length - 1;
                        item.segments.push([start, start + hop - flight + room + (last ? dive ? .62 : .25 : 0)]);
                    }
                    item.end = item.segments.at(-1)[1]; item.dive = Boolean(dive);
                    t = item.end + (dive ? this.falling(1060, -high.at(-1) - 40) - .1 : this.falling(960, -high.at(-1))) + .84 + mode.land * .25;
                } else if (letter === 'S') {
                    item.times = []; const pace = Math.max(slot, 1.6);
                    for (let k = 0; k < run; k++) item.times.push(t + k * pace);
                    item.end = item.times.at(-1) + pace * .94; item.rise = run === 1 ? 118 : run === 2 ? mode.steps + 14 : mode.steps; item.level = level; items.push(item);
                    t = item.end + 1.38 + .84 + mode.land * .25; i += run - 1; done += run - 1;
                } else if (letter === 'P') {
                    const pace = Math.max(slot, 1.66), flight = this.flightBack(); item.times = [];
                    for (let k = 0; k < run; k++) item.times.push(t + k * pace + (k ? .22 : 0)); // the first stone is longer: a late leap from the bank still leaves time for the next
                    item.long = k => item.stone + (k ? 0 : .22); item.stone = pace - flight + room; item.gap = flight - room; item.level = level; items.push(item);
                    t = item.times.at(-1) + pace + slot; i += run - 1; done += run - 1;
                } else if (letter === '+') {
                    const { [key]: line, beat } = score.rush, count = [...line].length; item.hits = []; let at = t + .95;
                    [...line].forEach((size, n) => { if (size !== '.') item.hits.push([size, at]); at += (beat[0] + (beat[1] - beat[0]) * n / (count - 1)) * (size === '.' ? .6 : 1); });
                    item.until = item.hits.at(-1)[1]; items.push(item); t = item.until + 1.5;
                } else {
                    // One tall, one wide: the same leap, asked two ways.
                    item.grown = tall++ % 2 ? .6 + .35 * p : .86 + .14 * p;
                    // How far the dog has got its breath back since the last leap decides how high this one goes.
                    item.breath = this.body ? DogBody.momentum(this.body, Math.max(DogBody.LEAP.plantTired, t - air / 2 - landed)) : 1; landed = t + air / 2;
                    items.push(item); t += slot;
                }
            }
            acts.push({ id: part.id, name: part.name, from, to: t });
        }
        // Three rosettes to a trail, each at the top of a leap or kick the player has to choose.
        for (const letter of score.rosettes) { const found = items.filter(item => item.letter === letter && (letter !== 'M' || item.last)); (letter === 'M' ? found.at(-1) : found[0]).rosette = true; }
        // The last leap carries the dog through the gate, coming down into the tape.
        const last = items.at(-1), end = last.letter === '*' ? last.t + .5 : t;
        return { items, acts, ground: [...ground, [end, level]], end };
    },
    // Seconds in the air for this dog, landing `up` higher than it left.
    flightBack(up = 0) { return this.falling(Math.sqrt(2 * CONFIG.PHYSICS.GRAVITY * LeapRoom.of(this.body, .93).rise), up); },
    // When something thrown up at `v` passes a height on its way up, and on its way down.
    rising(v, up) { return (v - Math.sqrt(v * v - 2 * CONFIG.PHYSICS.GRAVITY * up)) / CONFIG.PHYSICS.GRAVITY; },
    falling(v, up) { return (v + Math.sqrt(v * v - 2 * CONFIG.PHYSICS.GRAVITY * up)) / CONFIG.PHYSICS.GRAVITY; },
    raiseGround(plan) {
        this.terrain = [];
        for (const [t, h] of plan.ground) { const x = Math.min(this.length, this.distanceAt(Math.max(0, t))); if (this.terrain.length && x < this.terrain.at(-1).x) continue; this.terrain.push({ x, h }); }
    },

    place(item) {
        const { letter, t } = item, x = time => this.distanceAt(time), speed = 60 * this.paceAt(x(t)), dog = LeapRoom.of(this.body, item.breath ?? .9);
        const beatId = item.act, grown = item.grown ?? 1, tall = LeapRoom.of(this.body).rise, skin = this.skin;
        const treat = (time, height, extra = {}) => { const worldX = x(time); this.addTreat({ worldX, y: 600 - (extra.base ?? this.liftAt(worldX)) - height, beatId, ...extra }); };
        const line = (from, count, gap = .17) => { for (let i = 0; i < count; i++) treat(from + i * gap, 60, { bonus: true }); };
        // Treats hang on the leap that clears the thing below them, so eating the whole arc
        // is what a leap right over the top looks like.
        const arc = (center, base, count = 3, spread = .22, extra = {}) => {
            const phrase = `${beatId}:${Math.round(center * 100)}`;
            for (let i = 0; i < count; i++) { if (extra.around && i === (count - 1) / 2) continue; const dt = (i - (count - 1) / 2) * spread; treat(center + dt, tall - CONFIG.PHYSICS.GRAVITY * dt * dt / 2 + 52, { base, phrase, ...extra, around: undefined }); }
            return phrase;
        };
        const rosette = (time, y) => this.pickups.push({ worldX: x(time), y, type: 'souvenir', collected: false, beatId, slot: this.pickups.filter(p => p.type === 'souvenir').length });
        const obstacle = (kind, size, extra = {}) => {
            const o = { type: kind, meetX: x(t), width: size.w, height: size.h, hit: false, passed: false, beatId, room: item.room, seed: Math.round(t * 10), tutorial: item.first, ...extra };
            this.obstacles.push(o); this.warnings.push({ beatId, worldX: o.meetX, kind: 'obstacle', target: o, lead: 700, cue: '', minSeconds: 1.8 }); return o;
        };
        const ramp = (lip, launchKind, deck = null) => {
            const width = 156, worldX = x(lip) - width / 2, groundY = deck ?? this.groundAt(worldX), v = 60 * this.paceAt(worldX);
            const s = { beatId, worldX, groundY, width, used: false, kind: launchKind, velocity: deck ? -900 : -1080, kick: deck ? -1060 : -1240, climb: true, lip: 40, press: [x(lip) - v * .5, x(lip) - 6], ...(deck ? { deck } : {}) };
            this.surfaces.push(s); this.warnings.push({ beatId, worldX, kind: 'surface', target: s, lead: 700, cue: '', minSeconds: 1.8 }); return s;
        };
        const spring = at => {
            const worldX = x(at), v = 60 * this.paceAt(worldX), s = { beatId, worldX, groundY: this.groundAt(worldX), width: 168, used: false, kind: skin.spring, velocity: -1080, kick: -1240, triggerRadius: 84, press: [worldX - 84 - v * .5, worldX - 90] };
            this.surfaces.push(s); this.warnings.push({ beatId, worldX, kind: 'surface', target: s, lead: 700, cue: '', minSeconds: 1.8 }); return s;
        };
        // Treats along a launch. Doing nothing finds the first one or two; the rest hang where only a kick goes.
        const flight = (from, base, { prize = false, tops = [-.2, 0, .2, .4], low = 1080, high = 1240 } = {}) => {
            const extra = { phrase: `${beatId}:launch:${Math.round(from * 10)}`, optional: true, bonus: true }, path = (v, at, up = 48) => treat(from + at, v * at - 825 * at * at + up, { base, ...extra });
            path(low, .24, 60);
            for (const at of tops) if (!prize || at) path(high, high / 1650 + at);
            if (prize) rosette(from + high / 1650, 600 - base - high * high / 3300 - 52);
        };
        const base = this.liftAt(x(t));
        switch (letter) {
        case 'T': case 't': case 'B': case 'C': {
            const kind = skin[letter], size = LeapRoom.fit(kind, dog, speed, item.room, grown), dome = Boolean(TRAIL_KINDS[kind].dome);
            obstacle(kind, size, { dome, press: this.pressFor(dog, speed, x(t), size, { dome }), move: kind === 'crabs' ? 'scuttle' : kind === 'crystal' ? 'rise' : null });
            arc(t, base, item.first ? 5 : 3, item.first ? .17 : .22); break;
        }
        case 'R': {
            const kind = skin.R, closing = speed * (1 + this.mode.roll), size = LeapRoom.fit(kind, dog, closing, item.room, grown);
            obstacle(kind, size, { move: 'roll', roll: this.mode.roll, press: this.pressFor(dog, speed, x(t), size, { roll: this.mode.roll }) }); arc(t, base); break;
        }
        case 'G': {
            // Only paws get wet, and the water is drawn a little wider than it bites.
            const bite = Math.max(120, speed * (LeapRoom.above(dog.rise, 12) - item.room - .01)), from = x(t) - bite / 2, air = speed * LeapRoom.above(dog.rise, 0), push = speed * dog.plant;
            obstacle(skin.G, { w: Math.round(bite + 2 * LeapRoom.DRY), h: 14 }, { gap: true, press: [from + bite - air - push + 10, from - push - 6] }); arc(t, base); break;
        }
        case 'U': {
            obstacle(skin.U, { w: 104 + 26 * this.mode.step, h: 250 }, { over: 172 }); line(t - .2, 3, .2); break;
        }
        case 'o': arc(t, base, 5, .17, { optional: true, bonus: true }); break;
        case '*': arc(t, base, 4, .2, { optional: true, bonus: true }); break;
        case '-': line(t - .25, 4); break;
        case '/': line(t + .02, 3); break;
        case '\\': line(t - .3, 4); break;
        case '|': {
            // Leaping off the edge flies further than any leap from the flat.
            const edge = t - .04, h = this.liftAt(x(t) - 6);
            for (const at of [.24, .42, .6, .78, .96]) if (!item.rosette || at !== .6) treat(edge + at, 960 * at - 825 * at * at + 48, { base: h, phrase: `${beatId}:rim`, optional: true, bonus: true });
            if (item.rosette) rosette(edge + .6, 600 - h - tall - 66);
            break;
        }
        case '@': this.bowls.push({ worldX: x(t + .1), beatId, reached: false }); line(t - .8, 3); line(t + .62, 3); break;
        case '^': ramp(item.lip, skin.ramp); flight(item.lip, base + 40, { prize: item.rosette }); break;
        case 'W': {
            // Up a ramp, off a mushroom or a vent, and over the biggest thing on the trail.
            const jumps = !['forest', 'ember'].includes(this.track.id);
            const lip = jumps ? item.lip : item.lip - 84 / speed, [h, w] = TRAIL_GIANTS[this.modeKey];
            if (jumps) ramp(item.lip, skin.ramp); else spring(item.lip);
            obstacle(skin.giant, { w, h }, { dome: true, giant: true, meetX: x(lip + (this.mode.step === 3 ? .75 : .7)) });
            flight(lip, base + (jumps ? 40 : 0), { prize: item.rosette, tops: [0, .22, .42] }); break;
        }
        case 'M': {
            spring(t); const last = item.last, off = t - 84 / speed;
            // In a chain the next mushroom comes before the flight is over.
            flight(off, base, { prize: item.rosette, tops: last ? undefined : [-.24, 0, .24] }); break;
        }
        case '=': {
            const up = this.score.ledges.up === 'ramp', lip = up ? item.lip : item.lip - 84 / speed;
            if (up) ramp(item.lip, skin.ramp); else spring(item.lip);
            flight(lip, base + (up ? 40 : 0), { tops: [-.2, 0, .2] });
            item.segments.forEach(([a, b], k) => {
                const h = item.tops[k], last = k === item.segments.length - 1, deck = { beatId, worldStart: x(a), worldEnd: x(b), y: 600 - base - h, base: 600 - base, style: skin.ledge, segmentIndex: k };
                this.platforms.push(deck);
                if (!k) return;
                const leave = item.segments[k - 1][1], prize = last && item.rosette, low = item.tops[k - 1], mid = leave - item.room / 2 + this.flightBack() / 2;
                arc(mid, base + low, 3, .22, { optional: true, around: prize });
                if (prize) rosette(mid, 600 - base - low - tall - 58);
                else for (const at of [.45, .6]) treat(a + (b - a) * at, 60, { base: base + h, optional: true, bonus: true });
            });
            const top = item.tops.at(-1), half = (item.lip + item.end) / 2; line(half - .2, 3);
            if (item.dive) { ramp(item.end - .02, skin.ramp, 600 - base - top); flight(item.end - .02, base + top + 40, { low: 900, high: 1060 }); }
            else for (const at of [.3, .52, .74, .96]) treat(item.end - .04 + at, 960 * at - 825 * at * at + 48, { base: base + top, phrase: `${beatId}:off`, optional: true, bonus: true });
            break;
        }
        case 'S': {
            item.times.forEach((at, i) => {
                const start = x(at), stop = i === item.times.length - 1 ? x(item.end) : x(item.times[i + 1]), lift = item.rise * (i + 1);
                this.platforms.push({ beatId, worldStart: start, worldEnd: stop, y: 600 - base - lift, base: 600 - base, style: 'step', kind: skin.S, front: item.rise, segmentIndex: i, count: item.times.length, press: this.pressUp(dog, speed, start, item.rise) });
                arc(at - .04, base + lift - item.rise, 3, .2, { optional: true });
            });
            const lift = base + item.rise * item.times.length;
            for (const dt of item.rosette ? [.2, .37, .74, .91] : [.24, .44, .64, .84]) treat(item.end - .04 + dt, 960 * dt - 825 * dt * dt + 48, { base: lift, phrase: `${beatId}:off`, optional: true, bonus: true });
            if (item.rosette) rosette(item.end - .04 + .54, 600 - lift - tall - 66);
            break;
        }
        case 'P': {
            const top = 58, end = item.times.at(-1) + item.long(item.times.length - 1), push = speed * dog.plant, slow = speed * .29, hop = speed * this.flightBack(); // a dog out of breath takes longer to push off
            const from = x(item.times[0]) - speed * .34 - 22, to = x(end + item.gap) + 14;
            for (const [i, at] of item.times.entries()) {
                const start = x(at), press = i ? [start - hop - push + 10, x(at - item.gap) - slow - 6] : this.pressUp(dog, speed, start, top, from);
                this.platforms.push({ beatId, worldStart: start, worldEnd: x(at + item.long(i)), y: 600 - base - top, base: 600 - base, style: 'step', kind: skin.P, front: top, segmentIndex: i, count: item.times.length, stone: true, press });
                arc(i ? (item.times[i - 1] + item.long(i - 1) + at) / 2 : at - .2, base + (i ? top : 0), 3, .22);
            }
            arc(end + item.gap / 2, base + top, 3, .22, { around: item.rosette });
            if (item.rosette) rosette(end + item.gap / 2, 600 - base - top - tall - 58);
            this.obstacles.push({ type: skin.G, meetX: (from + to) / 2, width: to - from + 2 * LeapRoom.DRY, height: 14, gap: true, crossing: true, hit: false, passed: false, beatId, room: item.room, seed: 3,
                press: [to - speed * this.flightBack(-top) - push + 10, x(end) - slow - 6] });
            break;
        }
        case '+': {
            // The star comes to the dog, and lasts to the end of the row: Super Paws runs a fifth
            // faster than the trail was written.
            const lasts = (item.until - t) / 1.2 + .5, power = { worldX: x(t), y: 600 - base - 66, type: 'star', collected: false, beatId, powerMoment: true, powerCue: 'SUPER PAWS', lasts };
            this.pickups.push(power); this.powerMoments.push(power);
            item.hits.forEach(([size, at], k) => {
                const smash = { smash: true, meetX: x(at), seed: k * 7 + 3 }, next = item.hits[k + 1]?.[1];
                if (size === 's') for (const j of [0, 1]) obstacle(skin.smash, { w: 66 + 6 * j, h: 66 + 8 * ((j + k) % 2) }, { ...smash, meetX: x(at + j * .13), seed: k * 7 + j });
                else { const kind = size === 'X' ? skin.t : skin.T, spec = TRAIL_KINDS[kind], grow = size === 'X' ? 1 : .55 + .35 * k / item.hits.length; obstacle(kind, { h: Math.round(spec.h[0] + (spec.h[1] - spec.h[0]) * grow), w: size === 'X' ? 170 : 92 }, smash); }
                if (next - at > .52) line(at + .34, 2, .15);
                // Run through it, or leap for these: with Super Paws both are good.
                if (size === 'S' && k % 2 && next) arc(at, base, 3, .22, { optional: true, bonus: true });
            });
            break;
        }
        }
    },
    // Where a press works, as two distances along the trail: for the help line, never for the rules.
    pressFor(dog, speed, meetX, { w, h }, { roll = 0, dome = false } = {}) {
        const closing = speed * (1 + roll), range = LeapRoom.clears(dog, closing, dome ? w / 2 : w / 2 - LeapRoom.SIDE, dome ? dx => LeapRoom.dome(h, w, dx) : () => LeapRoom.paws(h));
        return range ? [meetX - range[1] / (1 + roll) - speed * dog.plant + 6, meetX - range[0] / (1 + roll) - speed * dog.plant - 6] : null;
    },
    // The same for a step up: high enough by the time its face is reached.
    pressUp(dog, speed, start, up, before = Infinity) {
        const v = Math.sqrt(2 * CONFIG.PHYSICS.GRAVITY * dog.rise), push = speed * dog.plant;
        return [start - speed * this.falling(v, up - 8) - push + 6, Math.min(before, start - 30 - speed * this.rising(v, up - 8)) - push - 6];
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
    // The face of a step the dog has run into with its paws below the top. Looked for until the
    // dog is over the edge, so that a leap which falls just short of it is caught as well.
    faceAt(from, to, pawY) { return this.platforms.find(p => p.front && !p.climbed && from - 26 < p.worldStart && to >= p.worldStart && pawY > p.y + 12 && pawY <= p.y + p.front + 60) || null; }
};
if (typeof Course !== 'undefined') Object.assign(Course.prototype, FittedCourse);
if (typeof module !== 'undefined') module.exports = { TRAIL_SCORES, TRAIL_MODES, TRAIL_KINDS, TRAIL_SKINS };
