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
//   G    a gap in the trail: water, ice, a fissure R  something rolling at the dog; D two together
//   C    a pile of crabs, or another heap          U  a low bough: stay down, don't leap
//   S    a step to land on; SSS is a staircase     P  a stone in the water; PPP is a crossing
//   ^    a ramp                                    M  a mushroom or warm vent
//   L    a launch over a lake                      W  the big one: a launch over a giant
//   =    up to the high ledges                     +  Super Paws and things to run through
//   o    treats in the air, nothing to clear       *  the same, on the way through the gate
//   -    a rest    . a short one    / the trail climbs    \ it eases down    | it drops away
//   @    the water bowl: a rest, a drink, and the place to carry on from
//
// The modes differ in more than speed. Explorer's launches do the flying by themselves and a
// drop off a ledge is soft. Adventurer has water under the gaps between ledges, and a creek to
// leap in the middle of Super Paws. Trailblazer has all that, rollers in pairs, and lakes and
// giants that only a kick gets over: a press at the very top of the ramp.

const TRAIL_LAYOUT_REVISION = 5;

// What changes from one mode to the next, besides the score itself.
//   speed  running speed at the start and at the finish (60ths of a second, like CONFIG)
//   slot   seconds from leap to leap, first act to last
//   room   seconds of clean take-off timing left to the dog, first act to last
//   kick   how long before the top of a ramp a press still counts as a kick
//   soft   how much further than usual a dog may brush through the edges of things without a bump:
//          they stand as tall as ever in Explorer, and there is about a tenth of a second more to press
const TRAIL_MODES = Object.freeze({
    EASY:   Object.freeze({ speed: [5.8, 6.6], slot: [2.1, 1.96], room: [.4, .35], soft: 18, roll: .24, land: 1.00, kick: .6, step: 1, steps: 124, hearts: 3 }),
    MEDIUM: Object.freeze({ speed: [7, 8.3], slot: [1.78, 1.62], room: [.35, .26], soft: 0, roll: .28, land: .74, kick: .48, step: 2, steps: 134, hearts: 3 }),
    HARD:   Object.freeze({ speed: [8, 9.4], slot: [1.56, 1.46], room: [.30, .20], soft: 0, roll: .30, land: .56, kick: .38, step: 3, steps: 142, hearts: 3 })
});

// A day may have a gait of its own (js/trail-days.js): `tempo` stretches or shortens the time from leap to
// leap, `pace` how fast the ground goes by, `room` the time to press in one mode, where a day turns out harder. A leap with its take-off takes 1.42 s, and a late one eats into
// the next, so no slot gets shorter than this.
const TRAIL_SLOT_FLOOR = Object.freeze({ EASY: [1.84, 1.76], MEDIUM: [1.58, 1.5], HARD: [1.53, 1.47] });
const trailMode = (key, { tempo = 1, pace = 1, room = {} } = {}) => tempo === 1 && pace === 1 && !room[key] ? TRAIL_MODES[key]
    : Object.freeze({ ...TRAIL_MODES[key], room: TRAIL_MODES[key].room.map(r => r * (room[key] || 1)), speed: TRAIL_MODES[key].speed.map(v => v * pace), slot: TRAIL_MODES[key].slot.map((s, end) => Math.max(TRAIL_SLOT_FLOOR[key][end], s * tempo)) });

