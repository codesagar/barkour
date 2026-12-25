// Four days on every trail. The first is the one in js/trails.js. Coming home opens the next, in
// every mode, and after the fourth, which is run by night, they come round again in turn. Each is
// written out by hand like the first (same letters, same rules), and each has its own light
// (js/trail-light.js), its own name, and two wishes from the dog who waits past the gate.
//
// Nothing is ever dealt at random. The day that is up is the same day however often it is
// tried, and it changes only when the dog has come home, or when the player picks another.

const TRAIL_DAYS = Object.freeze({
    texas: [
        { name: 'Clear skies', wishes: [['streak', 8, 10, 12], ['ledges']] },
        // The creek is out of its banks: up on the ledges first, then down to the stones and a lake.
        { name: 'High water', tempo: 1.05, pace: .98, room: { HARD: 1.14 }, rosettes: ['P', 'L', 'W'], scatter: 'waves', wishes: [['dry'], ['kicks']],
            ledges: { up: 'ramp', tops: [168, 150, 196], more: [168, 150, 196, 176] },
            rush: { EASY: 'sSGsSsX', MEDIUM: 'sSGsSGsSX', HARD: 'sSGssSGsSSX', beat: [.86, .56] }, acts: [
            act('wade', 'Muddy bank',           'G-T-G-',    'GT-G-T-',   'GTG-Tt-'),
            act('ledges', 'Above the flood',    '=T',        '=T',        '=T'),
            act('stampede', 'Splash and dash',  '+',         '+',         '+'),
            act('ford', 'The ford',             'PP-T-',     'PPP-T-',    'PPP-Tt-'),
            act('bowl', 'High ground',          '@',         '@',         '@'),
            act('bend', 'River bend',           '/R-T|',     '/RT-G|',    '/DT-G|'),
            act('flood', 'The wide water',      'T-LT-',     'Tt-LT-',    'Tt-LGT-'),
            act('home', 'Last crossing',        'G-W.T*',    'TG-W.T*',   'TG.W.Tt*') ] },
        // Everything rolls, fast and in bursts. The harvest mound comes early, and the stampede runs all the way home.
        { name: 'Tumbleweed wind', tempo: .88, pace: 1.06, rosettes: ['^', 'W', 'S'], scatter: 'gusts', wishes: [['spare', 'tumbleweed'], ['close']],
            rush: { EASY: 'sSsSs.X', MEDIUM: 'sSssSSs.X', HARD: 'sSssSSssS.X', beat: [.8, .5] }, acts: [
            act('range', 'Open range',          'RT-R--',    'RTR-RT--',  'RTD-RTt--'),
            act('jump', 'The jump-off',         '^T-R-',     '^TR-T-',    '^TRT-D-'),
            act('mound', 'Harvest mound',       'T.WT-',     'Tt.WT-',    'TtT.WTt-'),
            act('bowl', 'Out of the wind',      '@',         '@',         '@'),
            act('meadow', 'Hay meadow',         '/B-T|',     '/BTB-T|',   '/BTBT-t|'),
            act('mesa', 'Mesa steps',           'SS-R-',     'SSS-RT-',   'SSS-DT-'),
            act('corral', 'The corral',         'UT-R-',     'UTR-UT-',   'UTDT-UTt-'),
            act('stampede', 'Stampede home',    '+',         '+',         '+') ] },
        // By starlight, slow and high: up on the ledges early, and one ramp after another.
        { name: 'Starlight', tempo: 1.12, pace: .94, rosettes: ['=', '^', 'W'], scatter: 'stars', wishes: [['kicks'], ['spare', 'saguaro']],
            ledges: { up: 'ramp', tops: [226, 188, 150, 188], more: [240, 204, 168, 204, 240] },
            rush: { EASY: 'ss.SS.sX', MEDIUM: 'ss.SS.G.sX', HARD: 'sss.SSS.G.sSX', beat: [.7, .52] }, acts: [
            act('dusk', 'Lights out',           't.t-',      't.tt-',     't.tt.t-'),
            act('ledges', 'The high road',      '=T-',       '=T-',       '=Tt-'),
            act('cactus', 'Sleeping cactus',    '/t.tt|',    '/t.tt-t|',  '/t.tt-tt|'),
            act('ramps', 'Two in the air',      '^^T-',      '^^T-',      '^^TG-'),
            act('bowl', 'Quiet water',          '@',         '@',         '@'),
            act('stampede', 'Moonlit stampede', '+',         '+',         '+'),
            act('camp', 'Round the campfire',   'B.B-',      'B.TB-',     'BT.B-'),
            act('home', 'Under the stars',      'U-W.T*',    'UT-W.T*',   'UTR.W.Tt*') ] }
    ],
    alpine: [
        { name: 'Powder day', wishes: [['kicks'], ['ledges']] },
        // Everything drips: a jump over the lake early on, the shelf, and thin ice where the snow used to be.
        { name: 'The big melt', tempo: 1.06, pace: .97, rosettes: ['=', 'P', 'W'], scatter: 'waves', wishes: [['dry'], ['half', 'second']],
            ledges: { up: 'ramp', tops: [150, 190, 150], more: [150, 186, 150, 186] },
            rush: { EASY: 'sSs.SGX', MEDIUM: 'sSsGS.SGX', HARD: 'sSsSGS.SSGX', beat: [.72, .58] }, acts: [
            act('drip', 'Meltwater',            '/G-T|',     '/GT-G|',    '/GTG-T|'),
            act('lake', 'Lake jump',            'T-LT-',     'TT-LG-',    'TtT-LG-'),
            act('shelf', 'Icicle shelf',        '=T',        '=T',        '=T'),
            act('bowl', 'Sunny hollow',         '@',         '@',         '@'),
            act('ice', 'Thin ice',              'PP-T-',     'PPP-T-',    'PPPP-T-'),
            act('hill', 'Slushy hill',          'R-B-',      'RB-R-',     'DB-R-'),
            act('rush', 'Snow slide',           '+',         '+',         '+'),
            act('summit', 'Last of the snow',   'T-W.G*',    'TG-W.G*',   'GTt.W.TG*') ] },
        // The snow dog first of all, then snowballs one after another, drifts, and stairs cut in the snow.
        { name: 'Snowball fight', tempo: .9, pace: 1.05, rosettes: ['W', 'S', '^'], scatter: 'hops', wishes: [['spare', 'snowball'], ['streak', 9, 12, 15]],
            rush: { EASY: 's.s.SS.X', MEDIUM: 's.s.SS.SSX', HARD: 's.s.SSS.SSSX', beat: [.62, .5] }, acts: [
            act('dog', 'The snow dog wakes',    'T-WR-',     'TR-WR-',    'TRT-WD-'),
            act('throw', 'First throw',         'RT-R--',    'RTR-R--',   'RTD-RT--'),
            act('stairs', 'Snow stairs',        'SS-T-',     'SSS-T-',    'SSS-TT-'),
            act('bowl', 'Behind the wall',      '@',         '@',         '@'),
            act('drifts', 'Deep drifts',        '/B-B|',     '/BTB-B|',   '/BTB-BT|'),
            act('boughs', 'Snowy boughs',       'UT-U-',     'UT-UTR-',   'UTR-UTt-'),
            act('rush', 'Powder everywhere',    '+',         '+',         '+'),
            act('summit', 'Last throw',         'RT-^T*',    'RTR-^T*',   'DTRT.^Tt*') ] },
        // Among the silver trees in the dark, over the mirror lake, and up to the lights.
        { name: 'Northern lights', tempo: 1.1, pace: .96, rosettes: ['L', '^', 'W'], scatter: 'stars', wishes: [['kicks'], ['spare', 'sapling']],
            ledges: { up: 'ramp', tops: [150, 196, 242], more: [150, 184, 218, 252] },
            rush: { EASY: 'Ss.Ss.SX', MEDIUM: 'Ss.GSs.SSX', HARD: 'Sss.GSss.SSX', beat: [.6, .54] }, acts: [
            act('trees', 'Silver trees',        't.tt-',     't.tt-t-',   'tt.tt.t-'),
            act('lake', 'The mirror lake',      'G-LT-',     'GT-LT-',    'GTG-LT-'),
            act('rush', 'Sparkling powder',     '+',         '+',         '+'),
            act('shelf', 'Up to the lights',    '=T',        '=T',        '=T'),
            act('bowl', 'Under the glow',       '@',         '@',         '@'),
            act('lips', 'Twin lips',            '^^T-',      '^^T-',      '^^Tt-'),
            act('hollow', 'Blue hollow',        '/t-B|',     '/tt.B|',    '/tBt-R|'),
            act('summit', 'The long flight',    'T-LW.T*',   'T-LW.T*',   'TG.LW.Tt*') ] }
    ],
    coast: [
        { name: 'Fair tide', wishes: [['dry'], ['spare', 'crabs']] },
        // The sea has gone out: the mud flats, stairs up the reef, and the longest row of rocks there is.
        { name: 'Low tide', tempo: 1.03, room: { HARD: 1.14 }, rosettes: ['S', 'P', 'W'], scatter: 'hops', wishes: [['stones'], ['streak', 9, 12, 15]],
            rush: { EASY: 'sSsS.sX', MEDIUM: 'sSsS.GsSX', HARD: 'sSsSs.GsSSX', beat: [.74, .54] }, acts: [
            act('flats', 'The mud flats',       'C-T-',      'CT.C-',     'CTC-t-'),
            act('reef', 'Up the reef',          'SS-G-',     'SSS-G-',    'SSS-GT-'),
            act('scatter', 'Washed ashore',     '+',         '+',         '+'),
            act('pools', 'Rock pools',          'PPPP-',     'PPPPP-T-',  'PPPPPP-T-'),
            act('bowl', 'Out of the sun',       '@',         '@',         '@'),
            act('dunes', 'High dunes',          '/t-T|',     '/tT-t|',    '/Tt-T|'),
            act('channel', 'The last channel',  'G-LT-',     'GT-LT-',    'GT-LTt-'),
            act('sunset', 'Long sands',         'T-W.T*',    'TT-W.C*',   'TG.W.TC*') ] },
        // Crabs everywhere, at a trot. The king's castle comes early, and the driftwood last of all.
        { name: 'Crab parade', tempo: .88, pace: 1.04, rosettes: ['^', 'W', '='], scatter: 'gusts', wishes: [['spare', 'crabs'], ['close']],
            ledges: { up: 'ramp', tops: [176, 150, 176], more: [176, 150, 176, 150], dive: true },
            rush: { EASY: 'ss.SS.sX', MEDIUM: 'ss.SS.ssSX', HARD: 'ss.SS.ss.SSSX', beat: [.64, .5] }, acts: [
            act('march', 'The march past',      'CT-C--',    'CTC-T--',   'CTC-TC--'),
            act('jump', 'Sand jump',            '^C-',       '^CT-',      '^CTC-'),
            act('castle', 'The king’s castle',  'T.WT-',     'TC.WT-',    'TtC.WT-'),
            act('bowl', 'Ice cream stop',       '@',         '@',         '@'),
            act('balls', 'Beach balls',         'RT-R-',     'RTR-T-',    'RTD-RT-'),
            act('pier', 'The promenade',        '=C-',       '=C-',       '=CT-'),
            act('arches', 'Driftwood arches',   '/UT-C|',    '/UTC-UT|',  '/UTC-UTt|'),
            act('scatter', 'Parade home',       '+',         '+',         '+') ] },
        // Lanterns on the water, and all the time in the world: two lagoons to fly over, a dive off the pier.
        { name: 'Lantern night', tempo: 1.12, pace: .94, room: { HARD: 1.14 }, rosettes: ['=', 'L', 'W'], scatter: 'stars', wishes: [['kicks'], ['half', 'second']],
            ledges: { up: 'ramp', tops: [150, 190], more: [150, 190, 150], dive: true },
            rush: { EASY: 'sS.sS.sX', MEDIUM: 'sS.sS.G.SX', HARD: 'sS.sSs.G.SSX', beat: [.62, .52] }, acts: [
            act('pier', 'Lights on the pier',   'T-=',       'T.T-=',     'TtT-='),
            act('lagoon', 'Lantern lagoon',     'G-LT-',     'GT-LT-',    'GTG-LG-'),
            act('dunes', 'Sleeping dunes',      '/U-T|',     '/UT.T|',    '/UTt-T|'),
            act('bowl', 'Beach fire',           '@',         '@',         '@'),
            act('scatter', 'Midnight dash',     '+',         '+',         '+'),
            act('sand', 'Cool sand',            'T.C-',      'TC.t-',     'TC.t-'),
            act('deep', 'Moon on the water',    'T-LG-',     'TT-LG-',    'TG-LT-'),
            act('sunset', 'Last lantern',       'T-W.T*',    'TC-W.T*',   'TC.W.Tt*') ] }
    ],
    forest: [
        { name: 'Mushroom morning', wishes: [['kicks'], ['streak', 8, 10, 12]] },
        // The brook is up: puddles first, branches down early, then stones, and a deep pool.
        { name: 'After the rain', rosettes: ['M', 'P', 'W'], scatter: 'waves', wishes: [['dry'], ['spare', 'rootwall']],
            rush: { EASY: 'sSsG.SsX', MEDIUM: 'sSsG.SSGsX', HARD: 'sSssG.SSsGSX', beat: [.68, .56] }, acts: [
            act('puddles', 'Puddle path',       'G-M-G-',    'GT-M-G-',   'GTG-M-tG-'),
            act('oak', 'Falling branches',      '+',         '+',         '+'),
            act('ferns', 'Dripping ferns',      '/UG-t|',    '/UG-Ut|',   '/tUG-Ut|'),
            act('stones', 'Mossy stones',       'PP-t-',     'PPP-t-',    'PPPP-t-'),
            act('bowl', 'Fern hollow',          '@',         '@',         '@'),
            act('logs', 'Slippery logs',        'B-G-',      'BG-tG-',    'BGT-GB-'),
            act('pool', 'The deep pool',        'T-MLT-',    'T-MLT-',    'Tt-MLG-'),
            act('clearing', 'Sun comes out',    'T-MW.G*',   'TG-MW.T*',  'GTt.MW.TG*') ] },
        // Leaves come down, quick and dry: low branches, ramps instead of mushrooms, steps cut in a trunk, and a storm of leaves to the gate.
        { name: 'Falling leaves', tempo: .9, pace: 1.05, rosettes: ['^', 'W', 'S'], scatter: 'gusts', jumps: true, wishes: [['half', 'first'], ['close']],
            rush: { EASY: 's.Ss.SSX', MEDIUM: 's.Ss.SSs.SX', HARD: 's.Sss.SSss.SSX', beat: [.6, .52] }, acts: [
            act('low', 'Low branches',          '/UTU-|',    '/UTR-Ut|',  '/UTR-UTt|'),
            act('ramp', 'Off the log pile',     '^T-R-',     '^TB-R-',    '^TBT-D-'),
            act('logs', 'Log walk',             'BT-T--',    'BTB-t--',   'BTB-Tt--'),
            act('bowl', 'Acorn corner',         '@',         '@',         '@'),
            act('tree', 'The owl’s tree',       'T.WT-',     'BT.WT-',    'BTt.WTt-'),
            act('steps', 'Up the old trunk',    'SS-R-',     'SSS-RT-',   'SSS-DT-'),
            act('wind', 'Windy hollow',         'RT-R-',     'RTR-T-',    'DTR-TR-'),
            act('oak', 'Leaf storm',            '+',         '+',         '+') ] },
        // Fireflies, and long slow bounces: the canopy in the dark, then chain after chain of mushrooms.
        { name: 'Firefly night', tempo: 1.1, pace: .95, rosettes: ['=', 'M', 'W'], scatter: 'stars', wishes: [['kicks'], ['spare', 'stump']],
            ledges: { up: 'spring', tops: [204, 164, 204, 164], more: [210, 170, 210, 170, 210] },
            rush: { EASY: 'ss.S.ss.SX', MEDIUM: 'ss.S.sG.SSX', HARD: 'ss.S.ssG.SSSX', beat: [.6, .54] }, acts: [
            act('dark', 'Quiet trees',          'T.t-',      'T.tT-',     'T.tT.t-'),
            act('canopy', 'The dark canopy',    '=B-',       '=B-',       '=BT-'),
            act('brook', 'Glowing brook',       'G-UT-',     'G.T-UG-',   'GT.G-UT-'),
            act('bowl', 'Moon puddle',          '@',         '@',         '@'),
            act('ring', 'The long ring',        'MMM-T-',    'MMM-T-',    'MMM-TT-'),
            act('oak', 'Fireflies up',          '+',         '+',         '+'),
            act('bounce', 'Over the pond',      '/T-T|',     '/T.TT|',    '/TB.T|'),
            act('clearing', 'The owl wakes',    'MMW.T*',    'T-MMW.T*',  'TG.MMW.Tt*') ] }
    ],
    ember: [
        { name: 'Crystal dusk', wishes: [['dry'], ['kicks']] },
        // The glow rises: vents to start with, a lake of it, and columns that climb out of it.
        { name: 'Rising glow', tempo: 1.06, pace: .97, room: { HARD: 1.14 }, rosettes: ['L', 'P', 'W'], stones: { top: 78, climb: 30 }, scatter: 'waves', wishes: [['stones'], ['streak', 9, 12, 15]],
            rush: { EASY: 'sSsG.sSX', MEDIUM: 'sSsG.sSGSX', HARD: 'sSssG.sSGSSX', beat: [.7, .56] }, acts: [
            act('vents', 'Two warm breaths',    'MMB-',      'MMT-B-',    'MMT-BG-'),
            act('cracks', 'Cracks in the ground', 'G-TG-',   'GT-G-T-',   'GTG-Tt-'),
            act('lake', 'The bright lake',      'T-LT-',     'Tt-LT-',    'TtT-LG-'),
            act('stairs', 'Columns in the glow', 'PPPP-',    'PPPP-T-',   'PPPPP-T-'),
            act('bowl', 'Cool cave',            '@',         '@',         '@'),
            act('ridge', 'Warm ridge',          '/T-U|',     '/TT-UT|',   '/Tt-UT|'),
            act('glow', 'Through the glow',     '+',         '+',         '+'),
            act('home', 'Edge of the glow',     'G-W.T*',    'TG-W.G*',   'TG.W.TG*') ] },
        // The hill shakes itself, quick and by daylight: the crystals break first, and the geode stands in the middle.
        { name: 'Rolling rocks', tempo: .9, pace: 1.05, rosettes: ['M', 'W', 'S'], scatter: 'hops', wishes: [['spare', 'lavarock'], ['half', 'first']],
            rush: { EASY: 'sSs.SS.X', MEDIUM: 'sSs.SSs.SX', HARD: 'sSss.SSs.SSX', beat: [.66, .5] }, acts: [
            act('shake', 'The first rumble',    'RT-R--',    'RTR-T--',   'RTD-TR--'),
            act('glow', 'Crystal stampede',     '+',         '+',         '+'),
            act('vents', 'Puffing vents',       'MT-R-',     'MMTR-',     'MMTRT-'),
            act('cinders', 'Cinder heaps',      '/B-B|',     '/BTB-B|',   '/BTB-BT|'),
            act('bowl', 'A quiet spell',        '@',         '@',         '@'),
            act('geode', 'The great geode',     'R.WT-',     'TR.WT-',    'TDT.WT-'),
            act('steps', 'Column stairs',       'SS-B-',     'SSS-BT-',   'SSS-BT-'),
            act('arches', 'Out from the arches', 'UT-UT*',   'UTR-UTR*',  'UTR-UTTR*') ] },
        // Stars fall all night. Crystals in long rows, and more time in the air than on the ground.
        { name: 'Shooting stars', tempo: 1.06, pace: 1.02, rosettes: ['L', 'M', 'W'], scatter: 'stars', wishes: [['kicks'], ['spare', 'crystal']],
            rush: { EASY: 'S.S.ss.SX', MEDIUM: 'S.S.ssG.SSX', HARD: 'S.SS.sssG.SSX', beat: [.58, .56] }, acts: [
            act('row', 'The long row',          'TTT-',      'TTTT-',     'TTTTT-'),
            act('glow', 'Wish on one',          '+',         '+',         '+'),
            act('dark', 'Dark water of light',  'G-LT-',     'GT-LT-',    'GTG-LT-'),
            act('ridge', 'Night ridge',         '/tT.B|',    '/t.Tt|',    '/TtT.B|'),
            act('bowl', 'Star shelf',           '@',         '@',         '@'),
            act('vents', 'Three warm breaths',  'MMM-T-',    'MMM-T-',    'MMMM-T-'),
            act('stairs', 'Columns in the dark', 'PP-',      'PPP-',      'PPP-T-'),
            act('home', 'The highest vent',     'T-MMW.T*',  'Tt-MMW.T*', 'TtG.MMW.Tt*') ] }
    ]
});

