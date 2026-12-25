// Four days on every trail. The first is the one in js/trails.js. The next two come round in
// turn, and the fourth, a special one, opens when the first three have been brought home. Each
// is written out by hand like the first (same letters, same rules), and each has its own light
// (js/trail-light.js), its own name, and two wishes from the dog who waits past the gate.
//
// Nothing is ever dealt at random. The day that is up is the same day however often it is
// tried, and it changes only when the dog has come home, or when the player picks another.

const TRAIL_DAYS = Object.freeze({
    texas: [
        { name: 'Clear skies', wishes: [['streak', 8, 10, 12], ['ledges']] },
        // The creek is out of its banks: stones, then a lake, then the ledges above the flood.
        { name: 'High water', rosettes: ['P', 'L', 'W'], scatter: 'waves', wishes: [['dry'], ['kicks']],
            ledges: { up: 'ramp', tops: [168, 150, 196], more: [168, 150, 196, 176] },
            rush: { EASY: 'sSGsSsX', MEDIUM: 'sSGsSGsSX', HARD: 'sSGssSGsSSX', beat: [.86, .56] }, acts: [
            act('ford', 'The ford',             'PP-T-',     'PPP-T-',    'PPP-Tt-'),
            act('bend', 'River bend',           '/G-T|',     '/GT-G|',    '/GTG-t|'),
            act('flood', 'The wide water',      'T-LT-',     'Tt-LT-',    'TtT-LG-'),
            act('bowl', 'High ground',          '@',         '@',         '@'),
            act('wade', 'Muddy bank',           'R-G-',      'RT-G-',     'D-GT-'),
            act('ledges', 'Above the flood',    '=T',        '=T',        '=T'),
            act('stampede', 'Splash and dash',  '+',         '+',         '+'),
            act('home', 'Last crossing',        'G-W.T*',    'TG-W.T*',   'GTG.W.Tt*') ] },
        // Everything rolls, and the stampede runs all the way home.
        { name: 'Tumbleweed wind', rosettes: ['^', 'S', 'W'], scatter: 'gusts', wishes: [['spare', 'tumbleweed'], ['smash']],
            rush: { EASY: 'sSsSs.X', MEDIUM: 'sSssSSs.X', HARD: 'sSssSSssS.X', beat: [.8, .5] }, acts: [
            act('range', 'Open range',          'R-RT-',     'RR-TT-',    'RT-DRT-'),
            act('jump', 'The jump-off',         '^T-',       '^TT-',      '^TR-'),
            act('meadow', 'Hay meadow',         '/B-T|',     '/BT-B|',    '/BTB-t|'),
            act('mesa', 'Mesa steps',           'SS-R-',     'SSS-R-',    'SSS-D-'),
            act('bowl', 'Out of the wind',      '@',         '@',         '@'),
            act('corral', 'The corral',         'T-UT-',     'Tt-URT-',   'TtT-UDT-'),
            act('mound', 'Harvest mound',       'Tt-WT-',    'TB-WTt-',   'TBt.WTT-'),
            act('stampede', 'Stampede home',    '+',         '+',         '+') ] },
        // By starlight, the high way round: up on the ledges early, and one ramp after another.
        { name: 'Starlight', rosettes: ['=', '^', 'W'], scatter: 'stars', wishes: [['kicks'], ['treats', .85, .8, .75]],
            ledges: { up: 'ramp', tops: [226, 188, 150, 188], more: [240, 204, 168, 204, 240] },
            rush: { EASY: 'ss.SS.sX', MEDIUM: 'ss.SS.G.sX', HARD: 'sss.SSS.G.sSX', beat: [.7, .52] }, acts: [
            act('dusk', 'Lights out',           'TtT-',      'TtTt-',     'TtTt-'),
            act('ledges', 'The high road',      '=T-',       '=T-',       '=Tt-'),
            act('camp', 'Round the campfire',   'B-tB-',     'BT-B-',     'BTB-T-'),
            act('stampede', 'Moonlit stampede', '+',         '+',         '+'),
            act('cactus', 'Sleeping cactus',    '/t-tt|',    '/tt-tt|',   '/ttt-tt|'),
            act('bowl', 'Quiet water',          '@',         '@',         '@'),
            act('ramps', 'Two in the air',      '^^T-',      '^^T-',      '^^TG-'),
            act('home', 'Under the stars',      'U-W.T*',    'UT-W.T*',   'UTR.W.Tt*') ] }
    ],
    alpine: [
        { name: 'Powder day', wishes: [['kicks'], ['ledges']] },
        // Everything drips: stones over thin ice, meltwater, a jump over the lake before the shelf.
        { name: 'The big melt', rosettes: ['P', '=', 'W'], scatter: 'waves', wishes: [['dry'], ['half', 'second']],
            ledges: { up: 'ramp', tops: [150, 190, 150], more: [150, 186, 150, 186] },
            rush: { EASY: 'sSs.SGX', MEDIUM: 'sSsGS.SGX', HARD: 'sSsSGS.SSGX', beat: [.72, .58] }, acts: [
            act('ice', 'Thin ice',              'PP-T-',     'PPP-T-',    'PPPP-T-'),
            act('drip', 'Meltwater',            '/G-T|',     '/GT-G|',    '/GTG-T|'),
            act('hill', 'Slushy hill',          'R-B-',      'RB-R-',     'DB-R-'),
            act('lake', 'Lake jump',            'T-LT-',     'TT-LG-',    'TtT-LG-'),
            act('bowl', 'Sunny hollow',         '@',         '@',         '@'),
            act('shelf', 'Icicle shelf',        '=T',        '=T',        '=T'),
            act('rush', 'Snow slide',           '+',         '+',         '+'),
            act('summit', 'Last of the snow',   'T-W.G*',    'TG-W.G*',   'GTt.W.TG*') ] },
        // Snowballs one after another, drifts, stairs cut in the snow, and boughs to stay under.
        { name: 'Snowball fight', rosettes: ['S', '^', 'W'], scatter: 'hops', wishes: [['spare', 'snowball'], ['streak', 9, 12, 15]],
            rush: { EASY: 's.s.SS.X', MEDIUM: 's.s.SS.SSX', HARD: 's.s.SSS.SSSX', beat: [.62, .5] }, acts: [
            act('throw', 'First throw',         'R-RT-',     'RR-TR-',    'RD-RT-'),
            act('stairs', 'Snow stairs',        'SS-T-',     'SSS-T-',    'SSS-TT-'),
            act('drifts', 'Deep drifts',        '/B-B|',     '/BT-B|',    '/BTB-B|'),
            act('boughs', 'Snowy boughs',       'UT-UT-',    'UT-UTt-',   'TUT-UTt-'),
            act('bowl', 'Behind the wall',      '@',         '@',         '@'),
            act('lip', 'Over the top',          '^RT-',      '^RTt-',     '^DTt-'),
            act('rush', 'Powder everywhere',    '+',         '+',         '+'),
            act('summit', 'Last throw',         'R-W.T*',    'TR-W.T*',   'TTD.W.Tt*') ] },
        // Lip after lip in the dark, the shelf high up, and a lake with the sky in it.
        { name: 'Northern lights', rosettes: ['^', 'L', 'W'], scatter: 'stars', wishes: [['kicks'], ['clean']],
            ledges: { up: 'ramp', tops: [150, 196, 242], more: [150, 184, 218, 252] },
            rush: { EASY: 'Ss.Ss.SX', MEDIUM: 'Ss.GSs.SSX', HARD: 'Sss.GSss.SSX', beat: [.6, .54] }, acts: [
            act('lips', 'Twin lips',            '^^T-',      '^^T-',      '^^Tt-'),
            act('trees', 'Silver trees',        'tt-tt-',    'tt-Tt-',    'ttT-tt-'),
            act('lake', 'The mirror lake',      'G-LT-',     'GT-LT-',    'GTG-LT-'),
            act('bowl', 'Under the glow',       '@',         '@',         '@'),
            act('shelf', 'Up to the lights',    '=T',        '=T',        '=T'),
            act('rush', 'Sparkling powder',     '+',         '+',         '+'),
            act('hollow', 'Blue hollow',        '/T-B|',     '/TT-B|',    '/TBT-R|'),
            act('summit', 'The long flight',    '^W.T*',     'T-^W.T*',   'TG.^W.Tt*') ] }
    ],
    coast: [
        { name: 'Fair tide', wishes: [['dry'], ['spare', 'crabs']] },
        // The sea has gone out: long rows of rocks, pools, and stairs up the reef.
        { name: 'Low tide', rosettes: ['P', 'S', 'W'], scatter: 'hops', wishes: [['stones'], ['streak', 9, 12, 15]],
            rush: { EASY: 'sSsS.sX', MEDIUM: 'sSsS.GsSX', HARD: 'sSsSs.GsSSX', beat: [.74, .54] }, acts: [
            act('pools', 'Rock pools',          'PPP-',      'PPPP-T-',   'PPPPP-T-'),
            act('flats', 'The mud flats',       'C-T-',      'CT-C-',     'CTC-t-'),
            act('reef', 'Up the reef',          'SS-G-',     'SSS-G-',    'SSS-GT-'),
            act('dunes', 'High dunes',          '/t-T|',     '/tT-t|',    '/TtT-t|'),
            act('bowl', 'Out of the sun',       '@',         '@',         '@'),
            act('channel', 'The last channel',  'G-LT-',     'GT-LT-',    'GTG-LT-'),
            act('scatter', 'Washed ashore',     '+',         '+',         '+'),
            act('sunset', 'Long sands',         'T-W.T*',    'TT-W.C*',   'TtG.W.TC*') ] },
        // Crabs everywhere, beach balls with them, and the driftwood last of all.
        { name: 'Crab parade', rosettes: ['^', '=', 'W'], scatter: 'gusts', wishes: [['spare', 'crabs'], ['smash']],
            ledges: { up: 'ramp', tops: [176, 150, 176], more: [176, 150, 176, 150], dive: true },
            rush: { EASY: 'ss.SS.sX', MEDIUM: 'ss.SS.ssSX', HARD: 'ss.SS.ss.SSSX', beat: [.64, .5] }, acts: [
            act('march', 'The march past',      'C-CT-',     'CC-TC-',    'CCT-C-'),
            act('balls', 'Beach balls',         'R-TR-',     'RT-R-',     'RC-DT-'),
            act('jump', 'Sand jump',            '^C-',       '^CT-',      '^CT-'),
            act('arches', 'Driftwood arches',   '/UT-C|',    '/UT-UC|',   '/TUT-UC|'),
            act('bowl', 'Ice cream stop',       '@',         '@',         '@'),
            act('pier', 'The promenade',        '=C-',       '=C-',       '=CT-'),
            act('castle', 'The king’s castle',  'T-WT-',     'Tt-WT-',    'TtC.WT-'),
            act('scatter', 'Parade home',       '+',         '+',         '+') ] },
        // Lanterns on the water: two lagoons to fly over and two dives off the pier.
        { name: 'Lantern night', rosettes: ['=', 'L', 'W'], scatter: 'stars', wishes: [['kicks'], ['half', 'second']],
            ledges: { up: 'ramp', tops: [150, 190], more: [150, 190, 150], dive: true },
            rush: { EASY: 'sS.sS.sX', MEDIUM: 'sS.sS.G.SX', HARD: 'sS.sSs.G.SSX', beat: [.62, .52] }, acts: [
            act('pier', 'Lights on the pier',   'T-=',       'TT-=',      'TtT-='),
            act('sand', 'Cool sand',            'T-CT-',     'TC-t-',     'TCT-t-'),
            act('lagoon', 'Lantern lagoon',     'G-LT-',     'GT-LT-',    'GTG-LG-'),
            act('dunes', 'Sleeping dunes',      '/U-T|',     '/UT-T|',    '/UTt-T|'),
            act('bowl', 'Beach fire',           '@',         '@',         '@'),
            act('deep', 'Moon on the water',    'PP-T-',     'PPP-T-',    'PPP-TT-'),
            act('scatter', 'Midnight dash',     '+',         '+',         '+'),
            act('sunset', 'Last lantern',       '^W.T*',     'T-^W.T*',   'TC.^W.Tt*') ] }
    ],
    forest: [
        { name: 'Mushroom morning', wishes: [['kicks'], ['streak', 8, 10, 12]] },
        // The brook is up: stones first, water at every turn, and mushrooms big with rain.
        { name: 'After the rain', rosettes: ['P', 'M', 'W'], scatter: 'waves', wishes: [['dry'], ['treats', .85, .8, .75]],
            rush: { EASY: 'sSsG.SsX', MEDIUM: 'sSsG.SSGsX', HARD: 'sSssG.SSsGSX', beat: [.68, .56] }, acts: [
            act('stones', 'Mossy stones',       'PP-T-',     'PPP-T-',    'PPPP-T-'),
            act('puddles', 'Puddle path',       'G-M-',      'GT-M-',     'GTG-M-'),
            act('ferns', 'Dripping ferns',      '/UG-T|',    '/UG-UT|',   '/TUG-UT|'),
            act('pool', 'The deep pool',        'T-MLT-',    'T-MLT-',    'Tt-MLG-'),
            act('bowl', 'Fern hollow',          '@',         '@',         '@'),
            act('logs', 'Slippery logs',        'B-Gt-',     'BG-tG-',    'BGT-GB-'),
            act('oak', 'Falling branches',      '+',         '+',         '+'),
            act('clearing', 'Sun comes out',    'T-MW.G*',   'TG-MW.T*',  'GTt.MW.TG*') ] },
        // Leaves come down: logs to clear, steps cut in a trunk, ramps instead of mushrooms.
        { name: 'Falling leaves', rosettes: ['S', '^', 'W'], scatter: 'gusts', jumps: true, wishes: [['smash'], ['half', 'first']],
            rush: { EASY: 's.Ss.SSX', MEDIUM: 's.Ss.SSs.SX', HARD: 's.Sss.SSss.SSX', beat: [.6, .52] }, acts: [
            act('logs', 'Log walk',             'BT-T-',     'BT-Bt-',    'BTB-Tt-'),
            act('steps', 'Up the old trunk',    'SS-R-',     'SSS-R-',    'SSS-D-'),
            act('ramp', 'Off the log pile',     '^T-',       '^TB-',      '^TBT-'),
            act('low', 'Low branches',          '/UTU-|',    '/UT-Ut|',   '/UT-UTt|'),
            act('bowl', 'Acorn corner',         '@',         '@',         '@'),
            act('wind', 'Windy hollow',         'R-TR-',     'RT-R-',     'DT-RT-'),
            act('oak', 'Leaf storm',            '+',         '+',         '+'),
            act('clearing', 'The owl’s tree',   'BT-W.T*',   'BTt-W.T*',  'BTtB.W.Tt*') ] },
        // Fireflies and long chains: bounce after bounce, then the canopy in the dark.
        { name: 'Firefly night', rosettes: ['M', '=', 'W'], scatter: 'stars', wishes: [['kicks'], ['clean']],
            ledges: { up: 'spring', tops: [204, 164, 204, 164], more: [210, 170, 210, 170, 210] },
            rush: { EASY: 'ss.S.ss.SX', MEDIUM: 'ss.S.sG.SSX', HARD: 'ss.S.ssG.SSSX', beat: [.6, .54] }, acts: [
            act('ring', 'The long ring',        'MMM-T-',    'MMM-T-',    'MMM-TT-'),
            act('dark', 'Quiet trees',          'Tt-t-',     'Tt-T-',     'TtT-t-'),
            act('canopy', 'The dark canopy',    '=B-',       '=B-',       '=BT-'),
            act('bowl', 'Moon puddle',          '@',         '@',         '@'),
            act('brook', 'Glowing brook',       'G-UT-',     'GT-UG-',    'GTG-UT-'),
            act('oak', 'Fireflies up',          '+',         '+',         '+'),
            act('bounce', 'Over the pond',      '/T-T|',     '/TT-T|',    '/TBT-T|'),
            act('clearing', 'The owl wakes',    'MMW.T*',    'T-MMW.T*',  'TG.MMW.Tt*') ] }
    ],
    ember: [
        { name: 'Crystal dusk', wishes: [['dry'], ['kicks']] },
        // The glow rises: columns, vents over lakes of it, and barely a dry stretch before the bowl.
        { name: 'Rising glow', rosettes: ['P', 'L', 'W'], stones: { top: 78, climb: 30 }, scatter: 'waves', wishes: [['stones'], ['streak', 9, 12, 15]],
            rush: { EASY: 'sSsG.sSX', MEDIUM: 'sSsG.sSGSX', HARD: 'sSssG.sSGSSX', beat: [.7, .56] }, acts: [
            act('stairs', 'First columns',      'PPP-',      'PPP-T-',    'PPPP-T-'),
            act('cracks', 'Cracks in the ground', 'G-TG-',   'GT-G-',     'GTG-T-'),
            act('lake', 'The bright lake',      'T-LT-',     'Tt-LT-',    'TtT-LG-'),
            act('ridge', 'Warm ridge',          '/T-U|',     '/TT-UT|',   '/TtT-UT|'),
            act('bowl', 'Cool cave',            '@',         '@',         '@'),
            act('vents', 'Two warm breaths',    'MMB-',      'MMT-B-',    'MMT-BG-'),
            act('glow', 'Through the glow',     '+',         '+',         '+'),
            act('home', 'Edge of the glow',     'G-W.T*',    'TG-W.G*',   'GTG.W.TG*') ] },
        // The hill shakes itself: rocks roll, cinders pile up, and the crystals break last.
        { name: 'Rolling rocks', rosettes: ['S', 'M', 'W'], scatter: 'hops', wishes: [['spare', 'lavarock'], ['smash']],
            rush: { EASY: 'sSs.SS.X', MEDIUM: 'sSs.SSs.SX', HARD: 'sSss.SSs.SSX', beat: [.66, .5] }, acts: [
            act('shake', 'The first rumble',    'R-TR-',     'RT-R-',     'RT-DTR-'),
            act('steps', 'Column stairs',       'SS-B-',     'SSS-B-',    'SSS-BT-'),
            act('vents', 'Puffing vents',       'MT-R-',     'MMT-R-',    'MMT-D-'),
            act('cinders', 'Cinder heaps',      '/B-B|',     '/BT-B|',    '/BTB-B|'),
            act('bowl', 'A quiet spell',        '@',         '@',         '@'),
            act('arches', 'Stone arches',       'UT-UTt-',   'UTt-UT-',   'UTt-UTT-'),
            act('geode', 'The great geode',     'R-WT-',     'TR-WT-',    'TD.WTt-'),
            act('glow', 'Crystal stampede',     '+',         '+',         '+') ] },
        // Stars fall all night. Crystals in long rows, and more time in the air than on the ground.
        { name: 'Shooting stars', rosettes: ['M', 'L', 'W'], scatter: 'stars', wishes: [['kicks'], ['clean']],
            rush: { EASY: 'S.S.ss.SX', MEDIUM: 'S.S.ssG.SSX', HARD: 'S.SS.sssG.SSX', beat: [.58, .56] }, acts: [
            act('vents', 'Three warm breaths',  'MMM-T-',    'MMM-T-',    'MMM-TT-'),
            act('row', 'The long row',          'TTT-',      'TTTT-',     'TTTTT-'),
            act('dark', 'Dark water of light',  'G-LT-',     'GT-LT-',    'GTG-LT-'),
            act('bowl', 'Star shelf',           '@',         '@',         '@'),
            act('ridge', 'Night ridge',         '/tT-B|',    '/tTt-B|',   '/TtT-Bt|'),
            act('glow', 'Wish on one',          '+',         '+',         '+'),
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
// What the dog past the gate is hoping for today. One at a time, never needed, and always about
// something this day is full of: `ask` finishes the sentence "Neet's wish: ...", `done` says it
// came true. `now` tells whether it has come true already, `last` whether it has at the gate.
const WISH_KINDS = Object.freeze({
    streak: { ask: ({ n }) => `clear ${n} things in a row`, done: ({ n }) => `${n} in a row, just as hoped.`, now: (g, { n }) => g.bestStreak >= n },
    ledges: { ask: () => 'stay up on the ledges to the very end', done: () => 'All the way along the ledges.', now: g => { const up = g.course.platforms.filter(p => !p.front); return up.length > 0 && up.every(p => p.trodden); } },
    dry: { ask: () => 'dry paws all the way home', done: () => 'Dry paws all the way home.', last: g => !g.wetPaws },
    stones: { ask: () => 'dry paws on the stepping stones', done: () => 'Over the stones with dry paws.', now: g => { const stones = g.course.obstacles.filter(o => o.crossing); return stones.length > 0 && stones.every(o => o.passed) && !stones.some(o => o.wet) && !g.course.platforms.some(p => p.stone && p.climbed); } },
    kicks: { ask: g => g.course.surfaces.some(s => !s.climb) ? `a perfect ${g.course.track.id === 'ember' ? 'press at every vent' : 'bounce off every mushroom'}` : 'a perfect press at every ramp', done: () => 'Perfect timing, every time.', last: g => g.course.surfaces.every(s => s.kicked) },
    spare: { ask: ({ things }) => `get past ${things} without a touch`, done: ({ things }) => `Past ${things} without a touch.`, last: (g, { kind }) => !g.bumped.has(kind) },
    smash: { ask: () => 'smash everything there is to smash', done: () => 'Nothing left to smash.', now: g => g.smashes > 0 && g.smashes >= g.course.obstacles.filter(o => o.smash).length },
    treats: { ask: ({ n }) => `bring home ${n} treats`, done: ({ n }) => `${n} treats, as promised.`, now: (g, { n }) => g.treats >= n },
    half: { ask: ({ part }) => part === 'first' ? 'no bumps before the water bowl' : 'no bumps after the water bowl', done: ({ part }) => part === 'first' ? 'Not one bump before the water bowl.' : 'Not one bump after the water bowl.',
        now: (g, { part }) => part === 'first' && g.course.bowls[0].reached && g.bumpsAtBowl === 0, last: (g, { part }) => part === 'second' && g.damage === g.bumpsAtBowl },
    clean: { ask: () => 'not one bump, from the gate to home', done: () => 'Not one bump, from the gate to home.', last: g => !g.damage }
});
const WISH_THINGS = Object.freeze({ tumbleweed: 'the tumbleweeds', snowball: 'the snowballs', crabs: 'the crabs', lavarock: 'the lava rocks', beachball: 'the beach balls' });
class Wish {
    // The next one still open on this day, or none. A trail met for the first time asks for nothing.
    static next(game, days) {
        const { score, day, mode, totalTreats } = game.course, granted = days.wishes[day - 1], written = score.wishes?.[granted]; if (!written || day === 1 && !days.home[0]) return null;
        const [kind, ...with_] = written, pick = with_[mode.step - 1] ?? with_[0];
        return new Wish(kind, { n: kind === 'treats' ? Math.ceil(totalTreats * pick / 5) * 5 : pick, part: with_[0], kind: with_[0], things: WISH_THINGS[with_[0]] });
    }
    constructor(kind, about) { this.kind = kind; this.about = about; this.true = false; }
    text(part, game) { const say = WISH_KINDS[this.kind][part]; return this.kind === 'kicks' && part === 'ask' ? say(game) : say(this.about); }
    // Looked at a few times a second, and once more at the gate. Only ever turns true.
    look(game, home = false) {
        if (this.true) return false; const { now, last } = WISH_KINDS[this.kind];
        return this.true = Boolean(now?.(game, this.about) || home && last?.(game, this.about));
    }
}
if (typeof module !== 'undefined') module.exports = { TRAIL_DAYS, TrailDays, WISH_KINDS, Wish };