// What stands on each trail. `h` and `w` are the smallest and largest that still look right.
const TRAIL_KINDS = Object.freeze({
    fence: { h: [84, 200], w: [58, 210] }, saguaro: { h: [104, 212], w: [62, 190] }, hay: { h: [118, 186], w: [150, 340], dome: true },
    snowwall: { h: [84, 202], w: [64, 210] }, sapling: { h: [104, 212], w: [62, 190] }, snowbank: { h: [118, 184], w: [150, 340], dome: true },
    groyne: { h: [84, 200], w: [60, 210] }, driftpile: { h: [90, 200], w: [76, 210] }, crabs: { h: [118, 184], w: [150, 340], dome: true },
    stump: { h: [84, 196], w: [72, 210] }, rootwall: { h: [94, 206], w: [70, 200] }, logpile: { h: [118, 186], w: [150, 340], dome: true },
    crystal: { h: [90, 214], w: [66, 200] }, basalt: { h: [88, 202], w: [74, 200] }, cinders: { h: [118, 180], w: [150, 340], dome: true },
    tumbleweed: { round: [84, 200] }, snowball: { round: [88, 206] }, beachball: { round: [84, 200] }, lavarock: { round: [84, 200] }
});
const TRAIL_SKINS = Object.freeze({
    texas:  { T: 'fence', t: 'saguaro', B: 'hay', C: 'hay', G: 'wash', R: 'tumbleweed', U: 'mesquite', S: 'mesa', P: 'sandstone', ramp: 'log-ramp', ledge: 'log-ledge', spring: 'spring', smash: 'tumbleweed', giant: 'haymound' },
    alpine: { T: 'snowwall', t: 'sapling', B: 'snowbank', C: 'snowbank', G: 'melt', R: 'snowball', U: 'snowbough', S: 'snowblock', P: 'icestone', ramp: 'snow-ramp', ledge: 'snow-shelf', spring: 'spring', smash: 'snowpile', giant: 'snowdog' },
    coast:  { T: 'groyne', t: 'driftpile', B: 'crabs', C: 'crabs', G: 'tide', R: 'beachball', U: 'driftarch', S: 'searock', P: 'searock', ramp: 'sand-ramp', ledge: 'pier', spring: 'spring', smash: 'driftwood', giant: 'sandcastle' },
    forest: { T: 'stump', t: 'rootwall', B: 'logpile', C: 'logpile', G: 'brook', R: 'tumbleweed', U: 'bough', S: 'mosslog', P: 'mosslog', ramp: 'log-ramp', ledge: 'canopy', spring: 'spring', smash: 'log', giant: 'oldoak' },
    ember:  { T: 'crystal', t: 'basalt', B: 'cinders', C: 'cinders', G: 'fissure', R: 'lavarock', U: 'stonearch', S: 'column', P: 'column', ramp: 'log-ramp', ledge: 'log-ledge', spring: 'vent', smash: 'crystal', giant: 'geode' }
});
// The giants, as [height, width]: the launch flies over the first two by itself, and only a
// kicked one clears the third.
const TRAIL_GIANTS = Object.freeze({ EASY: [236, 380], MEDIUM: [262, 430], HARD: [392, 470] });

// Treats along the ground, where nothing has to be leapt: each trail strews them its own way.
// Pairs of [seconds from the middle, height].
const TRAIL_SCATTER = Object.freeze({
    texas: [[-.17, 62], [-.07, 96], [.06, 96], [.16, 62], [0, 46]], // a paw print
    alpine: [[-.27, 44], [-.09, 62], [.09, 80], [.27, 98]], // a slope
    coast: [[-.32, 58], [-.16, 86], [0, 58], [.16, 86], [.32, 58]], // waves
    forest: [[-.24, 52], [-.08, 92], [.08, 52], [.24, 92]], // hops
    ember: [[-.3, 60], [-.16, 60], [.1, 60], [.24, 60]], // two and two, on the beat
    waves: [[-.3, 46], [-.18, 70], [-.06, 46], [.06, 46], [.18, 70], [.3, 46]],
    hops: [[-.28, 48], [-.18, 104], [-.08, 48], [.08, 48], [.18, 104], [.28, 48]],
    gusts: [[-.3, 52], [-.2, 66], [-.1, 58], [.08, 92], [.18, 106], [.28, 98]], // two gusts of wind
    stars: [[-.24, 52], [-.12, 100], [0, 70], [.12, 100], [.24, 52]]
});