// The day in one record: its score, with what it does not say taken from the trail's first day.
const TrailDays = {
    COUNT: 4,
    of(trackId, day = 1) {
        const made = TrailDays.made ||= {}, key = `${trackId}:${day}`; if (made[key]) return made[key];
        const base = TRAIL_SCORES[trackId], own = TRAIL_DAYS[trackId]?.[day - 1]; if (!own) throw new Error(`No day ${day} on ${trackId}`);
        return made[key] = Object.freeze({ ...base, ...own, day });
    },
    name(trackId, day) { return TRAIL_DAYS[trackId]?.[day - 1]?.name || ''; }
};
// What the dog past the gate is hoping for today. Two to a day, one at a time, then always the same
// last one: a better run than the best. Never needed, and never something the card at the end counts
// anyway. `ask` finishes the sentence "Neet's wish: ...", `done` says that it came true. `now` tells
// whether it has come true already, `last` whether it has at the gate, `lost` that it can't any more.
const WISH_KINDS = Object.freeze({
    streak: { ask: ({ n }) => `clear ${n} things in a row`, done: ({ n }) => `${n} in a row, just as hoped.`, now: (g, { n }) => g.bestStreak >= n },
    ledges: { ask: () => 'stay up on the ledges to the very end', done: () => 'All the way along the ledges.', now: g => { const up = g.course.platforms.filter(p => !p.front); return up.length > 0 && up.every(p => p.trodden); },
        lost: g => { const up = g.course.platforms.filter(p => !p.front); return up.length > 0 && up.at(-1).worldEnd < g.distance && !up.every(p => p.trodden); } },
    dry: { ask: () => 'dry paws all the way home', done: () => 'Dry paws all the way home.', last: () => true, lost: g => g.wetPaws > 0 },
    stones: { ask: () => 'dry paws on the stepping stones', done: () => 'Over the stones with dry paws.', now: g => { const stones = g.course.obstacles.filter(o => o.crossing); return stones.length > 0 && stones.every(o => o.passed); },
        lost: g => g.course.obstacles.some(o => o.crossing && o.wet) || g.course.platforms.some(p => p.stone && p.climbed) },
    kicks: { ask: g => g.course.surfaces.some(s => !s.climb) ? `a press just before every ${g.course.track.id === 'ember' ? 'vent' : 'mushroom'}` : 'a press at the very top of every ramp', done: () => 'Perfect timing, every time.', last: () => true, lost: g => g.course.surfaces.some(s => s.used && !s.kicked) },
    spare: { ask: ({ things }) => `get past ${things} without a touch`, done: ({ things }) => `Past ${things} without a touch.`, last: () => true, lost: (g, { kind }) => g.bumped.has(kind) },
    close: { ask: () => 'one very close call', done: () => 'That was a close one.', now: g => g.closeCalls > 0 },
    half: { ask: ({ part }) => part === 'first' ? 'no bumps before the water bowl' : 'no bumps after the water bowl', done: ({ part }) => part === 'first' ? 'Not one bump before the water bowl.' : 'Not one bump after the water bowl.',
        now: (g, { part }) => part === 'first' && g.course.bowls[0].reached, last: (g, { part }) => part === 'second',
        lost: (g, { part }) => part === 'first' ? g.damage > 0 : g.bumpsAtBowl !== null && g.damage > g.bumpsAtBowl },
    best: { ask: ({ n }) => `beat your best, ${n.toLocaleString('en-US')}`, done: ({ n }) => `The best was ${n.toLocaleString('en-US')} until now.`, last: (g, { n }) => g.score > n }
});
const WISH_THINGS = Object.freeze({ tumbleweed: 'the tumbleweeds', saguaro: 'the tall saguaros', snowball: 'the snowballs', sapling: 'the snowy saplings', crabs: 'the crabs', rootwall: 'the walls of roots', stump: 'the stumps', lavarock: 'the lava rocks', crystal: 'the crystals' });
class Wish {
    // The next one still open on this day, or none. A trail met for the first time asks for nothing.
    static next(game, days) {
        const { score, day, mode } = game.course, written = score.wishes?.[days.wishes[day - 1]], best = Math.floor(game.previousRecord?.score || 0); if (day === 1 && !days.home[0]) return null;
        if (!written) return best ? new Wish('best', { n: best }) : null;
        const [kind, ...with_] = written;
        return new Wish(kind, { n: with_[mode.step - 1] ?? with_[0], part: with_[0], kind: with_[0], things: WISH_THINGS[with_[0]] });
    }
    constructor(kind, about) { this.kind = kind; this.about = about; this.true = this.lost = false; }
    text(part, game) { const say = WISH_KINDS[this.kind][part]; return this.kind === 'kicks' && part === 'ask' ? say(game) : say(this.about); }
    // Looked at a few times a second, and once more at the gate. It comes true or is lost once, and stays so.
    look(game, home = false) {
        if (this.true || this.lost) return false; const { now, last, lost } = WISH_KINDS[this.kind];
        if (lost?.(game, this.about)) { this.lost = true; return false; }
        return this.true = Boolean(now?.(game, this.about) || home && last?.(game, this.about));
    }
}
if (typeof module !== 'undefined') module.exports = { TRAIL_DAYS, TrailDays, WISH_KINDS, Wish };
