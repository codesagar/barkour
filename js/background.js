// The light on the fitted trails. A run goes from one end of a day to the other: each trail has
// a few moments written out in full, and everything between them is mixed. Nothing here is laid
// over the picture. The things themselves change colour, so the picture stays clean.
//
//   sky  top, middle, horizon      sun   x (share of the view), y, radius     disc, ring  its colours
//   far, mid, near  the hills from back to front, `rim` their sunlit edge    plant  what stands on them
//   ground  the trail, near edge first     edge  the line the paws run on     fleck  marks on it, light and dark
//   bank  raised ground: body top and bottom, top line, seams, cut face
const DAYLIGHT = Object.freeze({
    texas: [
        [0, { sky: ['#2A97E8', '#86D2F6', '#FFEAD2'], sun: [.58, 205, 50], disc: '#FFF6C4', ring: ['#FFF3B45C', '#FFF3B42E'], cloud: ['#FFFFFF', '#DDEFF8'],
            far: '#E88078', band: '#D96E69', mid: '#D9654F', near: '#B9533F', rim: ['#F6A183', '#D96F55'], plant: '#97402F',
            ground: ['#F3B66C', '#D18647'], edge: '#FFD794', fleck: ['#FFD08C', '#D9954F'], bank: ['#EBA65F', '#D98F4E', '#FFDC9A', '#C97F42', '#A85F35'] }],
        [.42, { sky: ['#2889E2', '#7FC8F4', '#FFE4BE'], sun: [.61, 130, 50], disc: '#FFF3AE', ring: ['#FFEFA05C', '#FFEFA02E'], cloud: ['#FFFFFF', '#E6EEF2'],
            far: '#E87B6E', band: '#D9695F', mid: '#DB6148', near: '#BC4D3B', rim: ['#F8A56E', '#DE6C4A'], plant: '#993B2D',
            ground: ['#F5B463', '#D28140'], edge: '#FFD686', fleck: ['#FFCE80', '#DA8F47'], bank: ['#EDA355', '#DA8A46', '#FFDA8C', '#CA7A3C', '#A95A32'] }],
        [.56, { sky: ['#3A86E6', '#A8C8F8', '#FFDCA0'], sun: [.63, 190, 58], disc: '#FFF2A6', ring: ['#FFEC9861', '#FFE88A30'], cloud: ['#FFFAEE', '#F3DCCB'],
            far: '#E77569', band: '#D8635B', mid: '#DB5C47', near: '#BD493C', rim: ['#FCAA70', '#E1694A'], plant: '#983730',
            ground: ['#F6B160', '#D27B3E'], edge: '#FFD482', fleck: ['#FFCA7A', '#D98A44'], bank: ['#EEA053', '#D98444', '#FFD888', '#C9753A', '#A75433'] }],
        [.64, { sky: ['#5C82EE', '#F6B6DE', '#FFDF80'], sun: [.64, 232, 70], disc: '#FFF0A0', ring: ['#FFEA9068', '#FFE37E36'], cloud: ['#FFF4E8', '#FBCFCB'],
            far: '#E57068', band: '#D65E5B', mid: '#DB5847', near: '#BF473E', rim: ['#FFAC70', '#E3674A'], plant: '#983535',
            ground: ['#F6AF5E', '#D2773D'], edge: '#FFD47E', fleck: ['#FFC777', '#D98643'], bank: ['#EE9D51', '#D98043', '#FFD684', '#C9713A', '#A64F34'] }],
        [.72, { sky: ['#8468DC', '#FF94B4', '#FFD86C'], sun: [.64, 268, 84], disc: '#FFF0A0', ring: ['#FFE98A66', '#FFE07A33'], cloud: ['#FFF1D8', '#FFCDA6'],
            far: '#E46864', band: '#D45659', mid: '#D95347', near: '#BE4440', rim: ['#FFB070', '#E4654A'], plant: '#97323A',
            ground: ['#F6AC5C', '#D1733C'], edge: '#FFD27C', fleck: ['#FFC674', '#D88342'], bank: ['#EE9A50', '#D87C42', '#FFD582', '#C86E3A', '#A44C34'] }],
        [.86, { sky: ['#8B4CC4', '#FF6F88', '#FFC658'], sun: [.655, 340, 118], disc: '#FFEE94', ring: ['#FFDC6E66', '#FFC65A3D'], cloud: ['#FFD3B0', '#FF9E8A'],
            far: '#DF5A5A', band: '#CE4A53', mid: '#CE424B', near: '#B8334C', rim: ['#FFA45E', '#E5574E'], plant: '#8C2747',
            ground: ['#F39A52', '#C75E3E'], edge: '#FFC76C', fleck: ['#FFB765', '#CC6E40'], bank: ['#EA8848', '#CD6640', '#FFCB74', '#BD5A3C', '#93393A'] }],
        [1, { sky: ['#7B2F9E', '#FF5470', '#FFB347'], sun: [.665, 386, 156], disc: '#FFE98A', ring: ['#FFCB5C6B', '#FF9F4A42'], cloud: ['#FFB08E', '#F0697A'],
            far: '#D94A4C', band: '#C93C49', mid: '#C2364C', near: '#A92A50', rim: ['#FF9350', '#DE4754'], plant: '#7C1F49',
            ground: ['#F08A4C', '#B84C42'], edge: '#FFBC62', fleck: ['#FFA85A', '#BF5C40'], bank: ['#E47845', '#BE5442', '#FFC06A', '#AE4A3F', '#7F2D3C'] }]
    ],
    alpine: [
        [0, { sky: ['#1F86E4', '#6CC0F6', '#DDF4FF'], sun: [.50, 150, 46], disc: '#FFFBE0', ring: ['#FFFFFF66', '#FFFFFF33'], cloud: ['#FFFFFF', '#D5EBFA'],
            far: '#7DB2E4', farLit: '#A6D0F2', snow: '#FFFFFF', snowShade: '#CBE3F8', mid: '#5A95D0', midLit: '#7DB2E2', near: '#4A84C0', rim: ['#FFFFFF', '#E6F4FF'], plant: '#2B6391',
            ground: ['#FFFFFF', '#CFE6F7'], edge: '#FFFFFF', fleck: ['#FFFFFF', '#D3E6F4'], bank: ['#F2FAFF', '#D2E7F7', '#FFFFFF', '#BFDAEF', '#8CB6DA'] }],
        [.45, { sky: ['#1C78DC', '#62B4F4', '#E2F5FF'], sun: [.56, 92, 46], disc: '#FFF8D2', ring: ['#FFFBE066', '#FFFBE033'], cloud: ['#FFFFFF', '#DAEBF9'],
            far: '#76AAE0', farLit: '#A2CBF0', snow: '#FFFFFF', snowShade: '#C6DEF7', mid: '#548ECC', midLit: '#78ACE0', near: '#467EBC', rim: ['#FFFFFF', '#E4F2FF'], plant: '#295E8E',
            ground: ['#FFFFFF', '#CCE3F6'], edge: '#FFFFFF', fleck: ['#FFFFFF', '#D0E3F3'], bank: ['#F0F8FF', '#CFE4F6', '#FFFFFF', '#BAD5ED', '#88B0D8'] }],
        [.72, { sky: ['#3A6EDE', '#A9B2FA', '#FFD9BC'], sun: [.62, 170, 60], disc: '#FFF2B8', ring: ['#FFEFB866', '#FFE6B033'], cloud: ['#FFF3EC', '#F2D3E2'],
            far: '#7F96E2', farLit: '#E6A8D0', snow: '#FFE1D2', snowShade: '#C9C2F0', mid: '#5F7ACE', midLit: '#AC8AD6', near: '#526CC0', rim: ['#FFE4DA', '#EBDCF6'], plant: '#37528E',
            ground: ['#FFF8F2', '#D8DCF4'], edge: '#FFF6EC', fleck: ['#FFFFFF', '#DEDDF1'], bank: ['#FBF1F2', '#D9DAF1', '#FFF8F0', '#C6C8E8', '#96A0D2'] }],
        [1, { sky: ['#5A4FC4', '#EE7FBE', '#FFC98E'], sun: [.66, 262, 92], disc: '#FFEFA8', ring: ['#FFD58E70', '#FFB48A42'], cloud: ['#FFD0CC', '#EE9CC4'],
            far: '#8F78CC', farLit: '#F084A8', snow: '#FFB9A8', snowShade: '#C79BE0', mid: '#7664BE', midLit: '#CC6FAE', near: '#6A5CB4', rim: ['#FFC2B2', '#EFB4DC'], plant: '#45408A',
            ground: ['#FFECE6', '#CDBDEA'], edge: '#FFE6D6', fleck: ['#FFF8F4', '#DDC6E6'], bank: ['#F9DEE4', '#CFBDE8', '#FFEEE2', '#BDA8DC', '#8C7CC4'] }]
    ],
    coast: [
        [0, { sky: ['#0E9FE0', '#5CD2F0', '#DDF9EA'], sun: [.64, 170, 50], disc: '#FFFBD2', ring: ['#FFFFFF61', '#FFFFFF2E'], cloud: ['#FFFFFF', '#D2F1F5'],
            far: '#6CCBC4', near: '#2FA886', rim: ['#A2E4D6', '#74D09E'], sea: ['#0B9AC2', '#1CBDBC'], wave: '#7CE4DC', glint: '#E4FFF4', shine: .45,
            ground: ['#FFE6A2', '#EBBE73'], edge: '#FFF3C6', fleck: ['#FFF2C2', '#EBC580'], bank: ['#F9D78C', '#E8B96E', '#FFF1C0', '#DCAA5F', '#BF8A4C'] }],
        [.45, { sky: ['#0C8EDA', '#54C6F0', '#E6F9DE'], sun: [.62, 112, 50], disc: '#FFF8C0', ring: ['#FFFBD061', '#FFFBD02E'], cloud: ['#FFFFFF', '#DCF1F2'],
            far: '#66C2C2', near: '#2E9F86', rim: ['#9EDED4', '#72C99C'], sea: ['#0B87B8', '#16AAB6'], wave: '#66D4D4', glint: '#F2FFE6', shine: .5,
            ground: ['#FFE298', '#EAB768'], edge: '#FFF0BA', fleck: ['#FFEEB6', '#E8BE76'], bank: ['#F8D182', '#E6B064', '#FFEEB4', '#D9A256', '#BA8146'] }],
        [.56, { sky: ['#2A86E0', '#8FCFF4', '#FFF0B4'], sun: [.61, 180, 60], disc: '#FFF5B2', ring: ['#FFF3A864', '#FFEFA430'], cloud: ['#FFFAF0', '#F0E0DA'],
            far: '#76B2CC', near: '#3A90A0', rim: ['#B4D2DC', '#80BCC0'], sea: ['#1E88BE', '#2E9FBC'], wave: '#7ACCD8', glint: '#FFF6C4', shine: .65,
            ground: ['#FFDE94', '#E8AF68'], edge: '#FFEDB6', fleck: ['#FFEAB0', '#E6B874'], bank: ['#F8CC7E', '#E4A964', '#FFEBB0', '#D79C56', '#B67B47'] }],
        [.64, { sky: ['#4C82EA', '#F2B8E0', '#FFEA9C'], sun: [.605, 220, 68], disc: '#FFF3AC', ring: ['#FFEEA064', '#FFE59A33'], cloud: ['#FFF5EA', '#F9D2D6'],
            far: '#8AA0CE', near: '#4C80AC', rim: ['#CCC0D6', '#8AADCC'], sea: ['#3486C2', '#4694C2'], wave: '#8CC6DE', glint: '#FFF2B4', shine: .72,
            ground: ['#FFDA90', '#E5A766'], edge: '#FFEAB2', fleck: ['#FFE7AC', '#E4B270'], bank: ['#F7C87C', '#E2A363', '#FFE8AC', '#D49656', '#B27548'] }],
        [.73, { sky: ['#7470E0', '#FF9CBE', '#FFDF8A'], sun: [.60, 264, 80], disc: '#FFF2A6', ring: ['#FFE99666', '#FFD98A33'], cloud: ['#FFF0E0', '#FFC9BE'],
            far: '#9D8FCB', near: '#5E72B4', rim: ['#E0B2CE', '#93A0D4'], sea: ['#4A86C4', '#5C8FC6'], wave: '#9CC0E0', glint: '#FFEFA8', shine: .8,
            ground: ['#FFD68E', '#E3A066'], edge: '#FFE8AE', fleck: ['#FFE4A8', '#E2AC70'], bank: ['#F6C47A', '#E09E62', '#FFE6A8', '#D29056', '#AE7048'] }],
        [.86, { sky: ['#7D50CA', '#FF7A9C', '#FFCC6E'], sun: [.59, 318, 98], disc: '#FFEE98', ring: ['#FFD97A6B', '#FFB4703D'], cloud: ['#FFCFC4', '#FF97A6'],
            far: '#B0609E', near: '#7F4A9A', rim: ['#F596AE', '#B470BA'], sea: ['#E0688E', '#8E5CB0'], wave: '#C688C6', glint: '#FFE48C', shine: 1,
            ground: ['#FCBE7E', '#D68662'], edge: '#FFDA9C', fleck: ['#FFD296', '#D4936A'], bank: ['#F0AA6C', '#D0835E', '#FFD898', '#C07654', '#985A50'] }],
        [1, { sky: ['#6A2FA4', '#FF5C86', '#FFB45A'], sun: [.585, 356, 116], disc: '#FFE88C', ring: ['#FFC4627A', '#FF92604D'], cloud: ['#FFB0A8', '#F2688E'],
            far: '#A44490', near: '#742E88', rim: ['#FF7E9C', '#AE54AC'], sea: ['#F06A80', '#7E4AA6'], wave: '#C272BC', glint: '#FFDC7A', shine: 1.15,
            ground: ['#F8AC74', '#C8705E'], edge: '#FFCD8C', fleck: ['#FFC286', '#C67C64'], bank: ['#EA9862', '#C07058', '#FFCC8A', '#B06450', '#874A54'] }]
    ],
    forest: [
        [0, { sky: ['#1F9E94', '#76D6AC', '#DDF7B8'], sun: [.66, 200, 46], disc: '#F8FFD0', ring: ['#F4FFC852', '#F4FFC829'], cloud: ['#D6F5DC', '#AEE4C6'], ray: '#E6FFC21F',
            far: '#5CC294', mid: '#3FA67E', near: '#2C8567', rim: ['#86DCAE', '#4EAF82'], trunk: '#4B5B49', leaf: ['#2F8F63', '#4FB472', '#7ED184'], plant: '#267558',
            ground: ['#A9C265', '#6E8C48'], edge: '#7FCB57', fleck: ['#C0D67C', '#8FA952'], bank: ['#96794E', '#75603F', '#8AD25E', '#65523A', '#4F402E'] }],
        [.45, { sky: ['#259C86', '#8ED89A', '#ECF7A6'], sun: [.68, 160, 50], disc: '#FCFFC0', ring: ['#FAFFB852', '#FAFFB829'], cloud: ['#E4F7D4', '#BCE6B8'], ray: '#F4FFB02B',
            far: '#6EC284', mid: '#4BA56E', near: '#33845A', rim: ['#9ADC98', '#5CB072'], trunk: '#54583F', leaf: ['#378E55', '#5BB062', '#84CA6C'], plant: '#2C744C',
            ground: ['#B8C062', '#7A8846'], edge: '#92CC52', fleck: ['#CDD478', '#9CA54E'], bank: ['#9C774A', '#7A5D3C', '#9CD258', '#694F37', '#523D2C'] }],
        [.78, { sky: ['#4DB47A', '#D9E766', '#FFF19A'], sun: [.70, 240, 74], disc: '#FFF8B0', ring: ['#FFF29A66', '#FFEE8E38'], cloud: ['#FFF6BE', '#F0DC8C'], ray: '#FFF08E42',
            far: '#B0CC52', mid: '#76AE4A', near: '#488A46', rim: ['#D6E070', '#86B250'], trunk: '#6A4F34', leaf: ['#5A8F3E', '#86B048', '#B4CC52'], plant: '#3E7238',
            ground: ['#D2B85A', '#94803E'], edge: '#BCCE4C', fleck: ['#E8CE70', '#B49C48'], bank: ['#A87344', '#845838', '#C6D456', '#724A33', '#583828'] }],
        [1, { sky: ['#8CC45C', '#FFDC52', '#FFF3AC'], sun: [.72, 292, 112], disc: '#FFFBC4', ring: ['#FFF39A80', '#FFE97A4D'], cloud: ['#FFEFA6', '#FFD774'], ray: '#FFF4965C',
            far: '#EFC83E', mid: '#97B63C', near: '#5F953F', rim: ['#FFE070', '#C2CC50'], trunk: '#7A4B30', leaf: ['#A39C2C', '#EAB83A', '#FFDA60'], plant: '#578436',
            ground: ['#E4B253', '#A47838'], edge: '#DCCC4C', fleck: ['#F6C868', '#C6943F'], bank: ['#B06E3E', '#8A5334', '#E6D254', '#784530', '#5C3426'] }]
    ],
    ember: [
        [0, { sky: ['#4B3AA8', '#D2559A', '#FFA25E'], sun: [.66, 400, 96], disc: '#FFE08A', ring: ['#FFC06A75', '#FF9A6447'], cloud: ['#FF9FA0', '#D86AA0'], moon: [.42, 700, 0], stars: .06,
            far: '#A84C92', mid: '#86489C', near: '#7A5AB4', rim: ['#FF9A7C', '#A268B4'], plant: '#64479C', glow: '#FFC25E', lava: '#FF8A4C',
            ground: ['#B0709E', '#694286'], edge: '#FFA684', fleck: ['#C68CA6', '#8A5E90'], bank: ['#97688F', '#6B4B82', '#F6AA8C', '#5C4076', '#48305F'] }],
        [.35, { sky: ['#2C2A8A', '#9A469C', '#FF8A62'], sun: [.68, 520, 96], disc: '#FFC874', ring: ['#FF9E6470', '#FF7E6442'], cloud: ['#C8689E', '#8E4C94'], moon: [.50, 330, 30], stars: .4,
            far: '#8E4490', mid: '#70449C', near: '#7058B4', rim: ['#F0807C', '#8C62B4'], plant: '#5A469C', glow: '#FFBE5A', lava: '#FF8248',
            ground: ['#9E68A4', '#583A82'], edge: '#F09484', fleck: ['#B484A8', '#785890'], bank: ['#865E8E', '#5C447E', '#EA9A8C', '#4E3A72', '#3C2C5A'] }],
        [.70, { sky: ['#171B66', '#56389A', '#F06C74'], sun: [.70, 620, 96], disc: '#FFB868', ring: ['#FF846060', '#FF6C6038'], cloud: ['#7A4C9C', '#573E8C'], moon: [.62, 185, 36], stars: .85,
            far: '#74408E', mid: '#5E429A', near: '#6656B4', rim: ['#D86E80', '#7A62B6'], plant: '#51449C', glow: '#FFC25E', lava: '#FF7E46',
            ground: ['#8A62AC', '#493680'], edge: '#E48A90', fleck: ['#A27EAC', '#68528E'], bank: ['#76588E', '#4E3E7A', '#DC909A', '#42346E', '#322856'] }],
        [1, { sky: ['#0D1450', '#4035A0', '#FF7A6A'], sun: [.72, 700, 96], disc: '#FFB060', ring: ['#FF7A5C50', '#FF625C30'], cloud: ['#5A4698', '#443A88'], moon: [.70, 118, 40], stars: 1,
            far: '#6A3E90', mid: '#54429C', near: '#6056B6', rim: ['#E87A7E', '#7466BA'], plant: '#4B449C', glow: '#FFCC66', lava: '#FF8248',
            ground: ['#7E60B2', '#3E3480'], edge: '#EC8E90', fleck: ['#9C7EB0', '#605292'], bank: ['#6E5692', '#483C7A', '#E8989C', '#3C326E', '#2C2654'] }]
    ]
});
const Daylight = {
    STEPS: 240, // about four small changes a second on a one-minute run, each too small to see
    made: {}, days: {},
    // The hour each trail is shown at on its card and behind the title.
    poster: { texas: .8, alpine: .12, coast: .2, forest: .72, ember: .5 },
    mix(a, b, t) {
        if (typeof a === 'number') return a + (b - a) * t;
        if (typeof a !== 'string') { const out = Array.isArray(a) ? [] : {}; for (const key in a) out[key] = Daylight.mix(a[key], b[key], t); return out; }
        // Mixed as light rather than as numbers, so blue turns to gold without going grey.
        let out = '#';
        for (let i = 1; i < a.length; i += 2) { const p = parseInt(a.substr(i, 2), 16), q = parseInt(b.substr(i, 2), 16); out += Math.round(Math.sqrt(p * p + (q * q - p * p) * t)).toString(16).padStart(2, '0'); }
        return out;
    },
    // The moments of a day. After the first day they are written as changes to the first day's.
    keys(id, day = 1) {
        const written = typeof TRAIL_LIGHT !== 'undefined' && TRAIL_LIGHT[id]?.[day - 1]; if (!written) return DAYLIGHT[id];
        return Daylight.days[`${id}:${day}`] ||= written.map(([p, { from, ...own }]) => [p, { stars: 0, moon: [.5, 700, 0], aurora: 0, lanterns: 0, fireflies: 0, leaves: 0, falls: 0, dusk: Math.max(0, (from - .52) / .48), ...Daylight.between(DAYLIGHT[id], from), ...own }]);
    },
    between(keys, p) {
        let i = 0; while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
        const [from, a] = keys[i], [to, b] = keys[i + 1]; return Daylight.mix(a, b, (p - from) / (to - from));
    },
    at(id, progress, day = 1) {
        const step = Math.round(Math.max(0, Math.min(1, progress || 0)) * Daylight.STEPS), last = Daylight.made[id];
        if (last?.step === step && last.day === day) return last;
        const keys = Daylight.keys(id, day), p = step / Daylight.STEPS;
        const light = Daylight.between(keys, p); light.day = day;
        light.step = step; light.place = Object.keys(DAYLIGHT).indexOf(id); light.paint = {}; // gradients, made once for as long as this light lasts
        return Daylight.made[id] = light;
    }
};
// The shapes of each place, drawn once and slid along behind the dog. Every strip repeats after
// `period` units, so a hill costs one fill however far the dog has run.
const Scenery = {
    made: {},
    of(id) { return Scenery.made[id] ||= Scenery[id](); },
    // Rolling ground. `waves` are [repeats per period, height, shift]; `cap` flattens the tops.
    hills(period, base, waves, cap = Infinity) {
        const y = x => base - Math.min(cap, waves.reduce((sum, [n, height, shift]) => sum + Math.sin(x / period * n * Math.PI * 2 + shift) * height, 0));
        const fill = new Path2D(), edge = new Path2D();
        fill.moveTo(-3, 604);
        for (let i = 0, n = Math.round(period / 14); i <= n; i++) { const x = -3 + (period + 6) * i / n, h = y(x); fill.lineTo(x, h); if (!i) edge.moveTo(x, h); else edge.lineTo(x, h); }
        fill.lineTo(period + 3, 604); fill.closePath();
        return { fill, edge, period, y };
    },
    // A run of straight edges with softened corners.
    trace(path, points, soft = 10) {
        points.forEach(([x, y], i) => { if (!i) path.moveTo(x, y); else if (i === points.length - 1) path.lineTo(x, y); else { const [nx, ny] = points[i + 1]; path.arcTo(x, y, nx, ny, soft); } });
        return path;
    },
    strip(ctx, path, period, offset, w, line = 0) {
        for (let x = -(((offset % period) + period) % period); x < w + 130; x += period) { ctx.translate(x, 0); if (line) ctx.stroke(path); else ctx.fill(path); ctx.translate(-x, 0); }
    },
    layer(ctx, hill, fill, rim, offset, w) {
        ctx.fillStyle = fill; Scenery.strip(ctx, hill.fill, hill.period, offset, w);
        if (rim) { ctx.strokeStyle = rim; ctx.lineWidth = 3; Scenery.strip(ctx, hill.edge, hill.period, offset, w, 1); }
    },
    // Broad mesas on the skyline, two bands of rock in each; long low hills with cactus before them.
    texas() {
        const far = new Path2D(), band = new Path2D(), plants = new Path2D();
        for (const [x, top, half, shoulder] of [[330, 322, 150, 0], [820, 352, 42, 0], [1330, 300, 175, 1], [1845, 336, 66, 0]]) {
            const cliff = top + 58;
            const left = shoulder ? [[x - half - 86, cliff], [x - half - 78, top + 26], [x - half - 6, top + 26]] : [[x - half - 9, cliff]];
            Scenery.trace(far, [[x - half - 210, 520], ...left, [x - half, top], [x + half, top], [x + half + 9, cliff], [x + half + 210, 520]], 7); far.closePath();
            band.rect(x - half - 3, top + 17, half * 2 + 6, 5); band.rect(x - half - 7 - (shoulder ? 76 : 0), top + 41, half * 2 + 14 + (shoulder ? 76 : 0), 7);
        }
        const base = Scenery.hills(2200, 468, [[2, 12, 0], [5, 6, 1]]);
        const cactus = (x, h) => {
            const w = h * .56, at = (px, py) => [x + (px - 50) / 100 * w, 602 - h + py / 100 * h], line = (...c) => plants.lineTo(...at(...c));
            const curve = (a, b, c, d) => plants.quadraticCurveTo(...at(a, b), ...at(c, d));
            plants.moveTo(...at(37, 100)); line(37, 61); line(21, 61); curve(8, 61, 8, 46); line(8, 28); curve(18, 18, 27, 28); line(27, 43); line(37, 43); line(37, 12);
            plants.bezierCurveTo(...at(37, -5), ...at(66, -5), ...at(66, 12)); line(66, 57); line(77, 57); line(77, 38); curve(87, 28, 95, 38); line(95, 62); curve(95, 77, 66, 76); line(66, 100); plants.closePath();
        };
        [[60, 70], [410, 96], [700, 62], [1010, 108], [1290, 78], [1620, 92], [1890, 66]].forEach(([x, h]) => cactus(x, h));
        return { far, band, base, plants, mid: Scenery.hills(1700, 452, [[1, 34, .4], [2, 20, 2], [5, 5, 0]]), near: Scenery.hills(1450, 512, [[1, 26, 2.2], [3, 12, .5]]) };
    },
    // Peaks each with a sunlit side and its own snow, a foothill, and pines in small groups.
    alpine() {
        const peak = (x, top, half, base, cap) => {
            const rise = base - top, at = (u, v) => [x + u * half * v, top + rise * v], body = new Path2D(), lit = new Path2D(), snow = new Path2D(), shade = new Path2D();
            Scenery.trace(body, [at(-1, 1), at(0, 0), at(1, 1)], 6); body.closePath();
            const ridge = [at(0, 0), at(.16, .17), at(-.06, .33), at(.1, .55), at(-.1, .78), at(.04, 1)];
            Scenery.trace(lit, [...ridge, at(1, 1), at(0, 0)], 3); lit.closePath();
            Scenery.trace(shade, [at(0, 0), at(-1, cap), at(-.62, cap * .78), at(-.4, cap * 1.12), at(-.1, cap * .82), at(.12, cap * .9), at(0, 0)], 3); shade.closePath();
            Scenery.trace(snow, [at(0, 0), at(.16, Math.min(cap * .8, .17)), at(-.02, cap * .84), at(.22, cap * 1.1), at(.45, cap * .8), at(.7, cap * 1.08), at(1, cap * .94), at(0, 0)], 3); snow.closePath();
            return { x, half, body, lit, snow, shade };
        };
        const pines = new Path2D();
        const pine = (x, h) => { const w = h * .5, y = 598 - h; pines.rect(x - h * .05, y + h * .8, h * .1, h * .28);
            for (let i = 0; i < 3; i++) { const half = w * (.26 + i * .12), t = y + h * (.02 + i * .22); pines.moveTo(x, t); pines.lineTo(x + half, t + h * .4); pines.quadraticCurveTo(x, t + h * .47, x - half, t + h * .4); pines.closePath(); } };
        for (const [x, h] of [[70, 84], [118, 62], [470, 100], [890, 70], [936, 104], [984, 66], [1370, 88], [1700, 64], [1752, 96], [2010, 74]]) pine(x, h);
        return { pines, far: { period: 2350, peaks: [[760, 268, 235], [1260, 250, 240], [2160, 262, 230], [180, 226, 270], [500, 166, 330], [1020, 208, 290], [1540, 150, 345], [1880, 224, 270]].map(([x, y, half]) => peak(x, y, half, 560, .34)) },
            mid: { period: 2050, peaks: [[320, 372, 190], [1010, 384, 180], [1660, 370, 195], [90, 338, 220], [620, 330, 240], [1330, 322, 250], [1890, 346, 215]].map(([x, y, half]) => peak(x, y, half, 600, .26)) },
            near: Scenery.hills(1500, 528, [[1, 22, 1], [3, 11, 2.4]]) };
    },
    // Headlands on the skyline, and rows of water that drift past each other.
    coast() {
        const headland = (period, parts) => { const path = new Path2D(), edge = new Path2D();
            for (const [x, half, high] of parts) for (const p of [path, edge]) { p.moveTo(x - half, 398); p.bezierCurveTo(x - half * .62, 398 - high * .2, x - half * .5, 398 - high, x - half * .1, 398 - high); p.bezierCurveTo(x + half * .3, 398 - high, x + half * .42, 398 - high * .5, x + half * .62, 398 - high * .42); p.quadraticCurveTo(x + half * .85, 398 - high * .3, x + half, 398); if (p === path) p.closePath(); }
            return { path, edge, period }; };
        const waves = [];
        for (let row = 0; row < 7; row++) { const path = new Path2D(), y = 414 + row * 25 + row * row * .8, period = 360 + row * 50, reach = 58 + row * 11;
            for (const [at, size] of [[.1, 1], [.52, .7], [.8, .85]]) { const x = at * period, half = reach * size; path.moveTo(x - half, y); path.quadraticCurveTo(x - half / 2, y - 5 - row * .7, x, y); path.quadraticCurveTo(x + half / 2, y + 5 + row * .7, x + half, y); }
            waves.push({ path, period, line: 2 + row * .45 }); }
        const boat = new Path2D(), sail = new Path2D();
        Scenery.trace(boat, [[-25, -8], [27, -8], [17, 3], [-17, 3], [-25, -8]], 2); sail.moveTo(1, -60); sail.quadraticCurveTo(28, -34, 25, -13); sail.lineTo(1, -13); sail.closePath(); sail.moveTo(-3, -48); sail.quadraticCurveTo(-10, -28, -20, -13); sail.lineTo(-3, -13); sail.closePath();
        return { far: headland(2700, [[420, 300, 78], [1500, 430, 112], [2250, 210, 50]]), near: headland(3100, [[120, 210, 58], [1960, 260, 74]]), waves, boat, sail };
    },
    // Two rows of treetops, then trees on their own. Each tree is trunk, leaves, and leaves in the sun.
    forest() {
        const canopy = (period, y, size, count, wobble) => { const path = new Path2D(), step = period / count;
            path.rect(-3, y - 20, period + 6, 624 - y);
            for (let i = -1; i <= count; i++) { const k = (i + count) % count, r = size * (.96 + (k * 7 % 5) * .08), x = i * step + (k * 5 % 3) * 9; path.moveTo(x + r, y - (k * 3 % 4) * wobble); path.arc(x, y - (k * 3 % 4) * wobble, r, 0, Math.PI * 2); }
            return { fill: path, period }; };
        const trees = [];
        for (let i = 0; i < 4; i++) { const trunk = new Path2D(), dark = new Path2D(), leaf = new Path2D(), lit = new Path2D(), top = [286, 244, 312, 262][i], lean = [8, -9, 5, -6][i], wide = [11, 14, 10, 12][i];
            trunk.moveTo(-wide - 5, 604); trunk.quadraticCurveTo(-wide + 2, 520, lean - wide * .55, top); trunk.lineTo(lean + wide * .55, top); trunk.quadraticCurveTo(wide - 2, 520, wide + 5, 604); trunk.closePath();
            let y = top + 82; trunk.moveTo(0, y + 26); trunk.quadraticCurveTo(-22, y + 8, -46, y - 26); trunk.lineTo(-38, y - 30); trunk.quadraticCurveTo(-16, y - 2, 0, y + 6); trunk.closePath();
            y += 20; trunk.moveTo(0, y + 6); trunk.quadraticCurveTo(16, y - 2, 38, y - 30); trunk.lineTo(46, y - 26); trunk.quadraticCurveTo(22, y + 8, 0, y + 26); trunk.closePath();
            const lobe = (path, x, y, r) => { path.moveTo(x + r, y); path.arc(x, y, r, 0, Math.PI * 2); };
            [[-44, 34, 44], [40, 40, 46], [0, 18, 58], [-2, 52, 42]].forEach(([x, y, r]) => lobe(dark, x + lean, top + y, r));
            [[-36, 14, 41], [38, 18, 42], [2, -12, 50]].forEach(([x, y, r]) => lobe(leaf, x + lean + 4, top + y, r));
            [[-22, -14, 22], [6, -24, 31], [34, -8, 26], [50, 8, 19]].forEach(([x, y, r]) => lobe(lit, x + lean + 3, top + y, r));
            trees.push({ trunk, dark, leaf, lit }); }
        const ferns = new Path2D();
        for (const [x, size] of [[110, 1], [560, .8], [820, 1.15], [1240, .9], [1500, 1.05]]) for (let i = -3; i <= 3; i++) { const tip = x + i * 13 * size, y = 597 - (34 - Math.abs(i) * 6) * size; ferns.moveTo(x + i * 3 - 3, 604); ferns.quadraticCurveTo(x + i * 5 - 3, y + 8, tip, y); ferns.quadraticCurveTo(x + i * 7 + 3, y + 14, x + i * 3 + 4, 604); ferns.closePath(); }
        return { far: canopy(1680, 400, 62, 17, 13), mid: canopy(1540, 462, 58, 16, 11), near: Scenery.hills(1500, 532, [[1, 20, .6], [3, 9, 2]]), trees, ferns, spots: [[0, 1], [168, 0], [350, 2], [521, 3], [745, 1], [884, 2], [1100, 0], [1262, 3], [1475, 1], [1640, 2], [1868, 0], [2035, 3]], wood: 2190 };
    },
    // A sleeping volcano among ridges, stars in three groups that breathe in turn, and rocks.
    ember() {
        const ridge = (period, points, soft) => { const fill = new Path2D(), edge = new Path2D(), [ax, ay] = points[points.length - 1], [bx, by] = points[0], join = (ax - period + bx) / 2, high = (ay + by) / 2, row = [[join, high], ...points, [join + period, high]];
            Scenery.trace(edge, row, soft); Scenery.trace(fill, row, soft); fill.lineTo(join + period, 604); fill.lineTo(join, 604); fill.closePath(); return { fill, edge, period }; };
        const stars = [0, 1, 2].map(() => new Path2D());
        for (let i = 0; i < 260; i++) { const pick = n => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); }, x = 12 + pick(1) * 1960, y = i < 150 ? 380 - pick(2) * 505 : -125 - pick(2) * 900, r = i % 11 === 0 ? 3.4 : i % 4 === 0 ? 2.5 : 1.7, p = stars[i % 3];
            if (i % 11) { p.moveTo(x + r, y); p.arc(x, y, r, 0, Math.PI * 2); }
            else { const long = r * 2.7, slim = r * .5; p.moveTo(x, y - long); p.lineTo(x + slim, y - slim); p.lineTo(x + long, y); p.lineTo(x + slim, y + slim); p.lineTo(x, y + long); p.lineTo(x - slim, y + slim); p.lineTo(x - long, y); p.lineTo(x - slim, y - slim); p.closePath(); } }
        // A crescent is one circle with another taken out of it.
        const moon = new Path2D(), cx = .46, cy = -.24, inner = .84, away = Math.hypot(cx, cy), aim = Math.atan2(cy, cx), half = Math.acos((1 - inner * inner + away * away) / (2 * away));
        const from = a => Math.atan2(Math.sin(a) - cy, Math.cos(a) - cx);
        moon.arc(0, 0, 1, aim + half, aim - half + Math.PI * 2); moon.arc(cx, cy, inner, from(aim - half), from(aim + half), true); moon.closePath();
        const rocks = new Path2D();
        for (const [x, w, h] of [[120, 120, 46], [560, 84, 58], [980, 138, 40], [1360, 92, 54], [1690, 124, 44]]) Scenery.trace(rocks, [[x - w / 2, 604], [x - w * .36, 598 - h * .55], [x - w * .1, 598 - h], [x + w * .16, 598 - h * .82], [x + w * .34, 598 - h * .4], [x + w / 2, 604]], 4);
        // The volcano. Its sides steepen towards the top, and `slope` says how far they stand from
        // the middle at each height, so that the lava can run down along them and spread as it goes.
        const cone = 1180, side = [[270, 36], [292, 48], [322, 76], [352, 116], [380, 172], [402, 240]], crater = new Path2D(), pool = new Path2D(), lava = new Path2D(), hot = new Path2D();
        const slope = y => { let i = 1; while (i < side.length - 1 && side[i][0] < y) i++; const [y0, x0] = side[i - 1], [y1, x1] = side[i]; return x0 + (x1 - x0) * (y - y0) / (y1 - y0); };
        // A bowl seen a little from above: the far rim, the lava lying in it, and the near rim in front.
        crater.ellipse(cone, 274, 37.5, 9, 0, 0, Math.PI * 2); pool.ellipse(cone, 276, 32.5, 6.6, 0, 0, Math.PI * 2);
        // Each stream starts at a notch in the near rim. `lane` is where on the slope it runs, -1 to 1,
        // `wide` how much of the slope it takes, `foot` how far down it has come.
        const stream = (path, lane, wide, foot, sway) => {
            const at = (y, edge) => { const p = Math.max(0, (y - 280) / (foot - 280)); return cone + slope(y) * (lane * (.72 + .28 * p) + Math.sin(p * 4 + sway) * .035 * p + edge * wide * (.72 + .28 * p)); }, end = foot - 9;
            path.moveTo(at(278, -1.7), 278); path.quadraticCurveTo(at(284, -1), 281, at(290, -1), 290); for (let y = 296; y <= end; y += 6) path.lineTo(at(y, -1), y);
            const l = at(end, -1), r = at(end, 1), low = (r - l) * .62; path.bezierCurveTo(l - 1, end + low, r + 1, end + low, r, end); // a round, thick toe
            for (let y = end - 6; y >= 293; y -= 6) path.lineTo(at(y, 1), y); path.lineTo(at(290, 1), 290); path.quadraticCurveTo(at(284, 1), 281, at(278, 1.7), 278); path.closePath();
        };
        for (const [lane, wide, foot, sway] of [[-.14, .16, 384, 0], [.46, .13, 350, 2], [-.62, .11, 326, 4]]) { stream(lava, lane, wide, foot, sway); stream(hot, lane - wide * .16, wide * .4, foot - 14, sway); }
        return { stars, moon, rocks, crater, pool, lava, hot, far: ridge(2500, [[0, 402], [240, 338], [420, 392], [640, 354], [850, 408], ...side.map(([y, x]) => [cone - x, y]).reverse(), ...side.map(([y, x]) => [cone + x, y]), [1560, 416], [1820, 330], [2040, 396], [2280, 360]], 14),
            mid: ridge(2000, [[0, 474], [220, 420], [430, 466], [700, 402], [960, 470], [1240, 430], [1480, 478], [1760, 412]], 60), near: Scenery.hills(1500, 524, [[1, 22, 1.4], [2, 12, 0], [5, 4, 2]]) };
    },
    clouds: null, flecks: null,
    // Clouds are solid, with a flat underside: a body and its sunlit upper part.
    cloudShapes() {
        return Scenery.clouds ||= [[[-62, 22], [-28, 40], [18, 50], [62, 27]], [[-44, 26], [2, 38], [44, 22]], [[-78, 20], [-44, 34], [2, 44], [44, 36], [82, 20]]].map(lobes => {
            const body = new Path2D(), top = new Path2D(), ends = lobes.map(([x, r]) => [x - r, x + r]), left = Math.min(...ends.map(e => e[0])), right = Math.max(...ends.map(e => e[1]));
            for (const [x, r] of lobes) { body.moveTo(x - r, 0); body.arc(x, 0, r, Math.PI, 0); body.closePath(); top.moveTo(x - r * .86 + 2, -7); top.arc(x + 2, -7, r * .86, Math.PI, 0); top.closePath(); }
            body.roundRect(left - 8, -9, right - left + 16, 18, 9);
            return { body, top };
        });
    },
    // Marks on the trail: they pass at the dog's own speed and show how fast it runs.
    marks() {
        if (Scenery.flecks) return Scenery.flecks;
        const light = new Path2D(), dark = new Path2D(), edge = new Path2D(), foot = new Path2D();
        for (let i = 0; i < 74; i++) { const x = (i * 311 + 40) % 1800, y = 622 + (i * 47) % 300, path = i % 5 < 3 ? light : dark, long = 9 + (i * 13) % 26, thick = 2 + (i * 7) % 4 * .6; path.moveTo(x + long, y); path.ellipse(x, y, long, thick, 0, 0, Math.PI * 2); }
        edge.moveTo(-3, 611); edge.lineTo(-3, 600); for (let x = -3; x <= 1803; x += 14) edge.lineTo(x, 598 + Math.sin(x / 1800 * Math.PI * 24) * 1.6); edge.lineTo(1803, 611);
        for (let x = 1803; x >= -3; x -= 14) edge.lineTo(x, 609 + Math.sin(x / 1800 * Math.PI * 40) * 2.2 + Math.sin(x / 1800 * Math.PI * 14) * 1.6); edge.closePath();
        foot.moveTo(-3, 616); for (let x = -3; x <= 1803; x += 8) foot.lineTo(x, 605 + Math.sin(x / 1800 * Math.PI * 44) * 2 + Math.sin(x / 1800 * Math.PI * 18 + 1) * 2.4); foot.lineTo(1803, 616); foot.closePath();
        return Scenery.flecks = { light, dark, edge, foot };
    }
};
class Background {
    constructor(canvas) { this.canvas = canvas; this.track = TRACKS[0]; this.recovery = false; this.journeyProgress = 0;
        // The day passes on today's trails, on the cards and behind the title. Earlier layouts and their photos keep their one light.
        this.daylight = true; this.day = 1; this.light = null; this.reset(); }
    reset() { this.distance = 0; this.time = 0; }
    update(travel, dt = 1 / 120) {
        if (this.reducedMotion) return;
        this.distance += travel; this.time += dt;
    }
    // Sunbeams between the hills and the trees. They come in from the top of the picture and
    // are gone before the ground, so nothing the dog runs past is seen through them.
    // `edge` holds the x of one beam's corners: two at y 0, two at y 590.
    beams(ctx, count, step, edge, strength, spread = 0) {
        const top = Math.min(0, this.skyTop || 0), light = ctx.createLinearGradient(0, top, 0, 590), full = `rgba(255,240,176,${strength})`;
        light.addColorStop(0, 'rgba(255,240,176,0)'); light.addColorStop(.3, full); light.addColorStop(.6, full); light.addColorStop(1, 'rgba(255,240,176,0)');
        const left = edge[0] + (edge[0] - edge[3]) * -top / 590, right = edge[1] + (edge[1] - edge[2]) * -top / 590;
        ctx.fillStyle = light;
        for (let i = 0; i < count; i++) {
            const x = i * step; ctx.beginPath(); ctx.moveTo(left + x - spread, top); ctx.lineTo(right + x + spread, top);
            ctx.lineTo(edge[2] + x + spread, 590); ctx.lineTo(edge[3] + x - spread, 590); ctx.fill();
        }
    }
    // Plants and rocks far behind the trail: one flat, solid tone a step darker than the
    // nearest hill. Solid keeps the picture clean; flat keeps them from looking like
    // something to jump over.
    silhouette(ctx, id, x, ground, width, height) {
        ctx.save(); ctx.translate(x - width / 2, ground - height); ctx.scale(width / 100, height / 100); ctx.beginPath();
        if (id === 'texas') {
            ctx.fillStyle = '#8F5743';
            ctx.moveTo(37, 100); ctx.lineTo(37, 61); ctx.lineTo(21, 61); ctx.quadraticCurveTo(8, 61, 8, 46); ctx.lineTo(8, 28); ctx.quadraticCurveTo(18, 18, 27, 28);
            ctx.lineTo(27, 43); ctx.lineTo(37, 43); ctx.lineTo(37, 12); ctx.bezierCurveTo(37, -5, 66, -5, 66, 12); ctx.lineTo(66, 57); ctx.lineTo(77, 57);
            ctx.lineTo(77, 38); ctx.quadraticCurveTo(87, 28, 95, 38); ctx.lineTo(95, 62); ctx.quadraticCurveTo(95, 77, 66, 76); ctx.lineTo(66, 100);
        } else if (id === 'alpine') {
            ctx.fillStyle = '#6A93A8'; ctx.rect(44, 73, 13, 27);
            for (let i = 0; i < 3; i++) { const y = 3 + i * 23, inset = 27 - i * 10; ctx.moveTo(50, y); ctx.lineTo(100 - inset, y + 40); ctx.quadraticCurveTo(50, y + 49, inset, y + 40); ctx.closePath(); }
        } else {
            ctx.fillStyle = '#3F4059';
            ctx.moveTo(-14, 112); ctx.lineTo(6, 58); ctx.lineTo(24, 44); ctx.lineTo(38, 8); ctx.lineTo(56, 0); ctx.lineTo(70, 30); ctx.lineTo(88, 52); ctx.lineTo(112, 112);
        }
        ctx.fill(); ctx.restore();
    }
    draw(ctx, track = this.track, distance = this.distance, time = this.time) {
        // Callers may pass explicit offsets (postcards and camera previews).
        // Reduced motion therefore also gates draw-time values.
        if (this.reducedMotion) { distance = 0; time = 0; }
        this.light = null;
        if (this.daylight && DAYLIGHT[track.id] && typeof Path2D !== 'undefined') return this.drawDay(ctx, track, distance, time);
        const low = Boolean(this.lowQuality);
        const w = Math.max(1800, this.viewWidth || 0), ground = CONFIG.GROUND.Y_POSITION;
        const sky = ctx.createLinearGradient(0, 0, 0, ground);
        sky.addColorStop(0, track.sky[0]); sky.addColorStop(1, track.sky[1]);
        ctx.fillStyle = sky; ctx.fillRect(0, this.skyTop || 0, w, 800 - (this.skyTop || 0));
        const sunX = 340 - distance * .004;
        const glow = ctx.createRadialGradient(sunX, 170, 15, sunX, 170, 230);
        glow.addColorStop(0, track.id === 'ember' ? '#FDEBD43D' : '#FFF5CB88'); glow.addColorStop(1, '#FFF5CB00');
        Art.ellipse(ctx, sunX, 170, 230, 230, glow);
        Art.ellipse(ctx, sunX, 170, track.id === 'ember' ? 36 : 58, track.id === 'ember' ? 36 : 58, '#FFF3D3');
        if (track.id === 'ember') {
            for (let i = 0; i < (low ? 18 : 45); i++) Art.ellipse(ctx, (i * 173 + 37) % w, 30 + (i * 53) % 245, i % 3 === 0 ? 2 : 1, 1.5, '#F7E7DCAA');
        } else {
            for (let i = 0; i < (low ? 3 : 5); i++) {
                const x = ((i * 370 - distance * .035) % 1900 + 1900) % 1900 - 150;
                const y = 115 + i % 3 * 53;
                ctx.save(); ctx.globalAlpha = .38;
                Art.ellipse(ctx, x, y, 102, 16, '#FFFDF1'); Art.ellipse(ctx, x - 20, y - 10, 45, 24, '#FFFDF1'); Art.ellipse(ctx, x + 36, y - 7, 34, 19, '#FFFDF1'); ctx.restore();
            }
        }
        for (let layer = 0; layer < 3; layer++) {
            if (track.id === 'alpine') {
                for (let i = -1; i < 7; i++) {
                    const x = i * 370 - (distance * (.025 + layer * .025)) % 370 + layer * 110;
                    const peak = 220 + layer * 100 + (Math.abs(i) % 2) * 32;
                    ctx.fillStyle = track.hills[layer]; ctx.beginPath(); ctx.moveTo(x - 250, ground);
                    ctx.lineTo(x, peak); ctx.lineTo(x + 250, ground); ctx.closePath(); ctx.fill();
                    if (layer < 2) {
                        const snowWidth = 250 * 78 / (ground - peak);
                        ctx.fillStyle = layer === 0 ? '#F3F6EF' : '#DCEBED'; ctx.beginPath();
                        ctx.moveTo(x, peak); ctx.lineTo(x + snowWidth, peak + 78);
                        ctx.lineTo(x + snowWidth * .35, peak + 59); ctx.lineTo(x + snowWidth * .1, peak + 78);
                        ctx.lineTo(x - snowWidth * .3, peak + 56); ctx.lineTo(x - snowWidth, peak + 78);
                        ctx.closePath(); ctx.fill();
                    }
                }
                continue;
            }
            const base = 370 + layer * 65, amplitude = 85 - layer * 17;
            ctx.fillStyle = track.hills[layer]; ctx.beginPath(); ctx.moveTo(0, ground);
            for (let x = -20; x <= w + 20; x += 20) {
                const sample = x + distance * (.025 + layer * .025);
                let y = base + Math.sin(sample / (230 - layer * 35) + layer * 2) * amplitude;
                if (track.id === 'texas') y = base + Math.min(.4, Math.sin(sample / 220 + layer * 2)) * amplitude;
                if (track.id === 'alpine' || track.id === 'ember') y = base - Math.abs(Math.sin(sample / 260 + layer)) * amplitude * 1.6;
                ctx.lineTo(x, y);
            }
            ctx.lineTo(w, ground); ctx.closePath(); ctx.fill();
            if (track.id === 'texas' && !low) {
                // Long horizontal strata describe sandstone, below the readable silhouette.
                ctx.save(); ctx.clip();
                ctx.strokeStyle = layer === 0 ? '#F9DFC316' : '#F5D2AE20'; ctx.lineWidth = 3;
                for (let seam = 0; seam < 5; seam++) {
                    ctx.beginPath();
                    for (let x = -20; x <= w + 20; x += 40) {
                        const y = base + 28 + seam * 22 + Math.sin((x + distance * (.025 + layer * .025)) / 190 + seam) * 5;
                        if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
                    }
                    ctx.stroke();
                }
                ctx.restore();
            }
        }
        if (track.id === 'coast') {
            const sea = ctx.createLinearGradient(0, 375, 0, 600); sea.addColorStop(0, '#5FA8A9'); sea.addColorStop(1, '#91CBC0');
            ctx.fillStyle = sea; ctx.fillRect(0, 395, w, 205);
            for (let row = 0; row < (low ? 3 : 6); row++) {
                ctx.strokeStyle = row % 2 ? '#EAF0D277' : '#EAF0D244'; ctx.lineWidth = 2 + row * .5; ctx.beginPath();
                for (let x = 0; x < w + 20; x += 15) {
                    const y = 414 + row * 31 + Math.sin(x / 95 + time * .6 + row) * 5;
                    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
                } ctx.stroke();
            }
        }
        if (track.id === 'forest' && this.recovery) {
            const clearing = Math.max(0, Math.min(1, (this.journeyProgress - .82) / .18));
            this.beams(ctx, 4, 330, [300, 390, 190, 55], .055 + clearing * .055, clearing * 34);
            const trees = low ? [0, 2, 4, 6, 8, 10] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
            const spacing = [0, 151, 326, 518, 701, 889, 1086, 1254, 1461, 1635, 1843, 2021];
            for (const i of trees) {
                let x = ((spacing[i] - distance * .13) % 2172 + 2172) % 2172 - 165;
                const height = 212 + [20, 76, 41, 93, 5, 60][i % 6];
                const centerWeight = Math.max(0, 1 - Math.abs(x - w * .5) / (w * .48));
                const fade = 1 - clearing * centerWeight * .88;
                x += clearing * centerWeight * (x < w * .5 ? -92 : 92);
                ctx.save(); ctx.globalAlpha = fade;
                ctx.strokeStyle = i % 3 === 0 ? '#485F50' : '#526C58'; ctx.lineWidth = 17 + i % 4 * 3; ctx.lineCap = 'round';
                ctx.beginPath(); ctx.moveTo(x, 570); ctx.quadraticCurveTo(x + (i % 2 ? 10 : -12), 468, x + (i % 3 - 1) * 7, 570 - height); ctx.stroke();
                ctx.lineWidth = 7 + i % 2 * 2;
                for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, 420 - i % 4 * 21); ctx.quadraticCurveTo(x + side * 25, 391 - i % 3 * 17, x + side * (44 + i % 3 * 8), 373 - i % 2 * 25); ctx.stroke(); }
                const crownY = 348 - i % 4 * 25;
                Art.ellipse(ctx, x - 24 - i % 2 * 8, crownY, 48 + i % 3 * 6, 54 + i % 2 * 8, i % 2 ? '#5C8065' : '#64876A');
                Art.ellipse(ctx, x + 25, crownY - 17 - i % 3 * 7, 53 + i % 2 * 5, 49 + i % 3 * 6, i % 2 ? '#6D8E6F' : '#587A61');
                Art.ellipse(ctx, x + (i % 3 - 1) * 18, crownY - 58, 43 + i % 4 * 4, 42 + i % 2 * 7, '#718F70');
                ctx.restore();
            }
        } else if (track.id === 'forest') {
            this.beams(ctx, 5, 290, [400, 500, 220, 30], .078);
            for (let i = 0; i < (low ? 6 : 12); i++) {
                const x = ((i * 173 - distance * .13) % 2076 + 2076) % 2076 - 170;
                const height = 220 + i % 3 * 45;
                Art.rounded(ctx, x, 565 - height, 26, height, 7, '#4F6F60');
                Art.rounded(ctx, x + 3, 566 - height, 4, height - 12, 2, '#B5C49D22');
                for (let j = 0; j < 4; j++) Art.ellipse(ctx, x + 10 + (j % 2 ? 25 : -25), 365 - i % 3 * 35 - j * 35, 73, 67, j % 2 ? '#557D64' : '#65896B');
            }
        } else if (track.id !== 'coast') {
            for (let i = 0; i < (low ? 3 : 7); i++) {
                const x = ((i * 287 - distance * .13) % 2009 + 2009) % 2009 - 170;
                this.silhouette(ctx, track.id, x, 578, 35 + i % 3 * 10, 65 + i % 3 * 20);
            }
        }
        const path = ctx.createLinearGradient(0, ground, 0, 800); path.addColorStop(0, track.ground[0]); path.addColorStop(1, track.ground[1]);
        ctx.fillStyle = path; ctx.fillRect(0, ground, w, 200);
        ctx.fillStyle = track.id === 'alpine' ? '#FAFDF9' : track.id === 'forest' ? '#7E9365' : track.ground[0];
        ctx.beginPath(); ctx.moveTo(0, ground + 4);
        for (let x = 0; x <= w + 20; x += 20) ctx.lineTo(x, ground - 3 + Math.sin((x + distance) / 75) * 2);
        ctx.lineTo(w, ground + 10); ctx.lineTo(0, ground + 10); ctx.fill();
        if (this.recovery && (track.id === 'texas' || track.id === 'forest')) {
            // Two quiet, non-colliding ground-scale pockets give rest beats depth.
            // A 1600-unit repeat guarantees at most two in the 1200-unit camera.
            const offsets = track.id === 'texas' ? [190, 890] : [130, 830];
            for (let i = 0; i < offsets.length; i++) {
                const x = ((offsets[i] - distance * .32) % 1600 + 1600) % 1600 - 90;
                if (x < -90 || x > w + 90) continue;
                ctx.save(); ctx.globalAlpha = track.id === 'texas' ? .46 : .52;
                if (track.id === 'texas') {
                    const blades = low ? 3 : 5;
                    ctx.lineCap = 'round';
                    for (let blade = 0; blade < blades; blade++) {
                        const baseX = x + blade * 11, height = 17 + (blade * 7 + i * 5) % 12;
                        ctx.strokeStyle = blade % 2 ? '#8A7656' : '#68765B'; ctx.lineWidth = blade % 3 === 0 ? 3 : 2;
                        ctx.beginPath(); ctx.moveTo(baseX, ground + 1); ctx.quadraticCurveTo(baseX + 4, ground - height * .55, baseX + 12 + blade % 2 * 5, ground - height); ctx.stroke();
                    }
                    if (!low) Art.ellipse(ctx, x + 41, ground - 22, 3.5, 2, '#A98655');
                } else {
                    const fronds = low ? [-1, 1] : [-1, 0, 1];
                    for (const frond of fronds) {
                        const baseX = x + 31 + frond * 10, tipX = baseX + frond * 21, tipY = ground - 25 - (frond === 0 ? 9 : 0);
                        ctx.strokeStyle = '#526F58'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(baseX, ground + 1); ctx.quadraticCurveTo(baseX + frond * 4, ground - 18, tipX, tipY); ctx.stroke();
                        if (!low) for (let leaf = 1; leaf < 4; leaf++) {
                            const t = leaf / 4, lx = baseX + (tipX - baseX) * t, ly = ground + (tipY - ground) * t;
                            Art.ellipse(ctx, lx - 5, ly + 1, 7, 3.3, '#718A64'); Art.ellipse(ctx, lx + 5, ly - 2, 7, 3.3, '#607B5D');
                        }
                    }
                    if (!low) { Art.ellipse(ctx, x - 5, ground - 2, 8, 2.5, '#7E7450'); Art.ellipse(ctx, x + 72, ground - 3, 6, 2, '#657656'); }
                }
                ctx.restore();
            }
        }
        const tread = ctx.createLinearGradient(0, ground + 8, 0, ground + 53);
        tread.addColorStop(0, '#FFF8DB19'); tread.addColorStop(1, '#FFF8DB00');
        ctx.fillStyle = tread; ctx.fillRect(0, ground + 8, w, 45);
        if (!low) {
            // Loose strokes stay below the paws: the route has no decorative fake gaps.
            ctx.save(); ctx.translate(-distance % 160, 0);
            for (let tile = 0; tile < 11; tile++) {
                Art.grain(ctx, tile * 160, ground + 26, 160, 150, '#FFF1D423', 11);
                Art.grain(ctx, tile * 160, ground + 36, 160, 150, '#4A394114', 7);
            }
            ctx.restore();
            ctx.strokeStyle = track.id === 'alpine' ? '#BACFD22A' : '#573F4020'; ctx.lineWidth = 1.5;
            for (let i = 0; i < 10; i++) {
                const x = ((i * 181 - distance) % 1810 + 1810) % 1810 - 130;
                const y = ground + 65 + i % 3 * 46;
                ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 18, y - 3, x + 43, y + 1); ctx.stroke();
            }
        }
        for (let i = 0; i < (low ? 7 : 13); i++) {
            const x = ((i * 163 - distance) % 2119 + 2119) % 2119 - 180;
            Art.ellipse(ctx, x, 640 + i % 4 * 34, 10 + i % 3 * 7, 2, track.id === 'ember' ? '#DF9A6C44' : '#FFFFFF29');
            Art.ellipse(ctx, x + 73, 655 + i % 3 * 45, 5, 2.5, '#302A3612');
        }
        if (track.id === 'alpine' || track.id === 'ember') {
            for (let i = 0; i < (low ? 12 : 35); i++) {
                const x = ((i * 97 + time * (track.id === 'alpine' ? -15 : 8)) % w + w) % w;
                const y = ((i * 73 + time * (track.id === 'alpine' ? 28 : -12)) % 570 + 570) % 570;
                Art.ellipse(ctx, x, y, 1 + i % 3, 1 + i % 3, track.id === 'alpine' ? '#FFFFFFAA' : '#F7CB8866');
            }
        }
    }
    // The hour now: along a run it follows the trail, on a card or behind the title it is the poster's.
    hour(track) { return this.recovery ? this.journeyProgress : typeof TRAIL_LIGHT === 'undefined' ? Daylight.poster[track.id] : TRAIL_LIGHT.poster[track.id][this.day - 1]; }
    // The fitted trails, by the light of the hour.
    drawDay(ctx, track, distance, time) {
        const id = track.id, light = this.light = Daylight.at(id, this.hour(track), this.day), scene = Scenery.of(id), low = Boolean(this.lowQuality);
        const wide = this.viewWidth || 1600, paint = light.paint, grow = this.grow || 1;
        // On an upright phone there is a great deal of sky. The country behind the trail stands
        // taller there, about the skyline, while the trail itself keeps its size.
        const w = wide / grow, top = 600 - (600 - Math.min(0, this.skyTop || 0)) / grow;
        if (grow !== 1) { ctx.save(); ctx.translate(0, 600); ctx.scale(grow, grow); ctx.translate(0, -600); }
        if (!paint.sky || paint.top !== top) {
            paint.top = top; paint.moon = null; paint.sky = ctx.createLinearGradient(0, top * .62, 0, id === 'coast' ? 398 : 430);
            paint.sky.addColorStop(0, light.sky[0]); paint.sky.addColorStop(id === 'ember' ? .5 : .56, light.sky[1]); paint.sky.addColorStop(1, light.sky[2]);
            paint.ground = ctx.createLinearGradient(0, 604, 0, 790); paint.ground.addColorStop(0, light.ground[0]); paint.ground.addColorStop(1, light.ground[1]);
        }
        // Only as far down as it can be seen: filling the sky is most of the work of a frame.
        ctx.fillStyle = paint.sky; ctx.fillRect(0, top, w, { texas: 500, alpine: 568, coast: 400, forest: 440, ember: 450 }[id] - top);
        if (id === 'ember' || light.stars > .02) this.nightSky(ctx, light, Scenery.of('ember'), distance, time, w, top, low);
        if (light.aurora > .02) this.northernLights(ctx, light, time, w, low);
        const [across, sunY, r] = light.sun, sunX = across * w;
        if (sunY < 560) { Art.ellipse(ctx, sunX, sunY, r * 1.95, r * 1.95, light.ring[1]); Art.ellipse(ctx, sunX, sunY, r * 1.42, r * 1.42, light.ring[0]); }
        if (id === 'forest') {
            // Rays fan out from the sun and stop at the treetops.
            ctx.fillStyle = light.ray; ctx.beginPath();
            for (let i = 0; i < 9; i++) { const a = .1 + i * .36 + (i % 2) * .05, spread = .055 + i % 3 * .02; ctx.moveTo(sunX, sunY); ctx.lineTo(sunX + Math.cos(a - spread) * 1500, sunY + Math.sin(a - spread) * 1500); ctx.lineTo(sunX + Math.cos(a + spread) * 1500, sunY + Math.sin(a + spread) * 1500); }
            ctx.fill();
        }
        if (sunY < 560) Art.ellipse(ctx, sunX, sunY, r, r, light.disc);
        const clouds = Scenery.cloudShapes(), sky = w + 420;
        for (let row = 0, y = 96; row < 4 && y > top + 60; row++, y -= 380) for (let i = 0; i < (low ? 3 : 4); i++) {
            const x = (((i * 487 + row * 260 + 90 + light.place * 233 - distance * (.012 + i % 3 * .006)) % sky) + sky) % sky - 210, size = [.95, .7, 1.12, .6][(i + row + light.place) % 4], cloud = clouds[(i + row + light.place) % 3];
            ctx.save(); ctx.translate(x, y + [[40, 118, 4, 160], [96, 10, 150, 52], [8, 134, 70, 30], [120, 36, 92, 8], [64, 150, 24, 104]][light.place][i] - (row ? 60 : 0)); ctx.scale(size, size); ctx.fillStyle = light.cloud[1]; ctx.fill(cloud.body); ctx.fillStyle = light.cloud[0]; ctx.fill(cloud.top); ctx.restore();
        }
        this[id](ctx, light, scene, distance, time, w, low);
        if (light.lanterns > .02) this.lanterns(ctx, light, distance, time, w, top, low);
        if (light.leaves > .02) this.falling(ctx, light, distance, time, w, top, low);
        if (light.fireflies > .02) this.fireflies(ctx, light, distance, time, w, low);
        if (grow !== 1) ctx.restore();
        ctx.fillStyle = paint.ground; ctx.fillRect(0, 600, wide, 2000);
        const marks = Scenery.marks();
        ctx.fillStyle = light.fleck[0]; Scenery.strip(ctx, marks.light, 1800, distance, wide);
        ctx.fillStyle = light.fleck[1]; Scenery.strip(ctx, marks.dark, 1800, distance, wide);
        ctx.fillStyle = light.edge; Scenery.strip(ctx, marks.edge, 1800, distance, wide);
    }
    texas(ctx, light, scene, distance, time, w) {
        ctx.fillStyle = light.far; Scenery.strip(ctx, scene.base.fill, 2200, distance * .02, w); Scenery.strip(ctx, scene.far, 2200, distance * .02, w);
        ctx.fillStyle = light.band; Scenery.strip(ctx, scene.band, 2200, distance * .02, w);
        Scenery.layer(ctx, scene.mid, light.mid, light.rim[0], distance * .05, w);
        Scenery.layer(ctx, scene.near, light.near, light.rim[1], distance * .09, w);
        ctx.fillStyle = light.plant; Scenery.strip(ctx, scene.plants, 2100, distance * .13, w);
    }
    alpine(ctx, light, scene, distance, time, w, low) {
        for (const [range, speed, body, lit] of [[scene.far, .02, light.far, light.farLit], [scene.mid, .05, light.mid, light.midLit]]) {
            const offset = ((distance * speed) % range.period + range.period) % range.period;
            for (const peak of range.peaks) for (let x = -offset - range.period; x < w + peak.half; x += range.period) {
                if (x + peak.x + peak.half < 0 || x + peak.x - peak.half > w) continue;
                ctx.translate(x, 0); ctx.fillStyle = body; ctx.fill(peak.body); ctx.fillStyle = lit; ctx.fill(peak.lit);
                ctx.fillStyle = light.snowShade; ctx.fill(peak.shade); ctx.fillStyle = light.snow; ctx.fill(peak.snow); ctx.translate(-x, 0);
            }
        }
        Scenery.layer(ctx, scene.near, light.near, light.rim[1], distance * .09, w);
        ctx.fillStyle = light.plant; Scenery.strip(ctx, scene.pines, 2100, distance * .13, w);
        ctx.fillStyle = light.snow; ctx.beginPath();
        for (let i = 0; i < (low ? 10 : 26); i++) { const x = ((i * 97 - time * 15 - distance * .1) % w + w) % w, y = ((i * 73 + time * 28) % 590 + 590) % 590, r = 1.6 + i % 3 * .8; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); }
        ctx.fill();
    }
    coast(ctx, light, scene, distance, time, w, low) {
        for (const [land, speed, fill, rim] of [[scene.far, .015, light.far, light.rim[0]], [scene.near, .03, light.near, light.rim[1]]]) {
            ctx.fillStyle = fill; Scenery.strip(ctx, land.path, land.period, distance * speed, w + 300); ctx.strokeStyle = rim; ctx.lineWidth = 3; Scenery.strip(ctx, land.edge, land.period, distance * speed, w + 300, 1);
        }
        const paint = light.paint;
        if (!paint.sea) { paint.sea = ctx.createLinearGradient(0, 396, 0, 600); paint.sea.addColorStop(0, light.sea[0]); paint.sea.addColorStop(1, light.sea[1]); }
        ctx.fillStyle = paint.sea; ctx.fillRect(0, 396, w, 208);
        // The sun on the water: short bars, widest at the skyline, swaying a little.
        const sunX = light.sun[0] * w, wide = light.sun[2] * light.shine;
        ctx.fillStyle = light.glint; ctx.beginPath();
        for (let i = 0; i < 11; i++) { const half = Math.max(5, wide * (1 - i * .075) * (.62 + (i * 5 % 4) * .13)), x = sunX + Math.sin(i * 2.1 + time * .9) * (4 + i * 1.6), y = 401 + i * 9 + i * i * .8; ctx.roundRect(x - half, y, half * 2, 3 + i * .28, 2); }
        ctx.fill();
        const boat = ((900 - distance * .035) % 2600 + 2600) % 2600 - 60;
        if (boat < w + 60) { ctx.save(); ctx.translate(boat, 409 + Math.sin(time * 1.1) * 1.5); ctx.rotate(Math.sin(time * .9) * .025); ctx.fillStyle = light.cloud[0]; ctx.fill(scene.sail); ctx.fillStyle = light.near; ctx.fill(scene.boat); ctx.restore(); }
        // Three gulls on their way along the shore.
        ctx.strokeStyle = light.cloud[0]; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
        for (let i = 0; i < 3; i++) { const x = ((620 + i * 58 + time * 14 - distance * .05) % (w + 500) + w + 500) % (w + 500) - 100, y = 262 + [0, -26, 14][i] + Math.sin(time * .7 + i) * 6, wing = 13 - i * 1.5, flap = Math.sin(time * 5 + i * 1.7) * 5; ctx.moveTo(x - wing, y - 5 - flap); ctx.quadraticCurveTo(x - wing * .4, y - 6 - flap * .5, x, y); ctx.quadraticCurveTo(x + wing * .4, y - 6 - flap * .5, x + wing, y - 5 - flap); }
        ctx.stroke(); ctx.lineJoin = 'miter';
        ctx.strokeStyle = light.wave;
        scene.waves.forEach((wave, row) => { if (low && row % 2) return; ctx.lineWidth = wave.line; Scenery.strip(ctx, wave.path, wave.period, distance * (.04 + row * .016) + time * (row % 2 ? 9 : -7) + row * 90, w, 1); });
        ctx.lineCap = 'butt';
    }
    forest(ctx, light, scene, distance, time, w, low) {
        ctx.fillStyle = light.far; Scenery.strip(ctx, scene.far.fill, scene.far.period, distance * .025, w);
        ctx.fillStyle = light.mid; Scenery.strip(ctx, scene.mid.fill, scene.mid.period, distance * .05, w);
        Scenery.layer(ctx, scene.near, light.near, light.rim[1], distance * .09, w);
        // The wood ends before the trail does: past this point there are no more trees, only light.
        const at = distance * .13, last = this.recovery && distance > 0 && this.journeyProgress > .15 ? distance / this.journeyProgress * .13 * .82 + 760 : Infinity;
        for (let i = 0; i < scene.spots.length; i++) {
            const [spot, kind] = scene.spots[i], place = at - 150 + (((spot - at + 150) % scene.wood) + scene.wood) % scene.wood, x = place - at;
            if (x > w + 130 || place > last || (low && i % 3 === 2)) continue;
            const tree = scene.trees[kind]; ctx.translate(x, 0);
            ctx.fillStyle = light.trunk; ctx.fill(tree.trunk); ctx.fillStyle = light.leaf[0]; ctx.fill(tree.dark); ctx.fillStyle = light.leaf[1]; ctx.fill(tree.leaf); ctx.fillStyle = light.leaf[2]; ctx.fill(tree.lit);
            ctx.translate(-x, 0);
        }
        ctx.fillStyle = light.plant; Scenery.strip(ctx, scene.ferns, 1700, distance * .17, w);
    }
    nightSky(ctx, light, scene, distance, time, w, top, low) {
        if (light.stars > .02) {
            ctx.fillStyle = '#FFF6DC';
            for (let i = 0; i < (low ? 2 : 3); i++) { ctx.globalAlpha = Math.min(1, light.stars * (.8 + Math.sin(time * 1.3 + i * 2.1) * .2)); Scenery.strip(ctx, scene.stars[i], 1987, distance * .004, w); }
            ctx.globalAlpha = 1;
        }
        // On Ember a star falls twice on the way home. On its last night they hardly stop.
        const p = this.recovery && time && !low ? this.journeyProgress : 0, often = light.falls > .1, turn = p * 26, wide = often ? Math.floor(turn) * .37 % 1 : 0;
        const falls = !p || light.place !== 4 ? -1 : often ? turn % 1 < .62 && Math.floor(turn) % 5 ? turn % 1 / .62 : -1 : p > .575 && p < .6 ? (p - .575) / .025 : p > .885 && p < .91 ? (p - .885) / .025 : -1;
        if (falls >= 0) {
            const fx = w * (.92 - wide * .55 - falls * .34), fy = -20 + wide * 60 + falls * 190, long = 120 * Math.sin(falls * Math.PI);
            ctx.fillStyle = '#FFF6DC'; ctx.beginPath(); ctx.moveTo(fx - 2, fy + 3); ctx.lineTo(fx + long, fy - long * .5); ctx.lineTo(fx + 2, fy - 3); ctx.closePath(); ctx.fill(); Art.star(ctx, fx, fy, 7 * Math.min(1, long / 60), '#FFF6DC');
        }
        const [across, y, r] = light.moon, x = across * w;
        if (y > 430 || r < 4) return;
        ctx.save(); ctx.translate(x, y); ctx.scale(r, r); // No star shines through its dark side.
        const deep = Math.max(0, Math.min(2, (y - top * .62) / (430 - top * .62) * 2)), part = deep > 1 ? 1 : 0;
        Art.ellipse(ctx, 0, 0, .97, .97, light.paint.moon ||= Daylight.mix(light.sky[part], light.sky[part + 1], deep - part)); ctx.fillStyle = '#FFF3CF'; ctx.fill(scene.moon); ctx.restore();
    }
    // Three ribbons over the peaks, plain colours one behind the other, swaying slowly.
    northernLights(ctx, light, time, w, low) {
        const sway = low ? 0 : time;
        for (const [i, color] of [[0, '#3A6CC4'], [1, '#2EB4A4'], [2, '#7CECB0']]) {
            const y = x => 196 - i * 26 + Math.sin(x * .0042 + i * .9 + sway * .16) * 46 + Math.sin(x * .0101 - sway * .11 + i) * 18, tall = x => (92 - i * 27) * light.aurora * (.66 + .34 * Math.sin(x * .0067 + sway * .22 + i * 1.7));
            ctx.fillStyle = Daylight.mix(light.sky[1], color, Math.min(1, light.aurora)); ctx.beginPath(); ctx.moveTo(-10, y(-10));
            for (let x = 10; x <= w + 20; x += 20) ctx.lineTo(x, y(x));
            for (let x = w + 20; x >= -10; x -= 20) ctx.lineTo(x, y(x) - tall(x));
            ctx.closePath(); ctx.fill();
        }
    }
    // Paper lanterns let go from the beach, near ones and far ones.
    lanterns(ctx, light, distance, time, w, top, low) {
        const n = low ? 8 : 16, tall = 380 - top * .5, across = w + 120;
        for (let i = 0; i < n; i++) {
            const near = i % 3 === 0, size = near ? 13 : 6 + i % 2 * 2, rise = ((i * 127 + time * (near ? 15 : 8)) % tall + tall) % tall, x = (((i * 331 - distance * (near ? .05 : .02) + Math.sin(time * .5 + i) * 12) % across) + across) % across - 60, y = 372 - rise;
            const k = size * Math.min(1, light.lanterns) * Math.min(1, rise / 40); if (k < 1) continue;
            ctx.fillStyle = '#FF9A4C'; ctx.beginPath(); ctx.moveTo(x - k * .72, y - k); ctx.quadraticCurveTo(x, y - k * 1.5, x + k * .72, y - k); ctx.lineTo(x + k * .5, y + k); ctx.lineTo(x - k * .5, y + k); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#FFE08C'; ctx.beginPath(); ctx.ellipse(x, y + k * .3, k * .36, k * .56, 0, 0, Math.PI * 2); ctx.fill();
        }
    }
    // Leaves on the wind, each turning over as it comes down.
    falling(ctx, light, distance, time, w, top, low) {
        const n = low ? 10 : 26, tall = 600 - Math.max(-240, top);
        for (let i = 0; i < n; i++) {
            const depth = .3 + i % 4 * .12, x = (((i * 211 - time * (46 + i % 5 * 12) - distance * depth) % (w + 60)) + w + 60) % (w + 60) - 30, y = 598 - tall + ((i * 157 + time * (38 + i % 3 * 14)) % tall), turn = time * (1.4 + i % 3 * .5) + i, size = 5 + i % 3 * 2;
            ctx.fillStyle = light.leaf[i % 3]; ctx.beginPath(); ctx.ellipse(x + Math.sin(turn) * 14, y, size, Math.max(1.2, size * .5 * Math.abs(Math.cos(turn * 1.3))), turn, 0, Math.PI * 2); ctx.fill();
        }
    }
    // Small lights between the trees. Each comes on, wanders a little and goes out.
    fireflies(ctx, light, distance, time, w, low) {
        const n = low ? 12 : 34;
        for (let i = 0; i < n; i++) {
            const on = Math.max(0, Math.sin(time * (.7 + i % 4 * .16) + i * 2.4)) * light.fireflies, r = (1.6 + i % 3 * .9) * on; if (r < .3) continue;
            const x = (((i * 173 - distance * (.09 + i % 3 * .05) + Math.sin(time * .6 + i * 1.3) * 26) % (w + 40)) + w + 40) % (w + 40) - 20, y = 580 - (i * 67) % 300 + Math.sin(time * .8 + i) * 16;
            Art.ellipse(ctx, x, y, r * 2.1, r * 2.1, '#C8E86A66'); Art.ellipse(ctx, x, y, r, r, '#FFF7A8');
        }
    }
    ember(ctx, light, scene, distance, time, w, low) {
        Scenery.layer(ctx, scene.far, light.far, light.rim[0], distance * .02, w);
        for (const [color, part] of [[light.mid, scene.crater], [light.lava, scene.pool], [light.lava, scene.lava], [light.glow, scene.hot]]) { ctx.fillStyle = color; Scenery.strip(ctx, part, 2500, distance * .02, w); }
        Scenery.layer(ctx, scene.mid, light.mid, light.rim[1], distance * .05, w);
        Scenery.layer(ctx, scene.near, light.near, null, distance * .09, w);
        ctx.fillStyle = light.plant; Scenery.strip(ctx, scene.rocks, 1800, distance * .13, w);
        ctx.fillStyle = light.glow; ctx.beginPath();
        for (let i = 0; i < (low ? 6 : 16); i++) { const x = ((i * 137 + time * 8 - distance * .15) % w + w) % w, y = 585 - ((i * 73 + time * 22) % 380), r = 1.4 + i % 3 * .7; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); }
        ctx.fill();
    }
}