// The scores. An act is a place on the trail, with one line for each mode. `ledges` says how
// high each ledge stands, and how the dog gets up there; `rush` is what Super Paws goes
// through: s small things, S one at full size, X the biggest, on beats that change length
// from the first to the second number of seconds.
const act = (id, name, EASY, MEDIUM, HARD) => Object.freeze({ id, name, EASY, MEDIUM, HARD });
const TRAIL_SCORES = Object.freeze({
    // Texas gallops: fences in twos and threes, tumbleweeds, ledges that climb, a harvest to fly over.
    texas: { signature: 'Fence line', souvenir: 'Canyon rosette', rosettes: ['|', '=', 'W'],
        ledges: { up: 'ramp', tops: [150, 188, 226], more: [150, 184, 218, 250] },
        rush: { EASY: 'ssSsSX', MEDIUM: 'ssSsGSSX', HARD: 'sSsSGsSSX', beat: [.94, .54] }, acts: [
        act('fences', 'First fences',       'T-t-',      'T-Tt-',     'Tt-TT-'),
        act('bench', 'Tumbleweed bench',    '/R-R|',     '/R-RR|',    '/DtR-D|'),
        act('creek', 'The creek',           'G-TG-',     'GT-G-',     'GTG-L'),
        act('ledges', 'Canyon ledges',      '=T',        '=T',        '=T'),
        act('bowl', 'Shady rest',           '@',         '@',         '@'),
        act('hay', 'Hay meadow',            'B-SS',      'BT-SS',     'BTB-SS'),
        act('stampede', 'Tailwind',         '+',         '+',         '+'),
        act('home', 'Golden-hour home run', 'T-tW.T*',   'TtT-W.T*',  'TtG.DW.Tt*') ] },
    // Alpine flies: powder lips, a rush through the snow, an icy lake, and two lips over the snow dog.
    alpine: { signature: 'Powder flight', souvenir: 'Summit snowflake', rosettes: ['^', '=', 'W'],
        ledges: { up: 'ramp', tops: [236, 192, 148], more: [240, 206, 172, 138] },
        rush: { EASY: 'ss.SS.X', MEDIUM: 'ss.SGS.sX', HARD: 'ss.SGS.SSX', beat: [.66, .62] }, acts: [
        act('lip', 'Powder lip',            '^T-',       '^TT-',      '^TT-'),
        act('walls', 'Snow walls',          '/T-tT|',    '/TT-t|',    '/TTt-T|'),
        act('rush', 'Powder rush',          '+',         '+',         '+'),
        act('chute', 'Snowball run',        'R-GT-',     'R-RG-',     'DG-RT-'),
        act('bowl', 'Sheltered hollow',     '@',         '@',         '@'),
        act('twin', 'The frozen lake',      'T-LT-',     'Tt-LT-',    'Tt-LTG-'),
        act('shelf', 'The snow shelf',      '=T',        '=T',        '=T'),
        act('summit', 'Summit dash',        'G-^W*',     'tG-^W*',    'GtD.^W*') ] },
    // The coast waits, then goes: piles of crabs, tide channels, sea rocks, a dive off the pier.
    coast: { signature: 'Tide line', souvenir: 'Pearl shell', rosettes: ['P', '=', 'W'],
        ledges: { up: 'ramp', tops: [150, 150, 150], more: [150, 176, 150, 176], dive: true },
        rush: { EASY: 'sss.S.X', MEDIUM: 'sss.SGssX', HARD: 'sss.SGss.SSX', beat: [.6, .56] }, acts: [
        act('rocks', 'Tide rocks',          'PP-C-',     'PPP-C-',    'PPPP-CT-'),
        act('dunes', 'The dunes',           '/T\\G-',    '/Tt\\G-',   '/TtT\\G-'),
        act('scatter', 'Driftwood scatter', '+',         '+',         '+'),
        act('crabs', 'Crab beach',          'C-t-',      'C-Ct-',     'CT-Ct-'),
        act('bowl', 'Beach hut',            '@',         '@',         '@'),
        act('race', 'Tide race',            'tG-UC',     'CGUT-',     'GCUT-L'),
        act('pier', 'The old pier',         '=',         '=',         '='),
        act('sunset', 'Sunset run',         'T-CtW*',    'TCt-GW*',   'TCtG.DTW*') ] },
    // Mosswood bounces and ducks: mushrooms in chains, low boughs, and three bounces up over the old oak.
    forest: { signature: 'Mushroom ring', souvenir: 'Canopy acorn', rosettes: ['M', '=', 'W'],
        ledges: { up: 'spring', tops: [150, 204, 162], more: [150, 200, 160, 210] },
        rush: { EASY: 'S.sss.SX', MEDIUM: 'S.sssGSS.X', HARD: 'S.sssGsss.SX', beat: [.62, .56] }, acts: [
        act('ring', 'Mushroom ring',        'M-T-',      'MM-T-',     'MM-TT-'),
        act('moss', 'Hanging moss',         '/UT-UT|',   '/UT-Ut|',   '/TUT-Ut|'),
        act('brook', 'The brook',           'G-Tt-',     'GT-G-',     'GTG-'),
        act('canopy', 'The canopy',         '=B',        '=B',        '=B'),
        act('bowl', 'Fern hollow',          '@',         '@',         '@'),
        act('bounce', 'Mushroom run',       'T-MMLT-',   'Tt-MMLT-',  'TtMMLT-'),
        act('oak', 'Fallen logs',           '+',         '+',         '+'),
        act('clearing', 'Into the clearing','BUTMW*',    'BUt-MMW*',  'BTUt.MMW*') ] },
    // Ember keeps a beat: crystals rise in time, columns to climb, vents that lift.
    ember: { signature: 'Crystal beat', souvenir: 'Ember prism', rosettes: ['P', 'M', 'W'], stones: { top: 64, climb: 50 }, // columns that climb
        rush: { EASY: 'sSsSsX', MEDIUM: 'sSsSGsSX', HARD: 'sSsSGsSSX', beat: [.74, .56] }, acts: [
        act('beat', 'First crystals',       'LT-T-',     'LT-TT-',    'LT-TTT-'),
        act('stairs', 'Basalt columns',     'PP',        'PPP',       'PPPP'),
        act('fissure', 'Glowing ground',    'G-tG-',     'GtG-T-',    'GtG-LT-'),
        act('vents', 'Warm vents',          'MMT',       'MMTB-',     'MMMtB-'),
        act('bowl', 'Quiet ledge',          '@',         '@',         '@'),
        act('pulse', 'Crystal beat',        'TTT-Gt-',   'TTT-tG-',   'TTTT-DG-'),
        act('glow', 'Crystal glow',         '+',         '+',         '+'),
        act('ridge', 'Over the ridge',      'UT-W.t*',   'UTT-W.t*',  'UTG.tW.Tt*') ] }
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
    grace(h, soft = 0) { return Math.min(LeapRoom.TOP, h * .2) + soft; },
    side(w, soft = 0) { return Math.max(LeapRoom.SIDE, Math.min(LeapRoom.SIDE + soft, w / 2 - 12)); }, // something thin stays something
    paws(h, soft = 0) { return h - LeapRoom.grace(h, soft) - 7; }, // paw height that clears a drawn height
    // Seconds of take-off timing that clear an obstacle closing at `speed`.
    room(dog, speed, h, w) { return LeapRoom.above(dog.rise, LeapRoom.paws(h)) - (w - 2 * LeapRoom.SIDE + dog.length) / speed; },
    // A dome, as the giants and the piles of crabs are: how high paws have to be this far from its middle.
    dome(h, w, dx, soft = 0) { const over = 1 - (2 * dx / (w - 2 * soft)) ** 2; return over <= 0 ? 0 : LeapRoom.paws(h, soft) * over; },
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
    fit(kind, dog, speed, room, grown = 1, wide = 1) { // `wide`: how many times its own height it is across, for a pair
        // The sizes in TRAIL_KINDS suit Buddy's leap; a dog that leaps higher gets more of each.
        const kinds = TRAIL_KINDS[kind], more = Math.max(1, dog.rise / 262), grow = (v, i) => i ? v * more : v, spec = { ...kinds, h: kinds.h?.map(grow), w: kinds.w?.map(grow), round: kinds.round?.map(grow) }, clamp = (value, [lo, hi]) => Math.max(lo, Math.min(hi, value));
        if (spec.dome) {
            const h = Math.round(spec.h[0] + (spec.h[1] - spec.h[0]) * grown); let [lo, hi] = spec.w;
            for (let i = 0; i < 9; i++) { const w = (lo + hi) / 2, range = LeapRoom.clears(dog, speed, w / 2, dx => LeapRoom.dome(h, w, dx)); if (range && (range[1] - range[0]) / speed >= room) lo = w; else hi = w; }
            return { w: Math.round(lo), h };
        }
        if (spec.round) {
            let lo = spec.round[0], hi = lo + (spec.round[1] - lo) * grown;
            if (LeapRoom.room(dog, speed, hi, hi * wide) >= room) return { w: Math.round(hi), h: Math.round(hi) };
            for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (LeapRoom.room(dog, speed, mid, mid * wide) >= room) lo = mid; else hi = mid; }
            return { w: Math.round(lo), h: Math.round(lo) };
        }
        const reach = h => speed * (LeapRoom.above(dog.rise, LeapRoom.paws(h)) - room) + 2 * LeapRoom.SIDE - dog.length;
        const time = room + (spec.w[0] - 2 * LeapRoom.SIDE + dog.length) / speed;
        const h = clamp(dog.rise - CONFIG.PHYSICS.GRAVITY * time * time / 8 + LeapRoom.TOP + 7, [spec.h[0], spec.h[0] + (spec.h[1] - spec.h[0]) * grown]);
        return { h: Math.round(h), w: Math.round(clamp(reach(h), spec.w)) };
    }
};

// Turns a score into a course. Mixed into Course for layout revision 5.
const FittedCourse = {
    // Running speed belongs to the place, not to the clock: a bump or a burst of Super Paws
    // never changes how fast the next stretch is run.
    paceAt(distance) { const [from, to] = this.mode.speed; return from + (to - from) * Math.max(0, Math.min(1, distance / this.length)); },
    // Distance reached after t seconds of undisturbed running, and back.
    distanceAt(t) { const [from, to] = this.mode.speed, k = 60 * (to - from) / this.length; return 60 * from / k * (Math.exp(k * t) - 1); },

    buildFitted(track, difficulty, body = null, day = 1) {
        const key = Object.keys(CONFIG.DIFFICULTY).find(name => CONFIG.DIFFICULTY[name] === difficulty) || 'EASY';
        const score = typeof TrailDays === 'undefined' ? TRAIL_SCORES[track.id] : TrailDays.of(track.id, day), skin = TRAIL_SKINS[track.id], mode = trailMode(key, score);
        Object.assign(this, { track, fitted: true, modeKey: key, mode, skin, body, score, day, version: 3, layoutId: `${track.id}-v3-recovery-${TRAIL_LAYOUT_REVISION}${day > 1 ? `-day-${day}` : ''}`,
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
        // A dog that runs off an edge in the middle of pushing off still leaps from there, which adds a
        // quarter of a second to every ledge and stone. The harder modes take most of that back.
        const wider = [0, .06, .12][mode.step - 1], stones = score.stones || { top: 58, climb: 0 };
        let t = 3.3, level = 0, done = 0, tall = 0;
        for (const part of score.acts) {
            const letters = part[key], from = t;
            for (let i = 0; i < letters.length; i++, done++) {
                const letter = letters[i], p = done / total, slot = mix(mode.slot, p), room = mix(mode.room, p);
                // The first thing a dog can bump: not a launch that flies by itself, and not a rest.
                const calm = mode.step < 3 ? '-.@/\\|^ML' : '-.@/\\|^M', item = { letter, t, slot, room, p, act: part.id, first: acts.length === 0 && !calm.includes(letter) && !items.some(other => !calm.includes(other.letter)) };
                let run = 1; while (letters[i + run] === letter) run++;
                if (letter === '/' ) { const to = level + 84; ground.push([t - slot * .55, level], [t + slot * .25, to]); level = to; items.push(item); t += slot; }
                else if (letter === '\\') { ground.push([t - slot * .45, level], [t + slot * .3, 0]); level = 0; items.push(item); t += slot * .95; }
                else if (letter === '|') { ground.push([t, level], [t, 0]); level = 0; items.push(item); t += slot * 1.05 + .35; }
                else if (letter === '-') { items.push(item); t += slot * .86; }
                else if (letter === '.') { items.push(item); t += slot * .42; }
                else if (letter === '@') { items.push(item); t += slot * 1.25; }
                else if (letter === '^' || letter === 'L') {
                    // The ramp throws the dog for about a second and a half. A second ramp follows straight on.
                    item.lip = t; items.push(item);
                    t = item.lip + ('^LW'.includes(letters[i + 1] || '-') ? 2.5 : 1.55 + .84 + mode.land * .8);
                } else if (letter === 'W') {
                    item.lip = t; item.index = 0; while (letters[i - item.index - 1] === 'M') item.index++; items.push(item); t += 1.55 + .84 + mode.land * .8;
                } else if (letter === 'M') {
                    item.index = 0; while (letters[i - item.index - 1] === 'M') item.index++;
                    item.last = run === 1 && !'LW'.includes(letters[i + 1] || '-'); items.push(item);
                    t += item.last ? 1.5 + .84 + mode.land * .8 : 1.5; // a kicked flight comes down on the near edge of the next one
                } else if (letter === '=') {
                    // Up onto the first ledge, then from one to the next. Each gap is the leap from
                    // this height to that one, less the time the player has to choose it in.
                    item.lip = t; item.level = level; items.push(item);
                    const { tops, more, dive } = score.ledges, high = mode.step === 3 ? more : tops, hop = Math.max(slot, 1.62) + .06;
                    item.tops = high; item.segments = [[item.lip + Math.max(.26, this.rising(1080, high[0]) + .05), item.lip + this.falling(1240, high[0]) + .05 + .5 + mode.land * .55]];
                    for (let k = 1; k < high.length; k++) {
                        const flight = this.flightBack(high[k] - high[k - 1]), start = item.segments.at(-1)[1] + flight - room - .02 + wider, last = k === high.length - 1;
                        item.segments.push([start, start + hop - flight + room + (last ? dive ? .62 : .25 : 0)]);
                    }
                    item.wider = wider; item.end = item.segments.at(-1)[1]; item.dive = Boolean(dive);
                    t = item.end + (dive ? this.falling(1060, -high.at(-1) - 40) + .12 : this.falling(960, -high.at(-1))) + .84 + mode.land * .25;
                } else if (letter === 'S') {
                    item.times = []; const pace = Math.max(slot, 1.6) - .06 * (mode.step - 1);
                    for (let k = 0; k < run; k++) item.times.push(t + k * pace);
                    item.end = item.times.at(-1) + pace * .94; item.rise = run === 1 ? 150 : run === 2 ? mode.steps : 92; item.level = level; items.push(item);
                    t = item.end + 1.38 + .84 + mode.land * .25; i += run - 1; done += run - 1;
                } else if (letter === 'P') {
                    const pace = Math.max(slot, 1.66), flight = this.flightBack(stones.climb); item.times = []; item.tops = Array.from({ length: run }, (_, k) => stones.top + stones.climb * k);
                    for (let k = 0; k < run; k++) item.times.push(t + k * pace + (k ? .22 : 0)); // the first stone is longer: a late leap from the bank still leaves time for the next
                    item.long = k => item.stone + (k ? 0 : .22); item.stone = pace - flight + room - wider; item.gap = flight - room + wider; item.out = this.flightBack(-item.tops.at(-1)) - room - .05 + wider; item.level = level; items.push(item);
                    t = item.times.at(-1) + pace + slot + item.out - item.gap; i += run - 1; done += run - 1;
                } else if (letter === '+') {
                    item.t = t -= .75; // the star waits where the last leap comes down
                    const { [key]: line, beat } = score.rush, count = [...line].length; item.hits = []; let at = t + .95;
                    // Water is not something to run through: it gets room to press before it and to land after it.
                    [...line].forEach((size, n) => { const pace = beat[0] + (beat[1] - beat[0]) * n / (count - 1); if (size === 'G') at += .72; if (size !== '.') item.hits.push([size, at]); at += size === 'G' ? .98 : pace * (size === '.' ? .6 : 1); });
                    item.until = item.hits.at(-1)[1]; items.push(item); t = item.until + 1.5;
                } else {
                    // One tall, one wide: the same leap, asked two ways.
                    if (item.first) { item.room += mode.step > 1 ? .1 : .04; item.grown = .5; tall++; } // the first of all is low, with time to find the button
                    else item.grown = tall++ % 2 ? .6 + .35 * p : .86 + .14 * p;
                    // How far the dog has got its breath back since the last leap decides how high this one goes.
                    item.breath = this.body ? DogBody.momentum(this.body, Math.max(DogBody.LEAP.plantTired, t - air / 2 - landed)) : 1; landed = t + air / 2;
                    items.push(item); t += slot * (letter === 'U' && /[TtGBC]/.test(letters[i + 1] || '') ? [1, .92, .82][mode.step - 1] : 1); // out from under a bough, and up
                }
            }
            acts.push({ id: part.id, name: part.name, from, to: t });
        }
        // Three rosettes to a trail, each at the top of a leap or kick the player has to choose.
        for (const letter of score.rosettes) { const found = items.filter(item => item.letter === letter && (letter !== 'M' || item.last)); (letter === 'M' ? found.at(-1) : found[0]).rosette = true; }
        // The last leap carries the dog through the gate, coming down into the tape.
        const last = items.at(-1), end = last.letter === '*' ? last.t + .68 : t;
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
        // What a launch flies over, and whether it takes a kick to get there.
        const across = over => over ? { over, needsKick: this.mode.step === 3 } : {};
        const ramp = (lip, launchKind, deck = null, over = null) => {
            const width = 156, worldX = x(lip) - width / 2, groundY = deck ?? this.groundAt(worldX), v = 60 * this.paceAt(worldX);
            const s = { beatId, worldX, groundY, width, used: false, kind: launchKind, velocity: deck ? -900 : -1080, kick: deck ? -1060 : -1240, climb: true, lip: 40, press: [x(lip) - v * (this.mode.kick - .06), x(lip) - 6], ...across(over), ...(deck ? { deck } : {}) };
            this.surfaces.push(s); this.warnings.push({ beatId, worldX, kind: 'surface', target: s, lead: 700, cue: '', minSeconds: 1.8 }); return s;
        };
        const spring = (at, over = null) => {
            const worldX = x(at), v = 60 * this.paceAt(worldX), s = { beatId, worldX, groundY: this.groundAt(worldX), width: 168, used: false, kind: skin.spring, velocity: -1080, kick: -1240, triggerRadius: 84, press: [worldX - 84 - v * (this.mode.kick - .06), worldX - 90], ...across(over) };
            this.surfaces.push(s); this.warnings.push({ beatId, worldX, kind: 'surface', target: s, lead: 700, cue: '', minSeconds: 1.8 }); return s;
        };
        // Treats along a launch. Doing nothing finds the first one or two; the rest hang where only a kick goes.
        const flight = (from, base, { prize = false, tops = [-.2, 0, .2, .4], low = 1080, high = 1240 } = {}) => {
            const extra = { phrase: `${beatId}:launch:${Math.round(from * 10)}`, optional: true, bonus: true }, path = (v, at, up = 48) => treat(from + at, v * at - 825 * at * at + up, { base, ...extra });
            path(low, .24, 60);
            for (const at of tops) if (!prize || at) path(high, high / 1650 + at);
            if (prize) rosette(from + high / 1650, 600 - base - high * high / 3300 - 52);
        };
        const base = this.liftAt(x(t)), jumps = this.score.jumps ?? !['forest', 'ember'].includes(this.track.id); // ramps on three trails, mushrooms and vents on two
        // Only paws get wet, and the water is drawn a little wider than it bites. `quick` is how much faster than written the dog comes.
        const gap = (at, room, quick = 1) => {
            const pace = speed * quick, bite = Math.max(120, pace * (LeapRoom.above(dog.rise, 12) - room - .01) - 2 * this.mode.soft), from = x(at) - bite / 2, air = pace * LeapRoom.above(dog.rise, 0), push = pace * dog.plant;
            return obstacle(skin.G, { w: Math.round(bite + 2 * LeapRoom.DRY), h: 14 }, { gap: true, meetX: x(at), press: [from + bite - air - push + 10, from - push - 6] });
        };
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
        case 'G': gap(t, item.room); arc(t, base); break;
        case 'D': {
            // Two rolling along together, close enough for one leap.
            // A big one with a small one bowling after it, catching up as they come.
            const kind = skin.R, roll = this.mode.roll, wide = 1.7, big = LeapRoom.fit(kind, dog, speed * (1 + roll), item.room, grown, wide).h, small = Math.round(big * .74);
            const press = this.pressFor(dog, speed, x(t), { w: big * wide, h: big }, { roll }), from = -big * wide / 2, after = roll * 1.5;
            obstacle(kind, { w: big, h: big }, { move: 'roll', roll, meetX: x(t) + (from + big / 2) / (1 + roll), press, twin: true });
            obstacle(kind, { w: small, h: small }, { move: 'roll', roll: after, meetX: x(t) - (from + small / 2) / (1 + after), seed: Math.round(t * 10) + 1, second: true });
            arc(t, base); break;
        }
        case 'U': {
            obstacle(skin.U, { w: 104 + 26 * this.mode.step, h: 250 }, { over: 172 }); line(t - .2, 3, .2); break;
        }
        case 'o': arc(t, base, 5, .17, { optional: true, bonus: true }); break;
        case '*': arc(t, base, 4, .2, { optional: true, bonus: true }); break;
        case '-': for (const [dt, up] of TRAIL_SCATTER[this.score.scatter || this.track.id]) treat(t + dt, up, { bonus: true }); break;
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
        case 'L': {
            // A lake as wide as the flight is long. Left alone the dog comes down just past the far
            // bank, and on Trailblazer just short of it: only a kick lands dry there.
            const lip = jumps ? item.lip : item.lip - 84 / speed, up = jumps ? 40 : 0, plain = this.falling(1080, -up), kicked = this.falling(1240, -up);
            const from = jumps ? ramp(item.lip, skin.ramp, null, skin.G) : spring(item.lip, skin.G), near = x(lip) + (jumps ? 34 : 190), far = x(lip) + speed * (this.mode.step === 3 ? plain + (kicked - plain) * .48 : plain - .13);
            obstacle(skin.G, { w: Math.round(far - near + 2 * LeapRoom.DRY), h: 14 }, { gap: true, lake: true, launcher: from, meetX: (near + far) / 2 });
            flight(lip, base + up, { prize: item.rosette }); break;
        }
        case 'W': {
            // Up a ramp, off a mushroom or a vent, and over the biggest thing on the trail.
            const lip = jumps ? item.lip : item.lip - 84 / speed, [h, w] = TRAIL_GIANTS[this.modeKey];
            const from = jumps ? ramp(item.lip, skin.ramp, null, skin.giant) : spring(item.lip, skin.giant);
            obstacle(skin.giant, { w, h }, { dome: true, giant: true, launcher: from, meetX: x(lip + (this.mode.step === 3 ? .75 : .7)) });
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
                // Past the first mode there is water under the gap. A dog down there can leap it too.
                if (this.mode.step > 1) { const from = x(leave) + 22, to = x(a) - 22, push = speed * dog.plant; obstacle(skin.G, { w: Math.round(to - from), h: 14 }, { gap: true, below: true, meetX: (from + to) / 2, press: [x(leave) - speed * (item.room - item.wider) - push + 6, x(leave) - 14], pressLow: [x(leave) - speed * (item.room - item.wider) - push + 6, x(leave) - push - 6] }); }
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
            const { tops } = item, last = tops.at(-1), end = item.times.at(-1) + item.long(item.times.length - 1), push = speed * dog.plant, hop = speed * this.flightBack(tops[1] - tops[0] || 0);
            const from = x(item.times[0]) - speed * .34 - 22, to = x(end + item.out) + 14;
            for (const [i, at] of item.times.entries()) {
                const start = x(at), top = tops[i], press = i ? [start - hop - push + 10, x(at - item.gap) - 16] : this.pressUp(dog, speed, start, top, from);
                this.platforms.push({ beatId, worldStart: start, worldEnd: x(at + item.long(i)), y: 600 - base - top, base: 600 - base, style: 'step', kind: skin.P, front: top, segmentIndex: i, count: item.times.length, stone: true, press, tutorial: item.first });
                arc(i ? (item.times[i - 1] + item.long(i - 1) + at) / 2 : at - .2, base + (i ? tops[i - 1] : 0), 3, .22);
            }
            arc(end + item.out / 2, base + last, 3, .22, { around: item.rosette });
            if (item.rosette) rosette(end + item.out / 2, 600 - base - last - tall - 58);
            this.obstacles.push({ type: skin.G, meetX: (from + to) / 2, width: to - from + 2 * LeapRoom.DRY, height: 14, gap: true, crossing: true, hit: false, passed: false, beatId, room: item.room, seed: 3, tutorial: item.first,
                press: [to - speed * this.flightBack(-last) - push + 10, x(end) - 16] });
            break;
        }
        case '+': {
            // The star comes to the dog, and lasts to the end of the row: Super Paws runs a fifth
            // faster than the trail was written.
            const lasts = (item.until - t) / 1.2 + .5, power = { worldX: x(t), y: 600 - base - 66, type: 'star', collected: false, beatId, powerMoment: true, powerCue: 'SUPER PAWS', lasts };
            this.pickups.push(power); this.powerMoments.push(power);
            item.hits.forEach(([size, at], k) => {
                const smash = { smash: true, meetX: x(at), seed: k * 7 + 3 }, next = item.hits[k + 1]?.[1];
                if (size === 'G') { gap(at, .36, 1.2); arc(at, base, 3, .26, { optional: true, bonus: true }); return; }
                if (size === 's') for (const j of [0, 1]) obstacle(skin.smash, { w: 66 + 6 * j, h: 66 + 8 * ((j + k) % 2) }, { ...smash, meetX: x(at + j * .13), seed: k * 7 + j });
                else { const kind = size === 'X' ? skin.t : skin.T, spec = TRAIL_KINDS[kind], grow = size === 'X' ? 1 : .55 + .35 * k / item.hits.length; obstacle(kind, { h: Math.round(spec.h[0] + (spec.h[1] - spec.h[0]) * grow), w: size === 'X' ? 170 : 92 }, smash); }
                if (next - at > .52 && item.hits[k + 1][0] !== 'G') line(at + .34, 2, .15);
                // Run through it, or leap for these: with Super Paws both are good.
                if (size === 'S' && k % 2 && next && item.hits[k + 1][0] !== 'G') arc(at, base, 3, .22, { optional: true, bonus: true });
            });
            break;
        }
        }
    },
    // Where a press works, as two distances along the trail: for the help line, never for the rules.
    pressFor(dog, speed, meetX, { w, h }, { roll = 0, dome = false } = {}) {
        const { soft } = this.mode, closing = speed * (1 + roll), range = LeapRoom.clears(dog, closing, w / 2 - (dome ? soft : LeapRoom.side(w, soft)), dome ? dx => LeapRoom.dome(h, w, dx, soft) : () => LeapRoom.paws(h, soft));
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
            if (o.move) o.wasX = o.worldX; // where it was a step ago, for the picture
            if (o.move === 'roll') {
                o.worldX = o.meetX + o.roll * ahead;
                if (o.type === 'snowball') { const size = .55 + .45 * clamp(1 - (ahead - 420) / 700); o.width = o.baseWidth * size; o.height = o.baseHeight * size; }
                o.rotation = (o.roll * ahead) / Math.max(20, o.width / 2);
                const hop = o.type === 'tumbleweed' || o.type === 'beachball' ? Math.abs(Math.sin(ahead / 150)) * 34 * clamp((ahead - 380) / 260) : 0;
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
