// What stands on the fitted trails (js/trails.js). Each kind is drawn by its own function,
// at whatever size the trail asks for: `x` is its middle, `ground` where it stands.
// This file holds Texas, Alpine and the shared pieces; js/trail-art-wild.js adds the others.
//
// Two rules hold for everything here. What is drawn fills the size the trail asked for, so
// what a player sees is what the dog has to clear. And the top 26 units stay light (a thin
// pole, a blossom, a powder crest), because paws may brush through them.
const TrailArt = {
    kinds: {}, gaps: {}, steps: {}, overs: {},
    old: { fence: 'fence', saguaro: 'cactus', sapling: 'pine', crystal: 'crystal', basalt: 'basalt', tumbleweed: 'tumbleweed', snowball: 'snowball', stump: 'stump', crabs: 'crab', driftwood: 'driftwood', log: 'log', snowpile: 'snowpile' },
    obstacle(ctx, kind, x, ground, w, h, o) {
        if (TrailArt.kinds[kind]) { ctx.save(); TrailArt.kinds[kind](ctx, x, ground, w, h, o); ctx.restore(); return; }
        if (kind === 'crabs') { const n = Math.max(1, Math.round(w / 66)); for (let i = 0; i < n; i++) Art.obstacle(ctx, 'crab', x + (i - (n - 1) / 2) * w / n, ground, 66, h, o.time); return; }
        if (TrailArt.old[kind]) { Art.obstacle(ctx, TrailArt.old[kind], x, ground, w, h, o.time, o.rotation); return; }
        Art.rounded(ctx, x - w / 2, ground - h, w, h, 10, '#8a6a4c');
    },
    gap(ctx, kind, x0, x1, ground, o) {
        if (TrailArt.gaps[kind]) { ctx.save(); TrailArt.gaps[kind](ctx, x0, x1, ground, o); ctx.restore(); if (x1 - x0 > 480) TrailArt.lake(ctx, kind, x0, x1, ground, o); return; }
        Art.rounded(ctx, x0, ground - 2, x1 - x0, 60, 8, '#4E93A6');
    },
    step(ctx, kind, x0, x1, top, base, o) {
        if (TrailArt.steps[kind]) { ctx.save(); TrailArt.steps[kind](ctx, x0, x1, top, base, o); ctx.restore(); return; }
        Art.rounded(ctx, x0, top, x1 - x0, base - top + 4, 8, '#9b7a58');
    },
    over(ctx, kind, x, ground, w, clear, o) {
        if (TrailArt.overs[kind]) { ctx.save(); TrailArt.overs[kind](ctx, x, ground, w, clear, o); ctx.restore(); return; }
        if (o.layer === 'back') { Art.rounded(ctx, x + w * .5, ground - 420, 26, 424, 6, '#5b4634'); Art.rounded(ctx, x - w / 2, ground - clear - 60, w * 1.1, 60, 28, '#5d7f4c'); }
    },
    vent(ctx, x, ground, w, o) { Art.ellipse(ctx, x, ground, w / 2, 12, '#e89a62'); },

    // --- Tools -------------------------------------------------------------------------
    // Anything that keeps its shape is painted once, as sharp as the screen, and stamped
    // from then on: a hundred twigs then cost the phone no more than one picture.
    // The box is given around the current origin, and `paint` draws around that origin too.
    // `zoom` is how far the picture is being stretched right now, for things that grow.
    stamps: new Map(), inked: 0, zoom: 1, INK: 7e6, // points kept at most, about 28 MB
    // `dusk` (0 to 1) warms what is painted to the evening, see `dusk()` below.
    stamp(ctx, key, left, top, w, h, paint, zoom = 1, dusk = 0) {
        if (typeof document === 'undefined' || !ctx.getTransform) { ctx.save(); paint(ctx); ctx.restore(); return; }
        const t = ctx.getTransform(), scale = Math.min(3, Math.hypot(t.a, t.b) / zoom / TrailArt.zoom) || 1;
        key += '@' + scale.toFixed(2); // a hazard card may show the same fence at another size
        let s = TrailArt.stamps.get(key);
        if (s && Math.abs(s.dusk - dusk) > .2) { TrailArt.inked -= s.size; TrailArt.stamps.delete(key); s = null; } // the hour has moved on
        if (!s) {
            const wide = Math.ceil(w * scale), high = Math.ceil(h * scale), size = wide * high;
            if (size > 4e6 || wide > 4000) { ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; paint(ctx); ctx.restore(); return; }
            const canvas = document.createElement('canvas'); canvas.width = wide; canvas.height = high;
            // Kept in ordinary memory. Hundreds of small strokes sent to the graphics chip made the
            // first sight of a fence take some thirty times as long, enough to feel as a stutter.
            const c = canvas.getContext('2d', { willReadFrequently: true }); c.setTransform(scale, 0, 0, scale, -left * scale, -top * scale); c.lineCap = c.lineJoin = 'round'; paint(c);
            if (dusk > .08) TrailArt.warm(c, canvas, dusk);
            TrailArt.inked += size; s = { canvas, scale, size, dusk };
        }
        TrailArt.stamps.delete(key); TrailArt.stamps.set(key, s); // what was used longest ago goes first
        while (TrailArt.inked > TrailArt.INK && TrailArt.stamps.size > 1) { const [old, gone] = TrailArt.stamps.entries().next().value; TrailArt.inked -= gone.size; gone.canvas.width = 0; TrailArt.stamps.delete(old); }
        ctx.drawImage(s.canvas, left, top, s.canvas.width / s.scale, s.canvas.height / s.scale);
    },
    // Snow takes the colour of the sky. js/background.js keeps the light last shown on a trail;
    // this is how far into the evening Alpine is, 0 by day and 1 at the end of a run.
    dusk() { return typeof Daylight === 'undefined' ? 0 : Daylight.made.alpine?.dusk ?? Math.max(0, ((Daylight.made.alpine?.step || 0) / Daylight.STEPS - .52) / .48); },
    // A stamp of snow or ice: the same thing, warmed to the hour.
    frost(ctx, key, left, top, w, h, paint, zoom = 1) { TrailArt.stamp(ctx, key, left, top, w, h, paint, zoom, TrailArt.dusk()); },
    // Colour a finished stamp by that light: rosy where the sun is, lilac low down. The colour is
    // multiplied in, so nothing pale lies over it, and only what is painted takes it.
    warm(c, canvas, dusk) {
        const was = document.createElement('canvas'), w = was.width = canvas.width, h = was.height = canvas.height; was.getContext('2d').drawImage(canvas, 0, 0);
        const light = c.createLinearGradient(0, 0, w * .3, h); light.addColorStop(0, Daylight.mix('#FFFFFF', '#FFE9DE', dusk)); light.addColorStop(1, Daylight.mix('#FFFFFF', '#F6DAF1', dusk));
        c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = light; c.fillRect(0, 0, w, h);
        c.globalCompositeOperation = 'destination-in'; c.drawImage(was, 0, 0); was.width = 0;
    },
    // A steady scatter: the same number for the same thing on every run.
    pick(seed, i) { const n = Math.sin((seed + 1) * 12.9898 + i * 78.233) * 43758.5453; return n - Math.floor(n); },
    // A quick shiver after paws brush the top, gone in a little over half a second.
    rattle(o, rate = 46) { return o.ago < .6 ? Math.sin(o.ago * rate) * (1 - o.ago / .6) ** 2 * (o.quiet ? .3 : 1) : 0; },
    shadow(ctx, x, ground, w, lift = 1) {
        Art.ellipse(ctx, x + w * .14, ground + 4, w * .64 * lift, 7 * lift, 'rgba(35,31,34,0.10)');
        Art.ellipse(ctx, x + 2, ground + 1, w * .4 * lift, 3 * lift, 'rgba(35,31,34,0.20)');
    },
    // A round pole, post or rail between two points, lit from the upper left.
    pole(c, x0, y0, x1, y1, w, [dark, body, light], cap = 'round') {
        const l = Math.hypot(x1 - x0, y1 - y0) || 1; let nx = (y1 - y0) / l, ny = (x0 - x1) / l;
        if (nx + ny * 1.4 > 0) { nx = -nx; ny = -ny; }
        const ux = (x1 - x0) / l * w * .3, uy = (y1 - y0) / l * w * .3; c.lineCap = cap;
        for (const [color, wide, up, inset] of [[dark, w, 0, 0], [body, w * .7, w * .15, 0], [light, w * .2, w * .3, 1]]) {
            c.strokeStyle = color; c.lineWidth = wide; c.beginPath();
            c.moveTo(x0 + nx * up + ux * inset, y0 + ny * up + uy * inset); c.lineTo(x1 + nx * up - ux * inset, y1 + ny * up - uy * inset); c.stroke();
        }
        c.lineCap = 'round';
    },
    // A tuft of grass: tapered blades fanning from one root.
    tuft(c, x, y, size, colors, count = 5, seed = 0) {
        for (let i = 0; i < count; i++) {
            const lean = (i - (count - 1) / 2) / count * 1.7 + (TrailArt.pick(seed, i) - .5) * .3, tall = size * (.62 + .38 * TrailArt.pick(seed, i + 9));
            const root = x + (i - (count - 1) / 2) * size * .1, tx = root + Math.sin(lean) * tall, ty = y - Math.cos(lean) * tall, thick = Math.max(1.3, size * .07);
            c.fillStyle = colors[i % colors.length]; c.beginPath(); c.moveTo(root - thick, y);
            c.quadraticCurveTo(root + (tx - root) * .2 - thick, y + (ty - y) * .6, tx, ty); c.quadraticCurveTo(root + (tx - root) * .3 + thick, y + (ty - y) * .5, root + thick, y); c.fill();
        }
    },
    GRASS: ['#6F7F43', '#8E9A50', '#B3AE62'],
    // The blue flower of a Texas spring, small and cheerful at the foot of things.
    bluebonnet(c, x, y, tall, lean = 0) {
        const tx = x + lean * tall; c.strokeStyle = '#66793F'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y - tall * .5, tx, y - tall * .9); c.stroke();
        for (let i = 0; i < 4; i++) {
            const p = i / 4, r = tall * .15 * (1 - p * .45), cy = y - tall * (.46 + p * .5), cx = x + (tx - x) * (.3 + p * .7);
            Art.ellipse(c, cx - r * .8, cy, r, r * .95, '#4A5FB4'); Art.ellipse(c, cx + r * .8, cy + r * .2, r, r * .95, '#3C4F9E'); Art.ellipse(c, cx, cy - r * .3, r * .8, r * .8, '#7F95E0');
        }
        Art.ellipse(c, tx, y - tall * .99, tall * .07, tall * .09, '#F7F3E4');
    },
    // The pole on top of a jump: cream, with a broad band of the ranch's colour at each end.
    jumpPole(c, half, look) {
        TrailArt.pole(c, -half, 0, half, 0, 11, ['#C39A62', '#FBEBC6', '#FFFFFF'], 'butt'); const band = [['#1F7F86', '#35B0AE', '#A6EBE0'], ['#2B6FA6', '#4AA0DA', '#BDE6FA'], ['#B84A3A', '#EC7355', '#FFC8AE']][look];
        for (const s of [-1, 1]) for (const [from, to] of [[1, .8], [.62, .42]]) TrailArt.pole(c, s * half * from, 0, s * half * to, 0, 11, band, 'butt');
    },
    WOOD: { post: ['#6B412E', '#A56C46', '#DDA876'], rail: ['#8E5637', '#E2B077', '#FFE8BC'], pole: ['#B98A58', '#F6DDA9', '#FFF6DC'], bark: ['#4F392C', '#7B5A41', '#A98460'] },

    // Fresh water beside the trail, under a little sign with a paw on it.
    bowl(ctx, x, ground, o) {
        ctx.save(); ctx.translate(x, ground);
        TrailArt.shadow(ctx, 0, 0, 84);
        TrailArt.stamp(ctx, `bowl${o.track}`, -60, -122, 170, 140, c => {
            const W = TrailArt.WOOD, leaf = o.track === 'ember' ? ['#6E6480', '#8B7D98', '#54506A'] : o.track === 'forest' ? ['#5F7F4C', '#82A060', '#A9BE7C'] : TrailArt.GRASS, snowy = o.track === 'alpine';
            TrailArt.pole(c, 66, 4, 65, -84, 11, W.post);
            c.save(); c.translate(65, -88); c.rotate(-.05);
            c.fillStyle = '#8E5637'; c.beginPath(); c.roundRect(-35, -21, 71, 45, 8); c.fill();
            c.fillStyle = '#EDC48B'; c.beginPath(); c.roundRect(-35, -24, 70, 43, 8); c.fill();
            c.fillStyle = '#FFE8BC'; c.beginPath(); c.roundRect(-32, -23, 64, 8, 5); c.fill();
            c.strokeStyle = '#C9935E'; c.lineWidth = 1.8; for (const y of [-9, 11]) { c.beginPath(); c.moveTo(-30, y); c.quadraticCurveTo(-6, y + 3, 30, y - 1); c.stroke(); }
            TrailArt.paw(c, 0, 0, 16, '#8A4B2C', .1);
            if (snowy) TrailArt.powder(c, -35, -23, 35, -23, 11, 6, 4);
            c.restore();
            if (snowy) TrailArt.powder(c, 50, 6, 84, 6, 9, 0, 2, '#CFE6F0'); else { TrailArt.tuft(c, 74, 6, 26, leaf, 6, 3); TrailArt.tuft(c, 54, 5, 18, leaf, 5, 6); }
            // The bowl: blue enamel with a cream rim, wider at the foot so it never tips.
            const side = c.createLinearGradient(-46, 0, 46, 0); side.addColorStop(0, '#6FB4E0'); side.addColorStop(.35, '#3F86C2'); side.addColorStop(1, '#27598F');
            c.fillStyle = side; c.beginPath(); c.moveTo(-36, -27); c.lineTo(-46, 2); c.quadraticCurveTo(0, 13, 46, 2); c.lineTo(36, -27); c.closePath(); c.fill();
            TrailArt.paw(c, 0, -5, 8.5, '#EAF6FC'); for (const dx of [-26, 26]) Art.ellipse(c, dx, -7, 3.2, 3.6, '#EAF6FC');
            Art.ellipse(c, 0, -27, 37, 10.5, '#F7EFD9'); Art.ellipse(c, 0, -26, 32, 8, '#2F6E9C'); Art.ellipse(c, 0, -24.5, 30, 6.4, '#7CCDE6'); Art.ellipse(c, -9, -26, 13, 2.4, '#DDF6FB');
        });
        // Rings spread over the water once the dog has had a drink.
        if (o.reached) { ctx.lineWidth = 2; for (let i = 0; i < 2; i++) { const p = o.quiet ? .45 + i * .3 : (o.time * .7 + i * .5) % 1; ctx.strokeStyle = `rgba(255,255,255,${(1 - p) * .95})`; ctx.beginPath(); ctx.ellipse(0, -24.5, 5 + 23 * p, 1.2 + 4.6 * p, 0, 0, Math.PI * 2); ctx.stroke(); } }
        ctx.restore();
    },
    // Something the dog ran into is flung up and away behind the trail, turning and shrinking, and
    // is gone in `AWAY` seconds: nothing of it lies in the dog's path or looks like the next thing
    // to leap. A heap, a crowd or anything of snow goes in pieces, everything else whole.
    AWAY: .45,
    knocked(ctx, k, quiet = false) {
        const p = k.age / TrailArt.AWAY; if (p >= 1) return;
        const out = 1 - (1 - p) ** 2, small = (1 - p) ** .8, made = TrailArt.breaks[k.type]; ctx.save();
        if (made && (made.size > 1.6 || TrailArt.HEAPS.has(k.type) || /snow/.test(k.type))) {
            const count = quiet ? 6 : 13, giant = made.size > 1.6, size = (giant ? 1.5 : 1.15) * Math.max(.8, Math.min(1.7, Math.sqrt(k.width * k.height) / 150)) * small, dome = giant || TrailArt.HEAPS.has(k.type), dusk = /snow/.test(k.type) ? TrailArt.dusk() : 0;
            for (let i = 0; i < count; i++) {
                const q = TrailArt.pick(k.seed + 5, i), side = (i * .618 % 1 - .5) * .9, from = k.height * (dome ? 1 - 4 * side * side : .92) * (.2 + .75 * TrailArt.pick(k.seed + 7, i)), x = k.x + side * k.width * (1 + out * .7) + 50 * out, y = k.floor - from - (230 + 190 * q) * out, turn = quiet ? i : i + p * (i % 2 ? 3.4 : -2.6);
                if (made.fling) made.fling(ctx, i, x, y, size * .95, quiet ? 0 : turn - i); else TrailArt.bit(ctx, i < made.once.length ? made.once[i] : made.many[i % made.many.length], x, y, turn, size * (.85 + .4 * q), dusk);
            }
        } else {
            ctx.translate(k.x + 70 * out, k.floor - k.height / 2 - (k.height * .4 + 250) * out); ctx.rotate(p * (quiet ? .3 : 3.4)); ctx.scale(small, small); TrailArt.zoom = small; TrailArt.still(ctx, k, 0, k.height / 2); TrailArt.zoom = 1;
        }
        ctx.restore();
    },
    // The thing itself, holding still, for a tumble to carry.
    still(ctx, k, x, ground, width = k.width) { TrailArt.obstacle(ctx, k.type, x, ground, width, k.height, { time: 0, rotation: k.rotation, seed: k.seed, grown: 1, settled: true, smash: false, ago: Infinity, floor: ground, quiet: true, knocked: true }); },
    // A heap `w` wide and `h` high is a dome. `half` is how far it reaches to either side at a
    // height; `mound` is its outline from left to right as points, `grow` further out all round
    // and `rough` units wobbly.
    half(w, h, up) { return w / 2 * Math.sqrt(Math.max(0, 1 - up / h)); },
    mound(w, h, grow = 0, rough = 0, seed = 1, n = 28) {
        const p = []; for (let i = 0; i <= n; i++) { const a = Math.sin((i / n - .5) * Math.PI); p.push(a * (w / 2 + grow), -(h + grow) * (1 - a * a) + (i && i < n ? (TrailArt.pick(seed, i) - .5) * rough : 0)); } return p;
    },
    // Where a loose piece is `age` seconds after it was thrown, and how high above the ground.
    thrown(vy, age, from) { return Math.max(0, from + vy * age - 850 * age * age); }
};

// --- Texas -----------------------------------------------------------------------------
Object.assign(TrailArt.kinds, {
    // A ranch jump: two stout posts with rails across them, a painted pole on top, and low wings
    // reaching out on both sides. The wings and rail ends stand outside the size the trail asked
    // for. Nothing there is solid, and they make a tall narrow one read as a jump, not a tower.
    fence(ctx, x, ground, w, h, o) {
        const shake = TrailArt.rattle(o), W = TrailArt.WOOD, look = Math.floor(TrailArt.pick(o.seed, 40) * 2.99), past = Math.max(10, 24 - (w - 58) * .1), hop = Math.abs(shake) * 9;
        if (!o.knocked) TrailArt.shadow(ctx, x, ground, w + 60);
        ctx.translate(x, ground); if (shake) ctx.rotate(shake * .012);
        TrailArt.stamp(ctx, `fence${w}x${h}s${look}`, -w / 2 - 84, -h - 4, w + 168, h + 26, c => {
            const thick = w < 80 ? 15 : 18, a = -w / 2 + thick / 2, b = w / 2 - thick / 2, top = 25 - h, r = i => TrailArt.pick(look * 9, i) - .5;
            // The ranch fence it is part of runs off low to both sides: two plain rails to a post.
            const PAINT = [['#1F7F86', '#35B0AE', '#8FE3D6'], ['#2B6FA6', '#4AA0DA', '#A9DCF8'], ['#B84A3A', '#EC7355', '#FFC0A0']][look], low = Math.min(h * .44, 82);
            for (const s of [-1, 1]) {
                const x0 = s * (w / 2 - 6), x1 = s * (w / 2 + 62);
                for (const [at, lean] of [[.4, 2], [.84, -2]]) TrailArt.pole(c, x0, -low * at + lean, x1 + s * 11, -low * at - lean, 12, W.rail, 'butt');
                TrailArt.pole(c, x1, 6, x1, -low - 7, 14, W.post); Art.ellipse(c, x1, -low - 12, 5.6, 3, '#F0CC9C');
            }
            // The far edge of each post, then the rails in front, none of them quite level.
            for (const px of [a, b]) { TrailArt.pole(c, px, 7, px + r(px > 0 ? 2 : 3) * 2, top + 5, thick, W.post); Art.ellipse(c, px + r(px > 0 ? 2 : 3) * 2 - .6, top - 1, thick * .42, 3.6, '#F0CC9C'); }
            if (w > 150) { TrailArt.pole(c, 0, 5, 0, top + 16, thick - 3, W.post); }
            const span = top + 24 + 20, rows = Math.max(2, Math.round(-span / 62) + 1);
            // Braces cross behind the rails, as on a farm gate.
            for (const [x0, x1] of w > 150 ? [[a, 0], [0, b]] : [[a, b]]) for (const [p, q] of [[x0, x1], [x1, x0]]) TrailArt.pole(c, p + (p < q ? 8 : -8), -12, q + (p < q ? -8 : 8), top + 32, 9, ['#7E4B32', '#B97F50', '#DDB07C'], 'butt');
            for (let i = 0; i < rows; i++) {
                const y = -22 + (top + 42) * i / (rows - 1), tilt = r(i + 5) * 5, l = a - past - r(i + 9) * 5, q = b + past + r(i + 14) * 5;
                c.strokeStyle = 'rgba(70,36,20,.32)'; c.lineWidth = 6; c.beginPath(); c.moveTo(a - thick / 2 + 1, y + 11 + tilt); c.lineTo(a + thick / 2, y + 11 + tilt * .8); c.moveTo(b - thick / 2 + 1, y + 11 - tilt * .8); c.lineTo(b + thick / 2, y + 11 - tilt); c.stroke();
                TrailArt.pole(c, l, y + tilt, q, y - tilt, 17, W.rail, 'butt'); c.strokeStyle = '#C08A54'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(l + (q - l) * .3, y + 3 + tilt * .4); c.lineTo(l + (q - l) * .62, y + 2 - tilt * .2); c.stroke();
                for (const px of [a, b]) Art.ellipse(c, px, y - 1 + (px < 0 ? tilt : -tilt) * .8, 2.5, 2.5, '#6B412E');
            }
            // A board with a paw on it, where there is room for one.
            if (h > 128) { const y = top * .52, k = Math.min(1, (w + 6) / 74); c.save(); c.translate(0, y); c.rotate(-.05 + r(20) * .06); c.scale(k, k); c.fillStyle = PAINT[0]; c.beginPath(); c.roundRect(-30, -20, 61, 45, 8); c.fill(); c.fillStyle = PAINT[1]; c.beginPath(); c.roundRect(-30, -23, 60, 43, 8); c.fill(); c.fillStyle = PAINT[2]; c.beginPath(); c.roundRect(-27, -21.6, 54, 5.4, 3); c.fill(); TrailArt.paw(c, 0, 1, 16.5, '#FFF6E0', .08); for (const dx of [-24, 24]) Art.ellipse(c, dx, 13, 2.2, 2.2, '#FFF6E0'); c.restore(); }
            // Something growing at the foot of every fence ties it to the ground.
            TrailArt.tuft(c, a - 4, 11, 26, TrailArt.GRASS, 6, look); TrailArt.tuft(c, b + 6, 10, 21, TrailArt.GRASS, 5, look + 1); TrailArt.tuft(c, -w / 2 - 60, 8, 17, TrailArt.GRASS, 4, 2);
            TrailArt.bluebonnet(c, a + 10, 11, 29, -.12); TrailArt.bluebonnet(c, a - 14, 10, 22, .2); TrailArt.bluebonnet(c, b + 18, 10, 25, .1);
            // Two crooks on the posts hold the loose pole.
            c.strokeStyle = '#6B412E'; c.lineWidth = 4; for (const px of [a, b]) { c.beginPath(); c.moveTo(px - 6, 6 - h); c.quadraticCurveTo(px - 5, 17 - h, px, 17 - h); c.quadraticCurveTo(px + 6, 17 - h, px + 7, 5 - h); c.moveTo(px, 17 - h); c.lineTo(px, top + 2); c.stroke(); }
        });
        // The painted pole lies loose on top, and hops in its crooks when paws tick it.
        ctx.translate(0, 9 - h - hop); if (shake) ctx.rotate(shake * .03);
        TrailArt.stamp(ctx, `pole${w}s${look}`, -w / 2 - 34, -8, w + 68, 16, c => TrailArt.jumpPole(c, w / 2 + past + 2, look));
    }
});
Object.assign(TrailArt.kinds, {
    // One saguaro, or two or three together with a prickly pear between them, in flower.
    saguaro(ctx, x, ground, w, h, o) {
        const sway = TrailArt.rattle(o, 40), count = w < 100 ? 1 : w < 150 ? 2 : 3;
        if (!o.knocked) TrailArt.shadow(ctx, x, ground, w);
        ctx.translate(x, ground); if (sway) ctx.transform(1, 0, -sway * .035, 1, 0, 0);
        TrailArt.stamp(ctx, `saguaro${w}x${h}s${o.seed}`, -w / 2 - 14, -h - 8, w + 28, h + 26, c => {
            // A ribbed stem along any path, with a lit side, ribs and pale spines.
            const stem = (wide, path) => {
                const line = (color, width, shift) => { c.strokeStyle = color; c.lineWidth = width; c.save(); c.translate(shift, shift); c.beginPath(); path(c); c.stroke(); c.restore(); };
                line('#24563F', wide, 0); line('#3F8456', wide - 5, -1); line('#5FA366', wide * .5, -wide * .16); line('#9CCB7E', wide * .11, -wide * .3); line('#2F6E4B', 2, wide * .24); line('#3F8456', 2, wide * .02);
            };
            const spines = (px, y0, y1, wide) => { c.strokeStyle = '#F3EBC0'; c.lineWidth = 1.4; for (let y = y0, i = 0; y > y1; y -= 13, i++) { const s = i % 2 ? 1 : -1; c.beginPath(); c.moveTo(px + s * wide * .1, y); c.lineTo(px + s * wide * .1 + 4, y - 4); c.moveTo(px - s * wide * .34, y - 4); c.lineTo(px - s * wide * .34 - 4, y - 8); c.stroke(); } };
            const bloom = (px, y, r) => { for (let i = 0; i < 5; i++) { const a = Math.PI * (1.02 + i * .24); Art.ellipse(c, px + Math.cos(a) * r * .8, y + Math.sin(a) * r * .55, r * .5, r * .56, i % 2 ? '#F58FA8' : '#EE6F93'); } Art.ellipse(c, px, y - r * .1, r * .5, r * .34, '#FFE07A'); };
            const cactus = (cx, foot, tall, wide, left, right, up) => {
                const trunk = foot - tall + wide / 2 + 9;
                for (const [reach, side, from, to] of [[left, -1, .42, .74], [right, 1, .34, .62 + up]]) {
                    if (!reach) continue;
                    const arm = wide * .72, ax = cx + side * (reach - arm / 2), y0 = foot - tall * from, y1 = Math.max(trunk + 14, foot - tall * to), turn = Math.min(18, reach * .4);
                    stem(arm, p => { p.moveTo(cx, y0); p.lineTo(ax - side * turn, y0); p.quadraticCurveTo(ax, y0, ax, y0 - turn); p.lineTo(ax, y1); });
                    spines(ax, y0 - turn, y1, arm); bloom(ax, y1 - arm / 2 + 1, arm * .42);
                }
                stem(wide, p => { p.moveTo(cx, foot); p.lineTo(cx, trunk); }); spines(cx, foot - 12, trunk, wide); bloom(cx, trunk - wide / 2 + 2, wide * .44);
            };
            const pear = (px, foot, size) => {
                for (const [dx, dy, r, lean] of [[0, 0, 1, 0], [-.72, -.78, .74, -.5], [.66, -.86, .8, .45], [.05, -1.42, .62, 0]]) {
                    c.save(); c.translate(px + dx * size, foot - size * .8 + dy * size); c.rotate(lean);
                    Art.ellipse(c, 0, 0, size * .66 * r, size * .84 * r, '#2C6A4C'); Art.ellipse(c, -size * .08, -size * .08, size * .54 * r, size * .7 * r, '#5C9F63'); Art.ellipse(c, -size * .22 * r, -size * .3 * r, size * .2 * r, size * .28 * r, '#8CC37B'); c.restore();
                }
                bloom(px + size * .05, foot - size * 2.7, size * .3); bloom(px - size * .95, foot - size * 2.2, size * .26);
            };
            if (count === 1) { const wide = Math.max(24, Math.min(32, w * .37)); cactus(-1, -6, h - 9, wide, w / 2 - 1, w / 2 - 1, o.seed % 2 * .1); }
            else {
                const wide = count === 2 ? 30 : 34, mid = count === 3 ? 0 : (w - 100) * .55;
                if (count === 3) cactus(6, -13, h * .94 - 9, 32, 0, 0, 0);
                cactus(w / 2 - 36, -10, h - 17, wide - 2, mid, 35, .1);
                cactus(-w / 2 + (count === 2 ? 36 : 44), -8, h - 12, wide, count === 2 ? 34 : 42, count === 2 ? 0 : 38, 0);
                pear(count === 2 ? 4 : 14, 7, count === 2 ? 16 : 21);
            }
            TrailArt.tuft(c, -w * .22, 8, 20, TrailArt.GRASS, 5, o.seed); TrailArt.tuft(c, w * .34, 6, 16, TrailArt.GRASS, 4, o.seed + 2);
        });
    },
    // A heap of the harvest: square bales tied with red twine, stacked in two steps with a round
    // one on top, and loose hay filling the shoulders down to the ground.
    hay(ctx, x, ground, w, h, o) {
        const bump = Math.abs(TrailArt.rattle(o)) * 3, look = o.seed % 5;
        if (!o.knocked) TrailArt.shadow(ctx, x, ground, w);
        ctx.translate(x, ground);
        TrailArt.stamp(ctx, `hay${w}x${h}s${look}`, -w / 2 - 34, -h - 20, w + 68, h + 38, c => {
            const trace = p => { c.beginPath(); c.moveTo(-w / 2 - 5, 7); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.lineTo(w / 2 + 5, 7); c.closePath(); };
            const straw = (px, y, long, turn, color, thick = 2.4) => { c.strokeStyle = color; c.lineWidth = thick; c.beginPath(); c.moveTo(px - Math.cos(turn) * long / 2, y - Math.sin(turn) * long / 2); c.lineTo(px + Math.cos(turn) * long / 2, y + Math.sin(turn) * long / 2); c.stroke(); };
            // Combed the way it slid, down and out from the top.
            const comb = (count, grow, from, colors) => { for (let i = 0; i < count; i++) { const side = TrailArt.pick(look + from, i) * 2 - 1, px = side * (w / 2 + grow), roof = (h + grow) * (1 - side * side), y = -roof * (.06 + .92 * TrailArt.pick(look + from + 3, i)); straw(px, y, 13 + 8 * TrailArt.pick(from, i), Math.atan2(4 * h * side * .5, w * .5) + (TrailArt.pick(from + 6, i) - .5) * .7, colors[i % colors.length]); } };
            const loose = c.createLinearGradient(-w * .3, -h, w * .3, 6); loose.addColorStop(0, '#EDBB52'); loose.addColorStop(.5, '#CF9233'); loose.addColorStop(1, '#94601F');
            trace(TrailArt.mound(w, h, 2, 7, look, 40)); c.fillStyle = loose; c.fill(); comb(Math.round(w * h / 420), -3, 2, ['#B0742A', '#F4CF72', '#C98A33']);
            // The stack, from the top down, so that each bale sits on the one below it.
            const low = h * .37, mid = h * .33, r = (h - low - mid) / 2 + h * .03, top = TrailArt.half(w, h, low + mid) * .82;
            if (top > r * 2.1) for (const s of [-1, 1]) TrailArt.bale(c, s * top * .62, -low - mid - r * .62 + 2, r * .72, 0, look + s + 1); // room for two small ones beside it
            TrailArt.bale(c, 0, -h + r + 2, r, 0, look);
            for (const [foot, tall, share, k] of [[low - 2, mid, .95, 1], [0, low, .97, 0]]) {
                const half = TrailArt.half(w, h, foot + tall) * share + h * .045, n = Math.max(1, Math.round(half * 2 / (tall * 1.75))), wide = half * 2 / n;
                for (let i = 0; i < n; i++) TrailArt.brick(c, -half + wide * i + 1, -foot - tall, wide - 2, tall + (k ? 4 : 5), look + i * 3 + k * 7);
            }
            // Loose hay at both ends, and wisps on every step.
            for (const s of [-1, 1]) {
                const a = TrailArt.half(w, h, low) * .97 + h * .01, b = w / 2 + 9; c.fillStyle = '#B97D2B'; c.beginPath(); c.moveTo(s * (a - 20), 8); c.quadraticCurveTo(s * (a - 6), -low * .72, s * (a + 5), -low * .64); c.quadraticCurveTo(s * (a + (b - a) * .7), -low * .3, s * b, 8); c.closePath(); c.fill();
                c.fillStyle = '#EDBC55'; c.beginPath(); c.moveTo(s * (a - 14), 7); c.quadraticCurveTo(s * (a - 4), -low * .6, s * (a + 4), -low * .58); c.quadraticCurveTo(s * (a + (b - a) * .55), -low * .26, s * (b - 8), 7); c.closePath(); c.fill();
                for (let i = 0; i < 13; i++) { const q = TrailArt.pick(look + s, i), px = a - 10 + (b - a + 8) * q; straw(s * px, 2 - low * .5 * (1 - q) * TrailArt.pick(look + s + 5, i), 15, s * (.75 + .4 * TrailArt.pick(i, 8)), ['#FFE9A6', '#A86C22', '#F7D27A'][i % 3], 2.6); }
                for (let i = 0; i < 5; i++) straw(s * (TrailArt.half(w, h, low + mid) * .9 + i * 5 - 9), -low - mid - 2 + i * 1.5, 13, s * (.2 + i * .25), i % 2 ? '#FFE9A6' : '#C98A33');
            }
            for (let i = 0; i < 7; i++) { const lean = (i - 3) * .3; straw((i - 3) * 4, -h - 1 + Math.abs(i - 3) * 1.2, 15, -Math.PI / 2 + lean, i % 2 ? '#FFE39A' : '#D79C41', 2.2); }
            for (let i = 0; i < 9; i++) straw(-w / 2 + w * TrailArt.pick(look, i + 3), 5 + 5 * TrailArt.pick(look, i + 20), 11, .2 - i % 3 * .2, i % 2 ? '#F1CE7A' : '#B98236', 2);
            TrailArt.bluebonnet(c, -w / 2 - 8, 9, 25, -.15); TrailArt.bluebonnet(c, w / 2 + 6, 9, 23, .15); TrailArt.bluebonnet(c, w / 2 - 8, 11, 17, -.1);
        });
        if (bump) for (let i = 0; i < 6; i++) { const p = o.ago / .6; ctx.strokeStyle = '#F7DA8C'; ctx.lineWidth = 2.4; const px = (i - 2.5) * w / 12 + (i % 2 ? 1 : -1) * p * 20, y = -h + 4 - 30 * Math.sin(p * 2.6) + i % 3 * 5; ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px + 9, y - 5 + i % 2 * 8); ctx.stroke(); }
    },
    // Woven twigs with the light coming through, a few flowers picked up along the way.
    tumbleweed(ctx, x, ground, w, h, o) {
        const r = Math.min(w, h) / 2, size = Math.round(r), lift = o.floor === undefined ? 0 : Math.max(0, o.floor - ground);
        if (!o.knocked) TrailArt.shadow(ctx, x, ground + lift, w, 1 - Math.min(.5, lift / 90));
        ctx.translate(x, ground - h / 2 + TrailArt.rattle(o) * 2); ctx.rotate(o.rotation + (o.smash ? o.seed : 0));
        TrailArt.stamp(ctx, `tumble${size}v${o.seed % 3}`, -r - 5, -r - 5, r * 2 + 10, r * 2 + 10, c => TrailArt.weave(c, r, o.seed % 3));
    }
});
Object.assign(TrailArt, {
    // One round bale: a flat face of curled straw, and `deep` of its side behind it.
    bale(c, cx, cy, r, deep, seed) {
        const side = c.createLinearGradient(0, cy - r, 0, cy + r); side.addColorStop(0, '#F3CE72'); side.addColorStop(.35, '#DDA746'); side.addColorStop(1, '#9A6529');
        c.fillStyle = side; c.beginPath(); c.arc(cx, cy, r, Math.PI / 2, Math.PI * 1.5); c.lineTo(cx + deep, cy - r); c.arc(cx + deep, cy, r, -Math.PI / 2, Math.PI / 2); c.closePath(); c.fill();
        c.save(); c.clip();
        for (let i = 0; i < 16; i++) { const a = -1.5 + i * .2, y = cy + Math.sin(a) * r, off = Math.cos(a) * r; c.strokeStyle = i % 2 ? '#B87E33' : '#F6D888'; c.lineWidth = 1.6; const from = cx + off - 4 + TrailArt.pick(seed, i) * deep * .6; c.beginPath(); c.moveTo(from, y); c.lineTo(from + deep * .55 + 5, y); c.stroke(); }
        // Two turns of twine.
        c.strokeStyle = '#FFF0C4'; c.lineWidth = 2.6; for (const p of deep > 30 ? [.4, .8] : [.6]) { c.beginPath(); c.ellipse(cx + deep * p, cy, r, r, 0, -Math.PI / 2, Math.PI / 2); c.stroke(); }
        c.restore();
        const face = c.createRadialGradient(cx - r * .35, cy - r * .4, r * .1, cx, cy, r); face.addColorStop(0, '#FBE29A'); face.addColorStop(.6, '#EBBF60'); face.addColorStop(1, '#CB9040');
        Art.ellipse(c, cx, cy, r - .5, r - .5, face);
        // The curl, drawn as one long line, with loose straw across it.
        const curl = (color, width, from, shift) => { c.strokeStyle = color; c.lineWidth = width; c.beginPath(); for (let i = 0; i <= 110; i++) { const p = i / 110, a = from + p * 26, d = r * (.07 + p * .87); c.lineTo(cx + Math.cos(a) * d + shift, cy + Math.sin(a) * d + shift); } c.stroke(); };
        curl('#B67B30', 3, seed, 0); curl('#FFEDB0', 1.5, seed, -2);
        for (let i = 0; i < 26; i++) { const a = TrailArt.pick(seed, i) * 6.28, d = r * (.25 + .7 * TrailArt.pick(seed, i + 40)), px = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d; c.strokeStyle = i % 3 ? '#F8DC8F' : '#A86F2C'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px, y); c.lineTo(px - Math.sin(a) * 9 + 2, y + Math.cos(a) * 9 - 2); c.stroke(); }
        for (let i = 0; i < 9; i++) { const a = Math.PI * (1.05 + i * .11), px = cx + Math.cos(a) * r * .97, y = cy + Math.sin(a) * r * .97; c.strokeStyle = i % 2 ? '#F6D888' : '#DDA746'; c.lineWidth = 2; c.beginPath(); c.moveTo(px, y); c.lineTo(px + Math.cos(a) * 5 + i % 3 * 3 - 3, y + Math.sin(a) * 6); c.stroke(); }
    },
    // One square bale, its top-left corner at (x, y), tied twice with red twine.
    brick(c, x, y, w, h, seed) {
        const lid = h * .2, face = c.createLinearGradient(0, y, 0, y + h); face.addColorStop(0, '#F3C860'); face.addColorStop(.5, '#E2A945'); face.addColorStop(1, '#B4762A');
        c.fillStyle = '#80501C'; c.beginPath(); c.roundRect(x - 1.4, y - 1, w + 2.8, h + 2.4, h * .14); c.fill();
        c.fillStyle = face; c.beginPath(); c.roundRect(x, y, w, h, h * .12); c.fill(); c.save(); c.clip();
        c.fillStyle = '#FFE79C'; c.fillRect(x, y, w, lid); c.fillStyle = '#D0953A'; c.fillRect(x, y + lid, w, 2.2);
        for (let i = 0; i < w * h / 190; i++) { const px = x + w * TrailArt.pick(seed, i), y1 = y + lid + 5 + (h - lid - 6) * TrailArt.pick(seed + 2, i), long = 8 + 10 * TrailArt.pick(seed + 4, i); c.strokeStyle = ['#FBDF93', '#B5782C', '#F6D07A'][i % 3]; c.lineWidth = 1.9; c.beginPath(); c.moveTo(px, y1); c.lineTo(px + long, y1 + (TrailArt.pick(seed + 6, i) - .5) * 6); c.stroke(); }
        for (const p of [.27, .73]) for (const [color, thick, off] of [['#9C3327', 4.6, .6], ['#E8604A', 2.6, -.4]]) { c.strokeStyle = color; c.lineWidth = thick; c.beginPath(); c.moveTo(x + w * p + off + 5, y - 2); c.lineTo(x + w * p + off, y + lid); c.lineTo(x + w * p + off, y + h + 2); c.stroke(); }
        c.restore();
    },
    weave(c, r, look) {
        const pick = i => TrailArt.pick(look * 7 + 2, i), twigs = Math.round(15 + r * .12);
        Art.ellipse(c, 0, 0, r * .82, r * .82, '#7A4A2ACC');
        // Passes from dark to light: long bent twigs that go most of the way round and
        // out at the rim, where they fork.
        [['#5F3A23', 3.6, 1], ['#8F5B30', 3.2, 1], ['#C98F4E', 3, 1], ['#F0C884', 2.4, .8], ['#FFEBB8', 1.8, .4]].forEach(([color, thick, share], pass) => {
            c.strokeStyle = color; c.lineWidth = Math.max(1.3, thick * (.55 + r / 150));
            for (let i = 0; i < twigs * share; i++) {
                const n = i + pass * 40, turn = pick(n) * 6.283, flat = .04 + .9 * pick(n + 11) ** 1.25, big = r * (.66 + .27 * pick(n + 23)), from = pick(n + 31) * 6.283, long = 1.6 + pick(n + 5) * 1.7;
                c.save(); c.rotate(turn); c.beginPath(); c.ellipse(0, 0, big, big * flat, 0, from, from + long); c.stroke();
                const ex = Math.cos(from + long) * big, ey = Math.sin(from + long) * big * flat, l = Math.hypot(ex, ey) || 1;
                if (l > r * .6) for (const fork of [-.35, .3]) { const a = Math.atan2(ey, ex) + fork, out = Math.min(r * 1.0, l + r * .2); c.beginPath(); c.moveTo(ex, ey); c.quadraticCurveTo(ex * 1.08, ey * 1.08, Math.cos(a) * out, Math.sin(a) * out); c.stroke(); }
                c.restore();
            }
        });
        for (let i = 0; i < 9; i++) { const a = i * 2.4 + look, d = r * (.35 + .5 * pick(i + 200)); c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d); c.rotate(a); Art.ellipse(c, 0, 0, r * .075, r * .035, i % 2 ? '#94A35A' : '#C4C67E'); c.restore(); }
        for (let i = 0; i < 3; i++) { const a = i * 2.2 + look * 2, d = r * (.5 + .16 * i), px = Math.cos(a) * d, y = Math.sin(a) * d, s = Math.max(2.6, r * .062); for (let k = 0; k < 5; k++) Art.ellipse(c, px + Math.cos(k * 1.257) * s, y + Math.sin(k * 1.257) * s, s * .72, s * .72, i === 1 ? '#6F86D6' : '#F7F0DC'); Art.ellipse(c, px, y, s * .6, s * .6, '#F2B441'); }
    }
});

// --- Alpine ----------------------------------------------------------------------------
Object.assign(TrailArt, {
    SNOW: { white: '#FFFFFF', light: '#D8EEF7', body: '#8CC6E2', blue: '#5AA3CB', deep: '#3A7FAB' },
    // Powder lying along the top of something, from x0 to x1, hanging over in soft drips.
    powder(c, x0, y0, x1, y1, thick, drip, seed, shade = '#A9D6EA', pitch = 17) {
        const n = Math.max(2, Math.round((x1 - x0) / pitch)), at = p => y0 + (y1 - y0) * p;
        for (const [color, sink] of [[shade, 4], ['#FFFFFF', 0]]) {
            c.fillStyle = color; c.beginPath(); c.moveTo(x0 - 3, at(0) + sink + 3);
            c.bezierCurveTo(x0 - 4, at(0) - thick * .9, x0 + (x1 - x0) * .18, at(.2) - thick * 1.15, x0 + (x1 - x0) * .42, at(.42) - thick * .92);
            c.bezierCurveTo(x0 + (x1 - x0) * .62, at(.6) - thick * .72, x0 + (x1 - x0) * .72, at(.75) - thick * 1.12, x1 - (x1 - x0) * .1, at(.92) - thick * .86);
            c.quadraticCurveTo(x1 + 4, at(1) - thick * .5, x1 + 3, at(1) + sink + 3);
            for (let i = n; i > 0; i--) { const p1 = i / n, p0 = (i - 1) / n, px1 = x0 - 3 + (x1 - x0 + 6) * p1, px0 = x0 - 3 + (x1 - x0 + 6) * p0, d = drip * (.35 + .9 * TrailArt.pick(seed, i)); c.bezierCurveTo(px1 - 1, at(p1) + sink + 3 + d, px0 + 1, at(p0) + sink + 3 + d, px0, at(p0) + sink + 2); }
            c.closePath(); c.fill();
        }
    },
    // A small coral pennant: on this trail it says "over here, leap".
    pennant(ctx, x, foot, tall, time, shake, quiet) {
        const wave = (quiet ? 0 : Math.sin(time * 3.4 + x) * 2) + shake * 7, tip = foot - tall;
        ctx.lineCap = 'round'; ctx.strokeStyle = '#8A5A41'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(x, foot); ctx.lineTo(x + shake * 3, tip); ctx.stroke();
        ctx.fillStyle = '#F0604D'; ctx.beginPath(); ctx.moveTo(x + shake * 3, tip); ctx.quadraticCurveTo(x + 12, tip + 1 + wave, x + 25, tip + 8 + wave); ctx.quadraticCurveTo(x + 11, tip + 9 + wave * .6, x + shake * 3, tip + 16); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#FFB59C'; ctx.beginPath(); ctx.moveTo(x + shake * 3, tip); ctx.quadraticCurveTo(x + 12, tip + 1 + wave, x + 25, tip + 8 + wave); ctx.quadraticCurveTo(x + 11, tip + 3 + wave, x + shake * 3, tip + 5); ctx.closePath(); ctx.fill();
    },
    paw(c, x, y, size, color, lean = 0) {
        c.save(); c.translate(x, y); c.rotate(lean);
        Art.ellipse(c, 0, size * .3, size * .52, size * .42, color);
        for (const [dx, dy] of [[-.62, -.16], [-.23, -.56], [.23, -.56], [.62, -.16]]) Art.ellipse(c, dx * size, dy * size, size * .2, size * .27, color);
        c.restore();
    },
    // A snow hare from the chest up, sitting at the origin: long ears, one of them bent.
    hare(ctx, shake, time) {
        const twitch = Math.sin(time * 1.7) > .93 ? Math.sin(time * 30) * .09 : 0;
        for (const [px, lean, bent] of [[-5, -.2, 0], [6, .26, 1]]) { ctx.save(); ctx.translate(px, -24); ctx.rotate(lean + shake * .25 + (bent ? twitch : 0)); TrailArt.stamp(ctx, 'ear' + bent, -9, -36, 24, 40, c => { const ear = (wide, tall, color) => { c.fillStyle = color; c.beginPath(); c.moveTo(-wide, 2); c.quadraticCurveTo(-wide * 1.25, -tall * .7, bent ? 3 : 0, -tall); if (bent) c.quadraticCurveTo(wide * 2.1, -tall * .9, wide * 1.6, -tall * .5); c.quadraticCurveTo(wide * 1.25, -tall * .4, wide, 2); c.closePath(); c.fill(); }; ear(6.6, 33, '#6FA9C8'); ear(5.4, 31, '#FFFFFF'); c.translate(0, -2); ear(2.6, 24, '#F7B9BE'); Art.ellipse(c, bent ? 5 : 0, -28, 2.6, 3, '#5F6B7C'); }); ctx.restore(); }
        TrailArt.stamp(ctx, 'hare', -22, -34, 44, 44, c => {
            Art.ellipse(c, 0, 2, 17, 14, '#6FA9C8'); Art.ellipse(c, -.6, 2, 15.4, 13, '#EFF8FC'); Art.ellipse(c, 0, -15, 15.4, 13.4, '#6FA9C8'); Art.ellipse(c, -.6, -15.4, 14, 12.2, '#FFFFFF');
            for (const s of [-1, 1]) { Art.ellipse(c, s * 6, -17, 2.9, 3.5, '#2C2A33'); Art.ellipse(c, s * 6 - 1, -18.2, 1.1, 1.2, '#FFFFFF'); Art.ellipse(c, s * 9.4, -11.4, 2.8, 1.9, '#F9C6C8'); }
            Art.ellipse(c, 0, -12.6, 2.3, 1.7, '#E8808A'); c.strokeStyle = '#5F6B7C'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-3.4, -8.6); c.quadraticCurveTo(-1.4, -7.4, 0, -9.6); c.quadraticCurveTo(1.4, -7.4, 3.4, -8.6); c.stroke();
        });
    },
    // A few flakes knocked loose, falling from around (x, y).
    flakes(ctx, x, y, w, age, quiet, count = 9) {
        for (let i = 0; i < (quiet ? 4 : count); i++) { const p = TrailArt.pick(i, 3), px = x + (TrailArt.pick(i, 7) - .5) * w + (p - .5) * 70 * age, py = y + (-60 + 50 * p) * age + 230 * age * age; Art.ellipse(ctx, px, py, 2.4 + p * 3, 2.2 + p * 2.4, i % 3 ? '#FFFFFF' : '#CFE8F3'); }
    }
});
Object.assign(TrailArt.kinds, {
    // One wall of packed snow, cut in blocks and laid like bricks however wide it is, with the
    // lit end toward the dog and loose snow banked against its foot. Flagged at both ends.
    snowwall(ctx, x, ground, w, h, o) {
        const S = TrailArt.SNOW, shake = TrailArt.rattle(o), look = Math.floor(TrailArt.pick(o.seed, 40) * 3.99), a = -w / 2, b = w / 2;
        if (!o.knocked) TrailArt.shadow(ctx, x, ground, w + 40);
        ctx.translate(x, ground);
        TrailArt.frost(ctx, `wall${w}x${h}s${look}`, a - 66, -h - 6, w + 132, h + 26, c => {
            const m = a + Math.min(w * .4, 38), top = 27 - h, rows = Math.max(2, Math.round((h - 24) / 38)), pick = (i, k) => TrailArt.pick(look * 5 + i, k);
            const lit = c.createLinearGradient(0, top, 0, 6); lit.addColorStop(0, '#FFFFFF'); lit.addColorStop(1, '#BFE2F1');
            const dim = c.createLinearGradient(a, top, b, 8); dim.addColorStop(0, '#9CCFE8'); dim.addColorStop(1, '#5AA3CB');
            // Drifts lean on both ends. They are only powder: nothing there to bump.
            for (const s of [-1, 1]) { const foot = s * (w / 2 + 56), root = s * (w / 2 - 8), up = Math.min(h * .34, 62); for (const [color, g] of [[s < 0 ? '#B9DFEF' : '#8CC6E2', 0], [s < 0 ? '#FFFFFF' : '#D8EEF7', 6]]) { c.fillStyle = color; c.beginPath(); c.moveTo(foot, 9); c.bezierCurveTo(s * (w / 2 + 34), 6 + g * .4, s * (w / 2 + 16), -up * .4 + g, root, -up + g * 1.4); c.lineTo(root, 9); c.closePath(); c.fill(); } }
            const shape = () => { c.beginPath(); c.moveTo(a - 5, 1); c.quadraticCurveTo(a + 1, top * .5, a + 5, top - 8); c.lineTo(b - 5, top); c.quadraticCurveTo(b - 1, top * .5, b + 4, 9); c.lineTo(m, 9); c.closePath(); };
            shape(); c.fillStyle = dim; c.fill(); c.save(); c.clip();
            c.fillStyle = lit; c.beginPath(); c.moveTo(a - 9, 12); c.lineTo(a - 9, top - 16); c.lineTo(m - 2, top - 8); c.quadraticCurveTo(m - 5, top * .5, m + 1, 12); c.closePath(); c.fill();
            // Big blocks, pressed together by mittened hands: soft seams, a few set proud.
            const face = b - m, columns = Math.max(1, Math.round(face / 54)), each = face / columns;
            for (let i = 0; i < rows; i++) {
                const y = top + (8 - top) * i / rows, tall = (8 - top) / rows;
                for (let k = -1; k < columns + 1; k++) {
                    const x0 = Math.max(m, m + (k + (i % 2 ? .5 : 0)) * each + pick(i, k + 4) * 7 - 3), x1 = Math.min(b + 4, m + (k + 1 + (i % 2 ? .5 : 0)) * each + pick(i, k + 5) * 7 - 3); if (x1 - x0 < 9) continue;
                    const tone = pick(i + 9, k + 2); Art.rounded(c, x0 + 1.6, y + 2.4, x1 - x0 - 3.2, tall - 3.6, 7, tone > .7 ? '#A9D6EC' : tone > .3 ? '#8FC8E4' : '#7FBCDC'); Art.rounded(c, x0 + 4, y + 3.6, (x1 - x0) * .7, 4.4, 2.2, tone > .5 ? '#CDE8F4' : '#B5DBED');
                }
                const cut = a + (m - a) * (i % 2 ? .36 : .62); c.lineWidth = 2.6; c.strokeStyle = '#B5D9EA'; c.beginPath(); if (i) { c.moveTo(m, y); c.quadraticCurveTo((m + a) / 2, y - 3, a - 5, y - 8); } c.moveTo(cut, y - 2); c.lineTo(cut - 1, y + tall - 8); c.stroke();
            }
            c.restore();
            c.strokeStyle = '#FFFFFF'; c.lineWidth = 3; c.beginPath(); c.moveTo(m + 1, 5); c.quadraticCurveTo(m - 5, top * .5, m - 2, top); c.stroke();
            if (face > 24) { const r = Math.min(24, face * .24); TrailArt.paw(c, (m + b) / 2 + 2, top * .5 + 3, r, '#E4F4FB', .12); TrailArt.paw(c, (m + b) / 2, top * .5, r, '#3F87B4', .12); }
            TrailArt.powder(c, a - 1, top - 7, b, top + 4, 15, 12, look, '#A9D6EA', 24);
            TrailArt.powder(c, a - 9, 8, b + 8, 10, 8, 0, look + 4, '#CFE6F0', 34);
        });
        TrailArt.pennant(ctx, w < 90 ? w * .06 : a + 22, 24 - h, 22, o.time, shake, o.quiet); if (w >= 90) TrailArt.pennant(ctx, b - 26, 25 - h, 22, o.time + .8, shake, o.quiet);
        if (o.ago < .6) TrailArt.flakes(ctx, 0, 22 - h, w * .8, o.ago, o.quiet);
    },
    // A small fir bent under its snow, or a few of them close together. One wears a scarf.
    sapling(ctx, x, ground, w, h, o) {
        const n = w < 106 ? 1 : w < 156 ? 2 : 3, shake = TrailArt.rattle(o, 38);
        if (!o.knocked) TrailArt.shadow(ctx, x, ground, w);
        ctx.translate(x, ground); if (shake) ctx.transform(1, 0, -shake * .05, 1, 0, 0);
        const each = n === 1 ? w : n === 2 ? w * .56 : w * .44, spot = k => n === 1 ? 0 : -w / 2 + each / 2 + k * (w - each) / (n - 1);
        TrailArt.frost(ctx, `fir${w}x${h}s${o.seed}`, -w / 2 - 14, -h - 6, w + 28, h + 26, c => {
            for (const k of n === 3 ? [1, 0, 2] : [1, 0].slice(2 - n)) TrailArt.fir(c, spot(k), n === 3 && k === 1 ? -4 : 5, k === 0 ? h + 3 : h - (k === 1 ? 9 : 5), each, o.seed + k * 3);
            // Knitted, wound once round with one end hanging.
            const sx = spot(0), sy = -h * .5, sw = each * .3, band = (y0, y1, color) => { c.fillStyle = color; c.beginPath(); c.moveTo(sx - sw, sy + y0 - 5); c.quadraticCurveTo(sx, sy + y0 + 7, sx + sw, sy + y0 - 5); c.lineTo(sx + sw + 1, sy + y1 - 6); c.quadraticCurveTo(sx, sy + y1 + 7, sx - sw - 1, sy + y1 - 6); c.closePath(); c.fill(); };
            const long = Math.min(40, h * .22); c.save(); c.translate(sx + sw * .34, sy + 6); c.rotate(-.1);
            Art.rounded(c, -7, 0, 15, long, 3, '#D24836'); c.fillStyle = '#FFE3CE'; c.fillRect(-7, long - 11, 15, 4); c.fillRect(-7, long - 19, 15, 4); c.strokeStyle = '#D24836'; c.lineWidth = 2; for (const dx of [-5, -1, 3, 6.5]) { c.beginPath(); c.moveTo(dx, long); c.lineTo(dx, long + 5); c.stroke(); } c.restore();
            band(-7, 8, '#B93A2B'); band(-7, 5.5, '#F0604D'); band(-4, -1.5, '#FFE3CE'); band(1, 2.6, '#FF9A80');
        });
        if (o.ago < .6) TrailArt.flakes(ctx, 0, -h + 26, w * .8, o.ago, o.quiet);
    },
    // A great drift the wind has blown up like a wave: it climbs from the left, curls over at the
    // crest and leaves a blue hollow under the curl, where a snow hare has made itself at home.
    snowbank(ctx, x, ground, w, h, o) {
        const shake = TrailArt.rattle(o), look = o.seed % 5, D = v => -h * Math.max(0, 1 - v * v), W = w / 2; // v runs -1 to 1 across the dome
        if (!o.knocked) TrailArt.shadow(ctx, x, ground, w);
        ctx.translate(x, ground);
        // The hare looks out over the lee side; its ears are all that ever sticks up.
        if (!o.knocked) { ctx.save(); ctx.translate(W * .6, D(.6) + 4 + Math.abs(shake) * 7); ctx.scale(.9, .9); TrailArt.hare(ctx, shake, o.quiet ? 0 : o.time); ctx.restore(); }
        TrailArt.frost(ctx, `bank${w}x${h}s${look}`, -W - 26, -h - 26, w + 52, h + 46, c => {
            const over = (from, to, lift, n = 14) => { for (let i = 0; i <= n; i++) { const v = from + (to - from) * i / n; c.lineTo(v * W, D(v) - lift); } };
            // The whole drift, blue where it turns from the light.
            const body = c.createLinearGradient(-W * .5, -h, W * .5, 10); body.addColorStop(0, '#E4F4FB'); body.addColorStop(.42, '#B5DDEF'); body.addColorStop(1, '#62A9D0');
            c.fillStyle = body; c.beginPath(); c.moveTo(-W - 8, 9); over(-1, 1, 3, 30); c.lineTo(W + 8, 9); c.closePath(); c.fill(); c.save(); c.clip();
            // The hollow under the curl, and the ripples the wind combed below it.
            c.fillStyle = '#5BA2CA'; c.beginPath(); c.moveTo(W * .02, -h * .97); c.bezierCurveTo(W * .5, -h * .98, W * .56, -h * .7, W * .3, -h * .6); c.bezierCurveTo(W * .5, -h * .56, W * .76, -h * .42, W * 1.02, -h * .02); c.lineTo(W * 1.1, -h); c.closePath(); c.fill();
            c.fillStyle = '#9BCFE7'; c.beginPath(); c.moveTo(W * .3, -h * .6); c.bezierCurveTo(W * .52, -h * .56, W * .8, -h * .38, W * 1.04, 10); c.lineTo(W * .1, 10); c.bezierCurveTo(W * .34, -h * .2, W * .36, -h * .42, W * .3, -h * .6); c.closePath(); c.fill();
            c.strokeStyle = '#D3ECF7'; c.lineWidth = 3.4; for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(W * (.46 + i * .05), -h * (.45 - i * .13)); c.quadraticCurveTo(W * (.62 + i * .04), -h * (.4 - i * .13), W * (.76 + i * .06), -h * (.2 - i * .08)); c.stroke(); }
            // The lit face: one broad sweep up to the curl, with softer sweeps lying on it.
            const lit = c.createLinearGradient(0, -h, 0, 6); lit.addColorStop(0, '#FFFFFF'); lit.addColorStop(.55, '#F1FAFD'); lit.addColorStop(1, '#C4E4F2');
            c.fillStyle = lit; c.beginPath(); c.moveTo(-W - 10, 12); over(-1, .12, 5, 18); c.bezierCurveTo(W * .5, -h * 1.0, W * .52, -h * .74, W * .3, -h * .66); c.bezierCurveTo(W * .36, -h * .8, W * .12, -h * .82, W * .06, -h * .62); c.bezierCurveTo(W * .02, -h * .36, W * .16, -h * .16, W * .3, 12); c.closePath(); c.fill();
            c.lineCap = 'round'; for (const [x0, y0, cx, cy, x1, y1, thick] of [[-.66, -.2, -.48, -.42, -.28, -.52, 4], [-.5, -.14, -.36, -.27, -.2, -.33, 4], [-.2, -.6, -.1, -.68, .01, -.7, 3.4]]) { c.strokeStyle = '#A9D6EA'; c.lineWidth = thick; c.beginPath(); c.moveTo(W * x0, h * y0); c.quadraticCurveTo(W * cx, h * cy, W * x1, h * y1); c.stroke(); }
            c.restore();
            // The curl's own edge catches the light and drips a little.
            c.strokeStyle = '#FFFFFF'; c.lineWidth = Math.max(6, h * .055); c.beginPath(); c.moveTo(W * .1, D(.1) + 1); c.bezierCurveTo(W * .47, -h * .97, W * .5, -h * .76, W * .33, -h * .69); c.stroke();
            // Powder where it meets the trail, and two twigs the wind left standing.
            TrailArt.powder(c, -W - 10, 9, W + 10, 9, 11, 0, look + 4, '#CFE6F0', 40);
            for (const [v, tall, lean] of [[-.52, 34, -.2], [-.44, 24, .3]]) { TrailArt.pole(c, W * v, D(v) + 12, W * v + lean * tall, D(v) - tall * .55, 4, TrailArt.WOOD.bark); TrailArt.pole(c, W * v + lean * tall * .5, D(v) - tall * .1, W * v + lean * tall * .5 + 9, D(v) - tall * .42, 2.8, TrailArt.WOOD.bark); }
            TrailArt.tuft(c, W * -.86, 9, 20, ['#B59A62', '#D3BD84', '#8D7A50'], 5, look + 3); TrailArt.tuft(c, W * .5, 10, 17, ['#B59A62', '#D3BD84', '#8D7A50'], 5, look + 6);
        });
        if (o.ago < .6) TrailArt.flakes(ctx, 0, -h + 14, w * .5, o.ago, o.quiet);
    },
    // A big striped beach ball that has got away from someone. The stripes turn, the shine stays.
    beachball(ctx, x, ground, w, h, o) {
        const r = w / 2, R = 90, zoom = r / R, lift = o.floor === undefined ? 0 : Math.max(0, o.floor - ground);
        if (!o.knocked) TrailArt.shadow(ctx, x, ground + lift, w, 1 - Math.min(.5, lift / 90));
        ctx.translate(x, ground - h / 2 + 1 + TrailArt.rattle(o) * 2); ctx.scale(zoom, zoom); ctx.save(); ctx.rotate(o.rotation + (o.seed % 7) * .4);
        TrailArt.stamp(ctx, 'beachball', -R - 3, -R - 3, R * 2 + 6, R * 2 + 6, c => {
            Art.ellipse(c, 0, 0, R, R, '#FFF3DC'); c.save(); c.beginPath(); c.arc(0, 0, R, 0, 7); c.clip();
            // Six gores that meet at the valve, a little to one side, so that the ball is seen to roll.
            const hub = [R * .24, -R * .2], colors = ['#E8503F', '#FFF3DC', '#2FA7B5', '#FFF3DC', '#FFC63A', '#FFF3DC'], dark = ['#A92E3A', '#D9BE8E', '#1F7F8E', '#D9BE8E', '#C98A2E', '#D9BE8E'];
            for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + .2, b = a + Math.PI / 3, rim = t => [Math.cos(t) * R * 1.25, Math.sin(t) * R * 1.25], [ax, ay] = rim(a), [bx, by] = rim(b), bend = (px, py, t) => [(px + hub[0]) / 2 - Math.sin(t) * R * .2, (py + hub[1]) / 2 + Math.cos(t) * R * .2]; c.fillStyle = colors[i]; c.strokeStyle = dark[i]; c.lineWidth = 2.4; c.beginPath(); c.moveTo(...hub); c.quadraticCurveTo(...bend(ax, ay, a), ax, ay); c.arc(0, 0, R * 1.25, a, b); c.quadraticCurveTo(...bend(bx, by, b), ...hub); c.fill(); if (i % 2 === 0) c.stroke(); }
            c.restore(); Art.ellipse(c, ...hub, 15, 15, '#D9BE8E'); Art.ellipse(c, hub[0] - 1, hub[1] - 1.4, 13, 13, '#FFFBEF'); Art.ellipse(c, ...hub, 4, 4, '#C98A2E');
        }, zoom);
        ctx.restore();
        TrailArt.stamp(ctx, 'beachball-shine', -R - 3, -R - 3, R * 2 + 6, R * 2 + 6, c => {
            c.beginPath(); c.arc(0, 0, R, 0, 7); c.clip(); const shade = c.createRadialGradient(-R * .3, -R * .36, R * .5, -R * .1, -R * .1, R * 1.16); shade.addColorStop(0, 'rgba(60,30,60,0)'); shade.addColorStop(.62, 'rgba(60,30,60,.05)'); shade.addColorStop(1, 'rgba(60,30,60,.42)'); c.fillStyle = shade; c.fillRect(-R, -R, R * 2, R * 2);
            c.strokeStyle = '#FFFFFF'; c.lineWidth = 11; c.beginPath(); c.arc(0, 0, R * .74, 3.5, 4.3); c.stroke(); c.beginPath(); c.arc(0, 0, R * .74, 4.52, 4.6); c.stroke();
        }, zoom);
    },
    // The light stays put while the crust, with twigs and needles caught in it, turns.
    snowball(ctx, x, ground, w, h, o) {
        const r = w / 2, R = 86, zoom = r / R;
        if (!o.knocked) TrailArt.shadow(ctx, x, ground, w);
        ctx.translate(x, ground - h / 2 + 1); ctx.scale(zoom, zoom);
        TrailArt.frost(ctx, 'ball', -R - 4, -R - 4, R * 2 + 8, R * 2 + 8, c => {
            const form = c.createRadialGradient(-R * .36, -R * .42, R * .08, -R * .06, -R * .08, R * 1.08); form.addColorStop(0, '#FFFFFF'); form.addColorStop(.42, '#EAF6FB'); form.addColorStop(.76, '#A6D3E8'); form.addColorStop(1, '#4F9AC4');
            c.fillStyle = form; c.beginPath(); // round, but patted together by hand
            for (let i = 0; i <= 60; i++) { const a = i * Math.PI / 30, d = R * (.965 + .012 * Math.sin(a * 5 + 1) + .014 * Math.sin(a * 8) + .009 * Math.sin(a * 13 + 2)); c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.fill();
            c.strokeStyle = '#C7E7F4'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, R * .93, .35, 1.25); c.stroke();
        }, zoom);
        ctx.rotate(o.rotation);
        TrailArt.frost(ctx, 'crust', -R, -R, R * 2, R * 2, c => {
            c.beginPath(); c.arc(0, 0, R * .93, 0, 7); c.clip();
            // The track it has rolled up, like a ribbon wound round a ball of wool.
            for (const [color, wide, off] of [['#8FC5E0', 5, 0], ['#FFFFFF', 3, -4]]) { c.strokeStyle = color; c.lineWidth = wide; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(off + 4, off, R * (.24 + i * .2), R * (.15 + i * .19), .5 + i * .35, i * 1.7, i * 1.7 + 3.4 - i * .3); c.stroke(); } }
            for (let i = 0; i < 9; i++) { const a = i * 2.4, d = R * (.3 + .55 * TrailArt.pick(5, i)), px = Math.cos(a) * d, y = Math.sin(a) * d, s = 5 + 6 * TrailArt.pick(6, i); Art.ellipse(c, px + 2, y + 2, s, s * .7, '#8FC5E0'); Art.ellipse(c, px, y, s, s * .7, '#FFFFFF'); }
            TrailArt.pole(c, R * .5, -R * .42, R * .72, -R * .06, 6, TrailArt.WOOD.bark); TrailArt.pole(c, R * .6, -R * .27, R * .8, -R * .34, 4, TrailArt.WOOD.bark);
            c.strokeStyle = '#2F7D6B'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-R * .56 + i * 6, R * .36 + i * 2); c.lineTo(-R * .56 + i * 6 + (i % 2 ? 7 : 3), R * .36 + i * 2 + (i % 2 ? -11 : 12)); c.stroke(); }
            c.beginPath(); c.moveTo(-R * .6, R * .35); c.lineTo(-R * .16, R * .5); c.stroke();
        }, zoom);
    },
    // A little stack of snowballs, there to be burst through.
    snowpile(ctx, x, ground, w, h, o) {
        if (!o.knocked) TrailArt.shadow(ctx, x, ground, w);
        ctx.translate(x, ground); ctx.scale(w / 66, h / 70);
        TrailArt.frost(ctx, 'pile', -40, -76, 80, 88, c => {
            const ball = (px, y, r) => { const g = c.createRadialGradient(px - r * .4, y - r * .45, 1, px, y, r * 1.1); g.addColorStop(0, '#FFFFFF'); g.addColorStop(.5, '#E2F2F9'); g.addColorStop(1, '#5FA7CE'); Art.ellipse(c, px, y, r, r, g); c.strokeStyle = '#B5DAEB'; c.lineWidth = 1.6; c.beginPath(); c.arc(px + 1, y + 2, r * .55, .2, 1.9); c.stroke(); };
            for (const [px, y, r] of [[-20, -9, 13.5], [20, -9, 13.5], [0, -10, 14], [-10.5, -31, 13], [11, -30.5, 13], [0, -53, 13.5]]) ball(px, y, r);
            TrailArt.powder(c, -34, 8, 34, 8, 6, 1, 3, '#CFE6F0');
        }, Math.min(w / 66, h / 70));
    }
});
Object.assign(TrailArt, {
    // One young fir. The outline stays full nearly to the tip, so it fills the space it takes.
    fir(c, x, foot, tall, wide, seed) {
        const tiers = Math.max(4, Math.round(tall / 34)), tip = foot - tall;
        TrailArt.pole(c, x, foot, x, foot - tall * .3, 10, TrailArt.WOOD.bark);
        for (let i = tiers - 1; i >= 0; i--) {
            const p = (i + 1) / tiers, y = tip + 10 + (tall - 24) * p, half = wide / 2 * (.44 + .56 * Math.pow(p, .8)), peak = y - (tall / tiers) * 1.75, n = 5, sag = 6;
            const skirt = (drop, scale) => { c.beginPath(); c.moveTo(x, Math.max(tip, peak)); c.quadraticCurveTo(x + half * .3 * scale, y - tall / tiers * .55, x + half * scale, y + drop); for (let k = n; k > 0; k--) { const a = x - half * scale + 2 * half * scale * k / n, b = x - half * scale + 2 * half * scale * (k - 1) / n; c.quadraticCurveTo((a + b) / 2 + 2, y + drop + sag + (TrailArt.pick(seed + i, k) - .2) * 9, b, y + drop - (k === 1 ? 0 : 5)); } c.quadraticCurveTo(x - half * .3 * scale, y - tall / tiers * .55, x, Math.max(tip, peak)); c.closePath(); };
            skirt(3, 1); c.fillStyle = '#1F5F5A'; c.fill(); skirt(-3, .96); c.fillStyle = i % 2 ? '#2F7F70' : '#37897A'; c.fill();
            c.save(); c.clip(); c.fillStyle = '#58A98F'; c.beginPath(); c.moveTo(x, peak); c.lineTo(x - half * 1.1, y + 6); c.lineTo(x - half * .45, y + 8); c.closePath(); c.fill(); c.restore();
            // Snow lies on the shoulder of each bough, thicker on the windward side.
            const lie = half * .84; c.fillStyle = '#A9D6EA'; for (const [drop, color] of [[4, '#A9D6EA'], [0, '#FFFFFF']]) { c.fillStyle = color; c.beginPath(); c.moveTo(x, Math.max(tip - 2, peak - 1)); c.quadraticCurveTo(x + lie * .3, y - tall / tiers * .62, x + lie * .74, y - 9 + drop); c.quadraticCurveTo(x + lie * .42, y - 4 + drop, x + lie * .26, y - 13 + drop); c.quadraticCurveTo(x, y - 1 + drop, x - lie * .2, y - 12 + drop); c.quadraticCurveTo(x - lie * .5, y + 3 + drop, x - lie * .98, y - 4 + drop); c.quadraticCurveTo(x - lie * .4, y - tall / tiers * .55, x, Math.max(tip - 2, peak - 1)); c.closePath(); c.fill(); }
        }
        Art.ellipse(c, x, tip + 4, 5, 6, '#FFFFFF');
    }
});

// --- One giant thing for each trail -----------------------------------------------------
// The big moment near the end: the dog flies right over it. Every giant fills the same dome,
// `h` high in the middle and down to nothing at `w / 2` on either side, and each is painted at
// one size (420 by 315) and stretched to the size the trail asks for. js/trail-art-wild.js has
// the other three.
Object.assign(TrailArt, {
    GIANT: { w: 420, h: 315 },
    // How high the dome stands at x, in those painted units (up is minus).
    dome(x, grow = 0) { return -(315 + grow) * (1 - (x / (210 + grow)) ** 2); },
    // The outline of the dome from left to right, `rough` units of wobble on it.
    hill(c, grow = 0, rough = 0, seed = 1, foot = 4) {
        c.beginPath(); c.moveTo(-210 - grow, foot);
        for (let i = 0; i <= 44; i++) { const x = (210 + grow) * Math.sin((i / 44 - .5) * Math.PI); c.lineTo(x, TrailArt.dome(x, grow) + (TrailArt.pick(seed, i) - .5) * rough); }
        c.lineTo(210 + grow, foot); c.closePath();
    },
    // `paint(c, even)` draws what holds still; `even(x, y, fn)` draws at a place without the
    // stretch, for faces and flowers. `live(ctx, even)` adds the few parts that move.
    giant(ctx, kind, x, ground, w, h, o, paint, live, dusk = 0) {
        const G = TrailArt.GIANT, sx = w / G.w, sy = h / G.h, u = Math.min(sx, sy), shake = TrailArt.rattle(o);
        const even = c => (px, y, fn, size = 1) => { c.save(); c.translate(px, y); c.scale(u / sx * size, u / sy * size); fn(c); c.restore(); };
        if (!o.knocked) { Art.ellipse(ctx, x + w * .06, ground + 5, w * .58, 11, 'rgba(35,31,34,0.12)'); Art.ellipse(ctx, x + 2, ground + 2, w * .49, 5, 'rgba(35,31,34,0.20)'); }
        // It shivers by leaning, never by growing: a new size would have to be painted afresh.
        ctx.translate(x, ground); ctx.transform(sx, 0, -shake * .02 * sy, sy, 0, 0); ctx.lineCap = ctx.lineJoin = 'round';
        TrailArt.stamp(ctx, `${kind}${w}x${h}`, -262, -410, 524, 436, c => paint(c, even(c)), 1, dusk);
        live?.(ctx, even(ctx), shake);
    },
    // A cloth flag on a pole, `size` 1 for the giants. The paw on it says whose trail this is.
    banner(c, tall, time, quiet, [dark, mid, lit], paw = '#FFF6E0') {
        const wave = quiet ? .4 : Math.sin(time * 4.2), curl = quiet ? -.3 : Math.sin(time * 4.2 - 1.5);
        c.lineCap = 'round'; c.strokeStyle = '#6B412E'; c.lineWidth = 6.4; c.beginPath(); c.moveTo(0, 12); c.lineTo(0, -tall); c.stroke(); c.strokeStyle = '#C9935E'; c.lineWidth = 3; c.beginPath(); c.moveTo(-.8, 11); c.lineTo(-.8, -tall); c.stroke();
        Art.ellipse(c, 0, -tall - 2, 4.4, 4.4, '#FFE07A');
        const y = 3 - tall, cloth = (drop, color) => { c.fillStyle = color; c.beginPath(); c.moveTo(2, y); c.bezierCurveTo(20, y - 7 + wave * 3, 34, y + 7 + curl * 3, 56, y + 2 + curl * 5); c.lineTo(47, y + 17 + curl * 5); c.lineTo(56, y + drop + curl * 5); c.bezierCurveTo(34, y + drop + 5 + curl * 3, 20, y + drop - 9 + wave * 3, 2, y + drop); c.closePath(); c.fill(); };
        cloth(34, dark); cloth(31, mid); c.fillStyle = lit; c.beginPath(); c.moveTo(2, y); c.bezierCurveTo(20, y - 7 + wave * 3, 34, y + 7 + curl * 3, 56, y + 2 + curl * 5); c.lineTo(54, y + 6 + curl * 5); c.bezierCurveTo(34, y + 12 + curl * 3, 20, y - 1 + wave * 3, 2, y + 7); c.closePath(); c.fill();
        TrailArt.paw(c, 22, y + 16 + wave * 1.4, 10.5, paw, .06);
    },
    // A sunflower head, big enough to smile back at.
    sunflower(c, r, turn = 0) {
        for (const [n, long, wide, color, off] of [[13, 1, .25, '#D9861F', 0], [13, .98, .22, '#F6A91E', .24], [13, .84, .17, '#FFD23B', .04]]) for (let i = 0; i < n; i++) { const a = turn + off + i * Math.PI * 2 / n; c.save(); c.rotate(a); c.fillStyle = color; c.beginPath(); c.moveTo(0, -r * wide); c.quadraticCurveTo(r * long * .8, -r * wide * 1.1, r * long, 0); c.quadraticCurveTo(r * long * .8, r * wide * 1.1, 0, r * wide); c.fill(); c.restore(); }
        Art.ellipse(c, 0, 0, r * .46, r * .46, '#5A3220'); Art.ellipse(c, -r * .03, -r * .04, r * .38, r * .38, '#7E4A2A'); Art.ellipse(c, -r * .05, -r * .06, r * .2, r * .2, '#A5683A');
        for (let i = 0; i < 12; i++) { const a = i * .5236; Art.ellipse(c, Math.cos(a) * r * .31, Math.sin(a) * r * .31, r * .035, r * .035, '#C98F4A'); }
    }
});
Object.assign(TrailArt.kinds, {
    // The whole harvest in one heap, layer on shaggy layer, with a fork left leaning on it.
    haymound(ctx, x, ground, w, h, o) {
        TrailArt.giant(ctx, 'haymound', x, ground, w, h, o, (c, even) => {
            const pick = (s, i) => TrailArt.pick(s, i), dome = TrailArt.dome;
            // Loose ends all round the edge.
            c.lineWidth = 3.4; for (let i = 0; i < 74; i++) { const p = (i + pick(1, i) * .8) / 74 * 2 - 1, px = 206 * Math.sin(p * 1.5), y = dome(px) + 5, a = Math.atan2(y + 90, px) + (pick(2, i) - .5) * 1.3, long = 9 + 12 * pick(3, i); c.strokeStyle = ['#B97B2F', '#E3AE4A', '#F9DC88'][i % 3]; c.beginPath(); c.moveTo(px, y); c.lineTo(px + Math.cos(a) * long, y + Math.sin(a) * long); c.stroke(); }
            // Layer over layer, the lowest first, each hanging ragged over the one below.
            const hems = [8, -52, -104, -158, -206, -254], half = y => 210 * Math.sqrt(Math.max(0, 1 + y / 315)), up = 315;
            hems.forEach((hem, k) => {
                const lean = k % 2 ? 8 : -7, bulge = k ? 7 : 1, reach = half(hem - 8) + bulge, low = px => hem + (px / reach) * lean + 12 * (1 - (px / reach) ** 2) + Math.sin(px * .045 + k * 2.1) * 6 + Math.sin(px * .021 + k) * 5;
                const layer = (drop, seed, spread) => {
                    c.beginPath(); c.moveTo(-reach, hem - 10);
                    for (const side of [-1, 1]) for (let i = side < 0 ? 0 : 16; side < 0 ? i <= 16 : i >= 0; i -= side) { const y = hem - 10 - (up + hem - 10) * i / 16; c.lineTo(side * (half(y) + bulge * (1 - i / 16) + (i % 2 ? 1.6 : -1.6)), y); }
                    // The hem: wisps of every width and length, fanning outward.
                    for (let px = reach, i = 0; px > -reach; i++) { const wide = 5 + 10 * pick(seed, i), mid = px - wide / 2, long = (3 + 20 * pick(seed + 1, i) ** 1.6) * spread; c.lineTo(mid + px / reach * long * .9 + (pick(seed + 2, i) - .5) * 9, low(mid) + drop + long); px -= wide; c.lineTo(px, low(px) + drop - 5 - 4 * pick(seed + 3, i)); }
                    c.closePath();
                };
                if (k) { layer(11, k * 7 + 3, 1.15); c.fillStyle = '#B87A2B'; c.fill(); layer(4, k * 7 + 5, 1.1); c.fillStyle = '#D4983A'; c.fill(); }
                layer(0, k * 7, 1); const tone = c.createLinearGradient(-reach, 0, reach, 0); tone.addColorStop(0, '#FFE391'); tone.addColorStop(.36, '#F9CD5C'); tone.addColorStop(.7, '#E7A93E'); tone.addColorStop(1, '#BC7827'); c.fillStyle = tone; c.fill();
                c.save(); c.clip();
                // Straw lies outward and down, lit on the left and darker round the right.
                const rows = Math.round(reach / 2.6);
                for (let i = 0; i < rows; i++) {
                    const px = (pick(k + 20, i) * 2 - 1) * reach, y = low(px) + 4 - 62 * pick(k + 30, i), turn = px / reach * 1.05 + (pick(k + 40, i) - .5) * .6, long = 11 + 17 * pick(k + 50, i), side = px / reach;
                    c.strokeStyle = i % 4 === 0 ? (side > .5 ? '#F4CE6E' : '#FFF3BC') : i % 4 === 1 ? '#CC8B31' : side > .3 ? '#D79A35' : '#FFDF86'; c.lineWidth = 1.7 + 1.3 * pick(k + 60, i); c.beginPath(); c.moveTo(px, y); c.quadraticCurveTo(px + Math.sin(turn) * long * .4 + 2, y + Math.cos(turn) * long * .5, px + Math.sin(turn) * long, y + Math.cos(turn) * long); c.stroke();
                }
                c.restore();
            });
            for (const [color, sink, n] of [['#E7A93E', 0, 11], ['#FFE391', 3, 8]]) { c.fillStyle = color; for (let i = 0; i < n; i++) { const t = i / (n - 1) * 2 - 1, px = t * 32; c.beginPath(); c.moveTo(px - 6, -296 + sink); c.lineTo(px + t * 13 + (pick(8, i) - .5) * 8, -314 + sink + 10 * Math.abs(t) - 12 * pick(6, i)); c.lineTo(px + 6, -296 + sink); c.fill(); } }
            // A string of paper pennants, because the harvest is in.
            const at = t => [-150 + 312 * t, -164 + 60 * Math.sin(t * Math.PI) - 14 * t + 14 * Math.sin(t * Math.PI * 2)];
            c.strokeStyle = '#9A5A2A'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 30; i++) c.lineTo(...at(i / 30)); c.stroke();
            for (let i = 0; i < 10; i++) { const [px, y] = at((i + .5) / 10), [qx, qy] = at((i + .5) / 10 + .02), a = Math.atan2(qy - y, qx - px); c.save(); c.translate(px, y); c.rotate(a * .7); const [dark, lit] = [['#C23F35', '#F0604D'], ['#2F6FA8', '#4FA3DC'], ['#E8DCC0', '#FFF8E6'], ['#3E8A5F', '#62B87E']][i % 4]; c.fillStyle = dark; c.beginPath(); c.moveTo(-10, 0); c.lineTo(11, 0); c.lineTo(1, 23); c.fill(); c.fillStyle = lit; c.beginPath(); c.moveTo(-10, 0); c.lineTo(8, 0); c.lineTo(-1, 19); c.fill(); c.restore(); }
            // The hay fork, dug in and forgotten.
            even(-112, -30, () => {
                c.rotate(-.42); TrailArt.pole(c, 0, -58, 0, -236, 10, ['#6B412E', '#B57A4C', '#EBC08C']);
                c.strokeStyle = '#3F4C58'; c.lineWidth = 7.5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -58); c.quadraticCurveTo(s * 25, -58, s * 23, -8); c.stroke(); } c.beginPath(); c.moveTo(0, -66); c.lineTo(0, -4); c.stroke();
                c.strokeStyle = '#A9BCC8'; c.lineWidth = 3.4; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-1, -60); c.quadraticCurveTo(s * 25 - 1.4, -60, s * 23 - 1.4, -10); c.stroke(); } c.beginPath(); c.moveTo(-1.4, -66); c.lineTo(-1.4, -6); c.stroke();
                Art.ellipse(c, 0, -62, 8, 7, '#6B412E');
            });
            // Straw thrown over its teeth.
            for (let i = 0; i < 22; i++) { const px = -146 + 74 * pick(60, i), y = -22 - 16 * pick(61, i); c.strokeStyle = i % 2 ? '#FFE08A' : '#D99C38'; c.lineWidth = 3; c.beginPath(); c.moveTo(px, y); c.lineTo(px + 11 - 5 * pick(62, i), y + 14); c.stroke(); }
            // Two sunflowers grow at its foot.
            for (const [px, top, r, bend] of [[104, -128, 38, 14], [58, -78, 29, -10], [150, -62, 22, 8]]) {
                c.strokeStyle = '#4E7A34'; c.lineWidth = 8; c.beginPath(); c.moveTo(px - bend, 6); c.quadraticCurveTo(px - bend * 1.4, top * .5, px, top); c.stroke(); c.strokeStyle = '#8CB552'; c.lineWidth = 3; c.beginPath(); c.moveTo(px - bend - 1.6, 4); c.quadraticCurveTo(px - bend * 1.4 - 1.6, top * .5, px - 1.6, top); c.stroke();
                for (const [t, s] of [[.36, -1], [.52, 1]]) { const ly = top * t; c.fillStyle = '#4E7A34'; c.beginPath(); c.moveTo(px - bend, ly); c.quadraticCurveTo(px - bend + s * 18, ly - 24, px - bend + s * 36, ly - 5); c.quadraticCurveTo(px - bend + s * 18, ly + 9, px - bend, ly); c.fill(); c.fillStyle = '#82AE4C'; c.beginPath(); c.moveTo(px - bend, ly); c.quadraticCurveTo(px - bend + s * 17, ly - 21, px - bend + s * 33, ly - 6); c.quadraticCurveTo(px - bend + s * 16, ly - 4, px - bend, ly); c.fill(); }
                even(px, top, () => TrailArt.sunflower(c, r, bend * .02));
            }
            for (const [px, size] of [[-196, 30], [-172, 22], [190, 28], [26, 20]]) TrailArt.tuft(c, px, 8, size, TrailArt.GRASS, 6, px & 7);
            TrailArt.bluebonnet(c, -184, 8, 34, -.12); TrailArt.bluebonnet(c, -40, 9, 27, .1); TrailArt.bluebonnet(c, 202, 8, 30, .14);
        }, (ctx, even, shake) => even(4, -311, () => { ctx.rotate(.05 + shake * .1); TrailArt.banner(ctx, 64, o.time, o.quiet, ['#A92E3A', '#E8503F', '#FF8A66']); }));
    },
    // Somebody spent all morning on this one: a big snow dog, lying down and quite content.
    snowdog(ctx, x, ground, w, h, o) {
        TrailArt.giant(ctx, 'snowdog', x, ground, w, h, o, (c, even) => {
            const S = TrailArt.SNOW, deep = '#3F87B4';
            // A rounded lump of packed snow, lit from the upper left.
            const lump = (px, y, rx, ry, turn = 0, dark = '#5FA7CE') => {
                c.save(); c.translate(px, y); c.rotate(turn); c.scale(1, ry / rx); const g = c.createRadialGradient(-rx * .4, -rx * .48, rx * .1, -rx * .06, -rx * .06, rx * 1.04); g.addColorStop(0, '#FFFFFF'); g.addColorStop(.5, '#F0F9FD'); g.addColorStop(.8, '#B5DAEC'); g.addColorStop(1, dark);
                c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, 7); c.fill(); c.restore();
            };
            // The back, as broad and high as the whole heap, with a hip rounding out on each side.
            const back = c.createRadialGradient(-80, -250, 20, 0, -90, 260); back.addColorStop(0, '#FFFFFF'); back.addColorStop(.35, '#E4F3FA'); back.addColorStop(.7, '#A2D0E7'); back.addColorStop(1, '#5AA3CB');
            TrailArt.hill(c, 1, 0); c.fillStyle = back; c.fill();
            lump(-141, -66, 64, 72, -.16); lump(143, -66, 64, 72, .16, '#4F9AC4');
            for (const s of [-1, 1]) { c.strokeStyle = s < 0 ? '#9CCDE5' : '#6FB0D3'; c.lineWidth = 5; c.beginPath(); c.moveTo(s * 98, -108); c.quadraticCurveTo(s * 142, -152, s * 184, -92); c.stroke(); }
            for (const s of [-1, 1]) { lump(s * 163, -15, 45, 22, 0, s < 0 ? '#5FA7CE' : '#4F9AC4'); c.strokeStyle = '#6FB0D3'; c.lineWidth = 4.4; for (const dx of [-12, 10]) { c.beginPath(); c.moveTo(s * 166 + dx, -12); c.lineTo(s * 167 + dx * 1.1, 3); c.stroke(); } }
            // Fresh powder along the spine.
            TrailArt.powder(c, -50, -293, 50, -293, 22, 9, 4, '#BFE2F1', 30);
            // The scarf shows on both sides of the head and under the chin, knitted in stripes.
            c.lineCap = 'butt'; const wrap = (color, wide, dy) => { c.strokeStyle = color; c.lineWidth = wide; c.beginPath(); c.moveTo(-112, -140 + dy); c.bezierCurveTo(-96, -62 + dy, 96, -62 + dy, 112, -140 + dy); c.stroke(); };
            lump(0, -52, 88, 50);
            wrap('#A92E3A', 38, 3); wrap('#E8503F', 32, 0); c.save(); c.setLineDash([10, 25]); c.lineDashOffset = 8; wrap('#FFF3DC', 32, 0); c.restore(); wrap('#FF8A66', 5, -13); c.lineCap = 'round';
            // Two big front paws, stretched out toward the player.
            for (const s of [-1, 1]) {
                lump(s * 63, -32, 53, 37, 0, s < 0 ? '#5FA7CE' : '#4F9AC4');
                c.strokeStyle = '#6FB0D3'; c.lineWidth = 5.4; for (const dx of [-17, 15]) { c.beginPath(); c.moveTo(s * 64 + dx, -20); c.quadraticCurveTo(s * 64 + dx * 1.18, -8, s * 64 + dx * 1.08, 4); c.stroke(); }
            }
            c.save(); c.translate(3, -70); c.rotate(.05); for (const [color, g] of [['#A92E3A', 0], ['#E8503F', 3]]) { c.fillStyle = color; c.beginPath(); c.roundRect(-17 + g, -8, 34 - g * 2, 62 - g, 6); c.fill(); } c.fillStyle = '#FFF3DC'; for (const y of [8, 32]) c.fillRect(-14, y, 28, 10); c.fillStyle = '#FF8A66'; c.fillRect(-14, -4, 5, 56); c.strokeStyle = '#C63F3C'; c.lineWidth = 4; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-12 + i * 6, 54); c.lineTo(-13 + i * 6.6, 67); c.stroke(); } c.restore();
            // The head, broad and low, with an ear hanging down either side.
            c.fillStyle = '#6FB0D3'; c.beginPath(); c.ellipse(2, -158, 96, 82, 0, 0, 7); c.fill();
            lump(0, -166, 94, 80);
            for (const s of [-1, 1]) {
                const ear = (g, color) => { c.fillStyle = color; c.beginPath(); c.moveTo(s * (50 + g), -238 + g * .6); c.bezierCurveTo(s * (92 - g), -256 + g, s * (132 - g), -214, s * (142 - g), -146); c.bezierCurveTo(s * (147 - g), -104 - g, s * (102 + g), -96 - g, s * (92 + g), -134); c.bezierCurveTo(s * (86 + g), -164, s * (78 + g), -200, s * (50 + g), -238 + g * .6); c.closePath(); c.fill(); };
                const tone = c.createLinearGradient(s * 60, -240, s * 128, -104); if (s < 0) { tone.addColorStop(0, '#FFFFFF'); tone.addColorStop(.55, '#D8EEF7'); tone.addColorStop(1, '#8CC6E2'); } else { tone.addColorStop(0, '#E2F2F9'); tone.addColorStop(.6, '#A2D0E7'); tone.addColorStop(1, '#5AA3CB'); }
                ear(0, s < 0 ? '#5FA7CE' : deep); ear(4.5, tone);
            }
            // The face: coal for the eyes and nose, and a contented little mouth.
            even(0, -146, () => {
                for (const s of [-1, 1]) { const g = c.createRadialGradient(s * 24 - 10, 10, 3, s * 24, 20, 42); g.addColorStop(0, '#FFFFFF'); g.addColorStop(.62, '#F4FBFE'); g.addColorStop(1, '#9CCDE5'); Art.ellipse(c, s * 25, 21, 37, 28, g); }
                Art.ellipse(c, 0, 14, 26, 24, '#FDFEFF');
                const coal = (px, y, r, turn) => { c.save(); c.translate(px, y); c.rotate(turn); c.fillStyle = '#26303C'; c.beginPath(); c.moveTo(-r, r * .3); c.lineTo(-r * .5, -r * .85); c.lineTo(r * .55, -r * .8); c.lineTo(r, r * .1); c.lineTo(r * .4, r * .85); c.lineTo(-r * .5, r * .8); c.closePath(); c.fill(); c.fillStyle = '#5E7186'; c.beginPath(); c.moveTo(-r * .62, -r * .1); c.lineTo(-r * .32, -r * .62); c.lineTo(r * .3, -r * .56); c.lineTo(-r * .1, -r * .2); c.closePath(); c.fill(); c.restore(); };
                // Eyes shut in two happy arches of small lumps, packed close.
                for (const s of [-1, 1]) { c.strokeStyle = '#26303C'; c.lineWidth = 9; c.beginPath(); c.ellipse(s * 48, -20, 18, 15, 0, Math.PI * 1.06, Math.PI * 1.94); c.stroke(); for (let i = 0; i < 5; i++) { const a = Math.PI * (1.06 + i * .22); coal(s * 48 + Math.cos(a) * 18, -20 + Math.sin(a) * 15, 6.4, i * .5 + s); } }
                c.fillStyle = '#26303C'; c.beginPath(); c.moveTo(-23, -9); c.quadraticCurveTo(-20, -19, 0, -19); c.quadraticCurveTo(20, -19, 23, -9); c.quadraticCurveTo(18, 9, 0, 12); c.quadraticCurveTo(-18, 9, -23, -9); c.fill(); c.fillStyle = '#6D8298'; c.beginPath(); c.ellipse(-6, -11, 10, 4, -.1, 0, 7); c.fill();
                c.strokeStyle = '#2F6E9C'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 13); c.lineTo(0, 25); c.moveTo(-37, 21); c.quadraticCurveTo(-24, 44, 0, 26); c.quadraticCurveTo(24, 44, 37, 21); c.stroke();
                for (const s of [-1, 1]) Art.ellipse(c, s * 66, 8, 13, 8, '#FFC4B8');
            });
            TrailArt.powder(c, -214, 9, 214, 9, 12, 0, 3, '#CFE6F0', 40);
        }, (ctx, even, shake) => {
            // A twig for a tail, straight up behind and wagging. Three slow flakes come down.
            even(20, -304, () => { ctx.rotate(.12 + (o.quiet ? 0 : Math.sin(o.time * 7) * .13) + shake * .2); const bark = TrailArt.WOOD.bark; TrailArt.pole(ctx, 0, 8, 6, -62, 11, bark); TrailArt.pole(ctx, 5, -36, 29, -58, 6.5, bark); TrailArt.pole(ctx, 5, -48, -13, -70, 6, bark); });
            TrailArt.frost(ctx, `cap${w}`, -20, -330, 80, 50, c => { c.translate(20, -304); TrailArt.powder(c, -22, 7, 26, 6, 13, 3, 2, '#BFE2F1', 18); });
            if (!o.quiet) for (let i = 0; i < 3; i++) { const p = (o.time * .22 + i / 3) % 1; Art.ellipse(ctx, -150 + i * 140 + Math.sin(o.time * 1.4 + i * 2) * 9, -250 + p * 190, 3.4 * Math.sin(p * Math.PI), 3.2 * Math.sin(p * Math.PI), '#FFFFFF'); }
        }, TrailArt.dusk());
    }
});

// --- Water in the trail, ground to climb, boughs to run under ----------------------------
// The trail is seen from a little above, so a creek crosses it toward the player: a cut in
// the far edge, banks down both sides, water between them all the way out of the picture.
Object.assign(TrailArt, {
    // How much of a gap to paint: a wide screen shows a strip under the trail, a tall phone up to
    // some 700 units of it, and the water has to run right off the bottom of either.
    depth(ctx) { const t = ctx.getTransform?.(), seen = t ? (ctx.canvas.height - t.f) / t.d : 390; return seen < 160 ? 170 : seen < 380 ? 390 : 870; },
    // The banks' outline, wandering as it comes nearer. `inset` narrows it to the water.
    creek(c, x0, x1, inset, top, seed) {
        const s = TrailArt.pick(seed, 1) * 14 - 7;
        c.beginPath(); c.moveTo(x0 + inset, top); c.bezierCurveTo(x0 + inset - 13, 22, x0 + inset - 26 + s, 40, x0 + inset - 13 + s, 72); c.bezierCurveTo(x0 + inset + 8 + s, 118, x0 + inset - 34, 190, x0 + inset - 60, 390); c.bezierCurveTo(x0 + inset - 78, 530, x0 + inset - 26, 640, x0 + inset - 52, 880);
        c.lineTo(x1 - inset + 66, 880); c.bezierCurveTo(x1 - inset + 40, 700, x1 - inset + 82, 540, x1 - inset + 60, 390); c.bezierCurveTo(x1 - inset + 20, 200, x1 - inset + 4 + s, 128, x1 - inset + 15 + s, 80); c.bezierCurveTo(x1 - inset + 28 + s, 46, x1 - inset + 6, 24, x1 - inset, top); c.closePath();
    },
    // The shade the near bank throws on the water: the same bank again, one step in.
    shade(c, x0, inset, top, seed, color) {
        const s = TrailArt.pick(seed, 1) * 14 - 7, x = x0 + inset; c.fillStyle = color; c.beginPath(); c.moveTo(x, top);
        c.bezierCurveTo(x - 13, 22, x - 26 + s, 40, x - 13 + s, 72); c.bezierCurveTo(x + 8 + s, 118, x - 34, 190, x - 60, 390); c.bezierCurveTo(x - 78, 530, x - 26, 640, x - 52, 880); c.lineTo(x - 260, 880); c.lineTo(x - 260, top); c.closePath(); c.fill();
    },
    // Light sliding down the water: a few flat glints, brightest halfway.
    glints(ctx, x0, x1, o, color, deep) {
        const w = x1 - x0, tall = deep > 390 ? 2 : 1, n = Math.max(4, Math.min(12, Math.round(w / 42))) * tall;
        for (let i = 0; i < n; i++) {
            const p = o.quiet ? (i + .5) / n : (TrailArt.pick(i, 1) + o.time * (.13 + .04 * (i % 3))) % 1, y = 20 + p * 150 + (i % tall) * 210, long = (9 + 17 * TrailArt.pick(i, 5)) * (.6 + p), shine = Math.min(1, Math.sin(p * Math.PI) * 1.5) * (o.quiet ? 1 : .6 + .4 * Math.sin(o.time * 2.1 + i * 2));
            if (shine > .15) Art.ellipse(ctx, x0 + w * (.13 + .74 * TrailArt.pick(i, 9)), y, long * shine, (.9 + 1.3 * p) * shine, color);
        }
    }
});
Object.assign(TrailArt.gaps, {
    // Texas: a creek the color of clay and sky, cut into the trail.
    wash(ctx, x0, x1, ground, o) {
        const w = Math.round(x1 - x0), l = -w / 2, r = w / 2; ctx.translate((x0 + x1) / 2, ground); const deep = TrailArt.depth(ctx);
        TrailArt.stamp(ctx, `wash${w}s${o.seed}d${deep}`, l - 90, -62, w + 180, deep + 62, c => {
            TrailArt.creek(c, l - 7, r + 7, 0, -4, o.seed); c.fillStyle = '#F0C68E'; c.fill(); // dry lip
            const wall = c.createLinearGradient(l, 0, r, 0); wall.addColorStop(0, '#6E3F2B'); wall.addColorStop(.5, '#8A5237'); wall.addColorStop(1, '#C07E50');
            TrailArt.creek(c, l, r, 0, -4, o.seed); c.fillStyle = wall; c.fill();
            c.save(); c.clip();
            c.strokeStyle = '#5B3222'; c.lineWidth = 3; c.beginPath(); c.moveTo(l - 10, 5); c.lineTo(r + 10, 5); c.stroke();
            const wet = c.createLinearGradient(0, 10, 0, 170); wet.addColorStop(0, '#94CDB6'); wet.addColorStop(.25, '#56A095'); wet.addColorStop(1, '#3B7672');
            TrailArt.creek(c, l, r, 17, 10, o.seed); c.lineWidth = 7; c.strokeStyle = '#E2B27C'; c.stroke(); c.fillStyle = wet; c.fill(); c.clip();
            // The near bank's shadow on the water, and the warm sky in it.
            TrailArt.shade(c, l, 36, 0, o.seed, '#3B7069');
            // Clay hangs in the water along the far bank.
            for (let i = 0; i < 3; i++) Art.ellipse(c, r - 34 - i * 9, 40 + i * 34, 26 - i * 3, 5 + i * 2, '#8F9A78');
            c.strokeStyle = '#F6D9A6'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { const px = l + w * (.3 + .16 * i), y = 16 + i % 2 * 5; c.beginPath(); c.moveTo(px, y); c.lineTo(px + 22, y); c.stroke(); }
            c.restore();
            for (const [p, y, s] of [[.36, 58, 13], [.7, 84, 17], [.24, 178, 21], [.6, 262, 25], [.3, 398, 29], [.72, 520, 32], [.34, 668, 35]]) { const px = l + w * p; Art.ellipse(c, px + 2, y + 4, s * 1.5, s * .5, '#A9DDD2'); Art.ellipse(c, px, y, s, s * .62, '#7E5340'); Art.ellipse(c, px - s * .15, y - s * .16, s * .78, s * .4, '#C4946C'); }
            // Reeds stand on the far side at both edges, where to leap and where to land.
            for (const [px, turn] of [[l - 10, -1], [r + 10, 1]]) {
                TrailArt.tuft(c, px, -1, 40, ['#6F7F43', '#8E9A50', '#5B7040'], 7, o.seed + turn);
                for (const [dx, tall] of [[-6, 46], [5, 56]]) { c.strokeStyle = '#6F7F43'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(px + dx, -1); c.quadraticCurveTo(px + dx, -tall * .6, px + dx + turn * 5, -tall); c.stroke(); c.strokeStyle = '#7B4A2E'; c.lineWidth = 6.5; c.beginPath(); c.moveTo(px + dx + turn * 4, -tall + 12); c.lineTo(px + dx + turn * 5, -tall + 1); c.stroke(); }
            }
            TrailArt.tuft(c, l - 26, 44, 24, TrailArt.GRASS, 5, o.seed); TrailArt.bluebonnet(c, l - 40, 60, 28, -.1); TrailArt.tuft(c, r + 36, 66, 26, TrailArt.GRASS, 6, o.seed + 3);
        });
        TrailArt.glints(ctx, l + 20, r - 20, o, '#D9F3E6', deep);
    },
    // Alpine: blue melt water between shelves of ice and snow.
    melt(ctx, x0, x1, ground, o) {
        const w = Math.round(x1 - x0), l = -w / 2, r = w / 2; ctx.translate((x0 + x1) / 2, ground); const deep = TrailArt.depth(ctx);
        TrailArt.frost(ctx, `melt${w}s${o.seed}d${deep}`, l - 90, -40, w + 180, deep + 40, c => {
            TrailArt.creek(c, l - 9, r + 9, 0, -5, o.seed); c.fillStyle = '#FFFFFF'; c.fill();
            const wall = c.createLinearGradient(l, 0, r, 0); wall.addColorStop(0, '#3F87B4'); wall.addColorStop(.5, '#5AA3CB'); wall.addColorStop(.9, '#A9D6EA'); wall.addColorStop(1, '#D3EDF7');
            TrailArt.creek(c, l, r, 0, -4, o.seed); c.fillStyle = wall; c.fill();
            c.save(); c.clip();
            const wet = c.createLinearGradient(0, 10, 0, 170); wet.addColorStop(0, '#6CC7E8'); wet.addColorStop(.22, '#2F93C9'); wet.addColorStop(1, '#1C5F9A');
            TrailArt.creek(c, l, r, 17, 10, o.seed); c.lineWidth = 7; c.strokeStyle = '#EAF7FC'; c.stroke(); c.fillStyle = wet; c.fill(); c.clip();
            TrailArt.shade(c, l, 36, 0, o.seed, '#2374AC');
            c.restore();
            // Snow lips over both edges, and icicles from the far one.
            c.fillStyle = '#BFE3F2'; for (let i = 0; i * 13 < w - 24; i++) { const px = l + 14 + i * 13, d = 5 + 9 * TrailArt.pick(o.seed, i); c.beginPath(); c.moveTo(px - 4, -2); c.lineTo(px, d); c.lineTo(px + 4, -2); c.fill(); }
            c.strokeStyle = '#FFFFFF'; c.lineWidth = 7; c.beginPath(); c.moveTo(l + 4, -2); c.lineTo(r - 4, -2); c.stroke();
            for (const [side, px] of [[-1, l], [1, r]]) { TrailArt.powder(c, px - 26 + side * 12, 4, px + 26 + side * 12, 4, 15, 5, o.seed + side, '#B9DFEF', 26); }
            for (const [p, y, s] of [[.3, 52, 22], [.62, 34, 15], [.72, 84, 27], [.26, 166, 32], [.66, 244, 38], [.28, 370, 42], [.7, 500, 46], [.32, 650, 50]]) { const px = l + w * p; c.fillStyle = '#8CCBE6'; c.beginPath(); c.moveTo(px - s, y + 5); c.lineTo(px - s * .4, y - s * .3 + 5); c.lineTo(px + s * .8, y - s * .22 + 5); c.lineTo(px + s, y + s * .2 + 5); c.lineTo(px, y + s * .42 + 5); c.closePath(); c.fill(); c.fillStyle = '#F4FBFE'; c.beginPath(); c.moveTo(px - s, y); c.lineTo(px - s * .4, y - s * .3); c.lineTo(px + s * .8, y - s * .22); c.lineTo(px + s, y + s * .2); c.lineTo(px, y + s * .42); c.closePath(); c.fill(); }
        });
        TrailArt.glints(ctx, l + 20, r - 20, o, '#E3F6FD', deep);
    }
});
Object.assign(TrailArt.steps, {
    // Sandstone laid down in bands. `top` is where paws land; the face is a wall.
    mesa(ctx, x0, x1, top, base, o) {
        const w = Math.round(x1 - x0), h = Math.round(base - top), last = o.index === o.count - 1;
        ctx.translate(x0, top);
        TrailArt.stamp(ctx, `mesa${w}x${h}n${o.index}${last}`, -34, -22, w + 66, h + 40, c => {
            Art.ellipse(c, w * .5 + 6, h + 5, w * .52, 7, 'rgba(35,31,34,0.12)');
            const edge = i => TrailArt.pick(o.index + 2, i) * 7 - 3, foot = h + 6, right = last ? w : w + 14;
            const outline = () => { c.beginPath(); c.moveTo(-1, 0); c.lineTo(-7, foot); c.lineTo(right + (last ? 9 : 0), foot); if (last) for (let y = foot - 18, i = 5; y > 26; y -= 34, i++) { c.lineTo(right + edge(i) + 3, y); c.quadraticCurveTo(right + edge(i) - 1, y - 10, right + edge(i) + 1, y - 20); } c.lineTo(right, 0); c.closePath(); };
            const rock = c.createLinearGradient(0, 0, 0, h); rock.addColorStop(0, '#E7AC72'); rock.addColorStop(.55, '#D18C59'); rock.addColorStop(1, '#AD6A47');
            outline(); c.fillStyle = rock; c.fill(); c.save(); c.clip();
            // Bands are measured up from the trail, so they run straight on from step to step.
            for (const [up, deep, color] of [[18, 13, '#C37C50'], [52, 9, '#F0BF88'], [66, 17, '#BD7449'], [104, 11, '#EDB982'], [128, 19, '#C67F51'], [170, 10, '#F3C68F'], [196, 15, '#CB8656'], [238, 12, '#F0BF88']]) {
                if (up > h - 16) break; c.fillStyle = color; c.beginPath(); c.moveTo(-20, h - up);
                for (let px = -20; px <= w + 30; px += 34) c.lineTo(px, h - up - deep + Math.sin(px * .021 + up) * 3); for (let px = w + 30; px >= -20; px -= 34) c.lineTo(px, h - up + Math.sin(px * .017 + up * 2) * 3); c.fill();
            }
            c.strokeStyle = '#B06B45'; c.lineWidth = 2.4; for (let px = 118, i = 0; px < w - 60; px += 190 + 120 * TrailArt.pick(o.index, i), i++) { const y = 24 + (h - 66) * TrailArt.pick(o.index + 3, i), long = 26 + 30 * TrailArt.pick(o.index, i + 5); c.beginPath(); c.moveTo(px, y); c.quadraticCurveTo(px + long * .5, y + 3, px + long, y + 1); c.moveTo(px + 9, y + 9); c.lineTo(px + long * .7, y + 9); c.stroke(); }
            // The face the dog would run into: stacked blocks in full light, a hard shadow behind.
            c.fillStyle = '#8E5237'; c.fillRect(-20, 8, 47, foot);
            c.restore();
            for (let y = 9, i = 0; y < foot - 4; i++) {
                const tall = Math.min(foot - y, 24 + 16 * TrailArt.pick(o.index + 6, i)), deep = foot - y - tall < 12 ? foot - y : tall, out = -7 - 4 * TrailArt.pick(o.index + 8, i), wide = 33 + 9 * TrailArt.pick(o.index + 9, i);
                Art.rounded(c, out, y, wide, deep - 2, 5, ['#F0BC82', '#FBD49B', '#E9B177'][i % 3]); Art.rounded(c, out + 2, y + 1, wide - 7, Math.min(6, deep * .3), 3, '#FFE9BF'); y += deep;
            }
            outline(); c.save(); c.clip();
            if (last) { const shade = c.createLinearGradient(w - 46, 0, w + 6, 0); shade.addColorStop(0, '#8E523700'); shade.addColorStop(1, '#8E5237AA'); c.fillStyle = shade; c.fillRect(w - 46, 0, 70, foot); }
            // Under the lip.
            c.fillStyle = '#A8653F'; c.fillRect(-14, 9, w + 40, 5);
            c.restore();
            // A cap of pale stone and sand: the ground continues here.
            c.fillStyle = '#F8D9A2'; c.beginPath(); c.moveTo(-9, 0); c.lineTo(right + (last ? 8 : 0), 0); if (last) c.quadraticCurveTo(right + 12, 6, right + 5, 11); else c.lineTo(right, 11); for (let px = right - 10; px > 0; px -= 30) c.lineTo(px, 9 + Math.sin(px * .09) * 1.8); c.lineTo(-7, 11); c.quadraticCurveTo(-13, 5, -9, 0); c.closePath(); c.fill();
            c.fillStyle = '#FFF0CB'; c.fillRect(-6, 0, right + (last ? 9 : 4), 3);
            // Someone has drawn on the rock: a paw, a sun, a bone.
            const mark = '#8A4B30', my = Math.min(h - 26, 62), mx = Math.min(w * .5, 210);
            if (o.index % 3 === 0) TrailArt.paw(c, mx, my - 6, 17, mark, -.12);
            else if (o.index % 3 === 1) { c.strokeStyle = mark; c.lineWidth = 3.4; c.beginPath(); c.arc(mx, my - 6, 9, 0, 7); c.stroke(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(mx + Math.cos(a) * 14, my - 6 + Math.sin(a) * 14); c.lineTo(mx + Math.cos(a) * 20, my - 6 + Math.sin(a) * 20); c.stroke(); } }
            else Art.bone(c, mx, my - 6, 16, mark);
            TrailArt.tuft(c, -14, foot, 24, TrailArt.GRASS, 6, o.index); TrailArt.tuft(c, w * .72, foot + 2, 18, TrailArt.GRASS, 5, o.index + 4); if (!o.index) TrailArt.bluebonnet(c, -25, foot + 3, 25, -.12);
        });
    },
    // Wind-packed snow, cut into terraces.
    snowblock(ctx, x0, x1, top, base, o) {
        const w = Math.round(x1 - x0), h = Math.round(base - top), last = o.index === o.count - 1, S = TrailArt.SNOW;
        ctx.translate(x0, top);
        TrailArt.frost(ctx, `block${w}x${h}n${o.index}${last}`, -34, -14, w + 66, h + 32, c => {
            Art.ellipse(c, w * .5 + 6, h + 5, w * .52, 7, 'rgba(35,31,34,0.10)');
            const right = last ? w : w + 14, foot = h + 6, body = c.createLinearGradient(0, 0, 0, h); body.addColorStop(0, '#A5D3E9'); body.addColorStop(.6, S.body); body.addColorStop(1, S.blue);
            const outline = () => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-2, h * .3, -4, h * .7, -12, foot); c.lineTo(right + (last ? 12 : 0), foot); if (last) c.bezierCurveTo(right + 4, h * .7, right + 2, h * .3, right, 0); else c.lineTo(right, 0); c.closePath(); };
            outline(); c.fillStyle = body; c.fill(); c.save(); c.clip();
            c.lineWidth = 3; for (let up = 30, i = 0; up < h - 14; up += 33, i++) { c.strokeStyle = i % 2 ? '#C7E6F3' : '#64ACD2'; c.beginPath(); c.moveTo(-20, h - up); for (let px = -20; px < w + 40; px += 60) c.quadraticCurveTo(px + 30, h - up - 6 + Math.sin(px * .03 + i) * 4, px + 60, h - up + Math.sin(px * .02 + i * 2) * 3); c.stroke(); }
            const face = c.createLinearGradient(-12, 0, 32, 0); face.addColorStop(0, '#FFFFFF'); face.addColorStop(1, '#D3ECF7');
            c.fillStyle = face; c.beginPath(); c.moveTo(-20, 0); c.lineTo(30, 0); c.quadraticCurveTo(24, h * .5, 32, foot + 4); c.lineTo(-20, foot + 4); c.closePath(); c.fill();
            c.strokeStyle = '#3F87B4'; c.lineWidth = 3; c.beginPath(); c.moveTo(30, 8); c.quadraticCurveTo(24, h * .5, 32, foot + 4); c.stroke();
            c.strokeStyle = '#9CCDE5'; c.lineWidth = 2.6; for (let y = 36; y < foot - 8; y += 32) { c.beginPath(); c.moveTo(-14, y); c.quadraticCurveTo(8, y + 4, 28, y + 1); c.stroke(); }
            if (last) { const shade = c.createLinearGradient(w - 46, 0, w + 8, 0); shade.addColorStop(0, '#3A7FAB00'); shade.addColorStop(1, '#3A7FAB99'); c.fillStyle = shade; c.fillRect(w - 46, 0, 70, foot); }
            c.restore();
            // The white top is flat, exactly where paws land, and hangs over a little.
            for (const [color, sink] of [['#7DBBDB', 5], ['#FFFFFF', 0]]) { c.fillStyle = color; c.beginPath(); c.moveTo(-7, sink ? 5 : 0); c.lineTo(right + (last ? 8 : 0), sink ? 5 : 0); if (last) c.quadraticCurveTo(right + 14, 9, right + 4, 15 + sink); else c.lineTo(right, 13 + sink); const n = Math.round(right / 44); for (let i = n; i > 0; i--) { const px = right * i / n, qx = right * (i - 1) / n; c.quadraticCurveTo((px + qx) / 2, 16 + sink + 10 * TrailArt.pick(o.index, i), qx, 12 + sink); } c.lineTo(-6, 14 + sink); c.quadraticCurveTo(-14, 7, -7, 0); c.closePath(); c.fill(); }
            if (h > 60) TrailArt.paw(c, Math.min(w * .5, 190), Math.min(h - 26, 62), 16, '#5BA2CA', .1);
            TrailArt.powder(c, -30, foot, 14, foot + 1, 10, 0, o.index, '#CFE6F0', 22);
        });
    }
});
TrailArt.steps.sandstone = TrailArt.steps.mesa; TrailArt.steps.icestone = TrailArt.steps.snowblock;

// Boughs hang over the trail with their lowest leaves `clear` units up. The tree stands behind
// the trail, off to the far side, so its trunk is never mistaken for something to leap.
Object.assign(TrailArt, {
    // Leaves or snow shaken loose, drifting down and out.
    shed(ctx, w, clear, age, quiet, count, draw) {
        if (age > 1.5) return; const fade = ctx.globalAlpha; ctx.globalAlpha = fade * Math.min(1, (1.5 - age) / .4);
        for (let i = 0; i < (quiet ? Math.ceil(count / 3) : count); i++) { const p = TrailArt.pick(i, 4), y = -clear + 6 + 30 * p + (50 + 60 * p) * age + 70 * age * age; if (y < 4) { ctx.save(); ctx.translate((TrailArt.pick(i, 8) - .5) * w * 1.1 + Math.sin(age * 5 + i) * 11, y); draw(i, age * (i % 2 ? 4 : -3) + i); ctx.restore(); } }
        ctx.globalAlpha = fade;
    }
});
Object.assign(TrailArt.overs, {
    mesquite(ctx, x, ground, w, clear, o) {
        const shake = o.ago < 1 ? Math.sin(o.ago * 26) * (1 - o.ago) ** 2 * (o.quiet ? .3 : 1) : 0, breeze = o.quiet ? 0 : Math.sin(o.time * 1.1 + o.seed) * .5, l = -w / 2, r = w / 2, bark = TrailArt.WOOD.bark;
        ctx.translate(x, ground);
        // Feathery sprigs and long pods, the way a mesquite grows.
        const sprig = (c, px, y, long, lean, dark) => { const tx = px + Math.sin(lean) * long, ty = y + Math.cos(lean) * long; c.strokeStyle = dark ? '#5E7A3C' : '#7E9A47'; c.lineWidth = 2; c.beginPath(); c.moveTo(px, y); c.lineTo(tx, ty); c.stroke(); for (let i = 1; i < 6; i++) { const p = i / 5.4, cx = px + (tx - px) * p, cy = y + (ty - y) * p; for (const s of [-1, 1]) { c.save(); c.translate(cx, cy); c.rotate(-lean + s * 1.05); Art.ellipse(c, 0, 5, 2.5, 6.4 * (1.15 - p * .4), dark ? '#6C8A43' : i % 2 ? '#A5BD5F' : '#8FAA50'); c.restore(); } } };
        if (o.layer === 'back') {
            TrailArt.stamp(ctx, `mesquite${w}c${clear}`, l - 70, -clear - 300, w + 200, clear + 320, c => {
                Art.ellipse(c, r + 60, 0, 62, 6, 'rgba(35,31,34,0.16)');
                const limb = (points, wide) => { for (const [color, scale, up] of [[bark[0], 1, 0], [bark[1], .68, -.15], [bark[2], .16, -.3]]) { c.strokeStyle = color; c.lineWidth = wide * scale; c.save(); c.translate(up * wide, up * wide); c.beginPath(); c.moveTo(points[0], points[1]); c.bezierCurveTo(...points.slice(2)); c.stroke(); c.restore(); } };
                limb([r + 58, -2, r + 30, -clear * .5, r + 84, -clear * .8, r + 34, -clear - 66], 30); limb([r + 52, -clear * .72, r + 84, -clear, r + 72, -clear - 60, r + 98, -clear - 130], 17);
                limb([r + 48, -clear * .84, r + 6, -clear - 58, l + w * .5, -clear - 18, l - 26, -clear - 40], 19); limb([r + 36, -clear - 50, r - 10, -clear - 130, l + w * .4, -clear - 110, l + 6, -clear - 168], 13);
                // Airy clumps: small leaves all round the edge, light ones where the sun falls.
                const dabs = (px, y, rad, color, from, turn, n, size) => { for (let i = 0; i < n; i++) { const a = from + turn * i / n, d = rad * (.82 + .24 * TrailArt.pick(rad + n, i)); c.save(); c.translate(px + Math.cos(a) * d, y + Math.sin(a) * d * .76); c.rotate(a + .7); Art.ellipse(c, 0, 0, size, size * .5, color); c.restore(); } };
                const lump = (px, y, rad) => { dabs(px, y, rad, '#5F7D3F', 0, 6.28, 22, 10); Art.ellipse(c, px, y, rad * .92, rad * .7, '#5F7D3F'); dabs(px - rad * .08, y - rad * .1, rad * .82, '#7F9C49', 2.4, 4.4, 18, 9); Art.ellipse(c, px - rad * .1, y - rad * .12, rad * .74, rad * .54, '#7F9C49'); dabs(px - rad * .2, y - rad * .2, rad * .5, '#A3BC5C', 2.6, 3.4, 11, 8); dabs(px - rad * .24, y - rad * .24, rad * .26, '#B9CE72', 0, 6.28, 7, 7); };
                for (const [p, y, rad] of [[1.42, 150, 52], [1.12, 212, 58], [.6, 236, 62], [.12, 212, 56], [1.2, 120, 48], [.86, 158, 62], [.36, 160, 60], [-.06, 134, 46], [.62, 92, 50], [.16, 78, 42], [1.02, 74, 42]]) lump(l + w * p, -clear - y, rad);
                for (let i = 0; i < 26; i++) { const px = l - 20 + (w + 90) * TrailArt.pick(9, i), y = -clear - 60 - 190 * TrailArt.pick(12, i); sprig(c, px, y, 25, (TrailArt.pick(14, i) - .5) * 2.4, i % 3 === 0); }
                // The lowest row hangs down to exactly the height the dog has to stay under.
                for (let i = 0, n = Math.round(w / 15); i <= n; i++) sprig(c, l + w * i / n, -clear - 40 - i % 3 * 6, 38 + i % 3 * 6, Math.sin(i * 1.9) * .32, i % 2);
                for (const p of [.2, .52, .8]) { const px = l + w * p; c.strokeStyle = '#C99A4E'; c.lineWidth = 5; c.beginPath(); c.moveTo(px, -clear - 36); c.quadraticCurveTo(px + 7, -clear - 20, px + 1, -clear - 3); c.stroke(); c.strokeStyle = '#F0CE86'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(px - 1, -clear - 35); c.quadraticCurveTo(px + 5, -clear - 20, px - 1, -clear - 6); c.stroke(); }
            });
            return;
        }
        for (let i = 0; i < 4; i++) sprig(ctx, l + w * (.08 + .28 * i), -clear - 34 + i % 2 * 5, 38, Math.sin(i * 2.4) * .3 + shake * .8 + breeze * .1, false);
        if (o.ago < 1.5) TrailArt.shed(ctx, w, clear, o.ago, o.quiet, 14, (i, turn) => { ctx.rotate(turn); Art.ellipse(ctx, 0, 0, 2.8, 7, i % 3 ? '#9DB65C' : '#7A9646'); });
    },
    snowbough(ctx, x, ground, w, clear, o) {
        const shake = o.ago < 1 ? Math.sin(o.ago * 24) * (1 - o.ago) ** 2 * (o.quiet ? .3 : 1) : 0, l = -w / 2, r = w / 2;
        ctx.translate(x, ground);
        const twig = (c, px, y, long, lean, tone) => { const tx = px + Math.sin(lean) * long, ty = y + Math.cos(lean) * long; c.strokeStyle = tone ? '#256B62' : '#37897A'; for (let i = 0; i < 7; i++) { const p = i / 7, cx = px + (tx - px) * p, cy = y + (ty - y) * p, n = 12 * (1 - p * .45); c.lineWidth = 3; c.beginPath(); c.moveTo(cx + Math.sin(lean - .75) * n, cy + Math.cos(lean - .75) * n); c.lineTo(cx, cy); c.lineTo(cx + Math.sin(lean + .75) * n, cy + Math.cos(lean + .75) * n); c.stroke(); } c.lineWidth = 3; c.beginPath(); c.moveTo(px, y); c.lineTo(tx, ty); c.stroke(); };
        if (o.layer === 'back') {
            TrailArt.frost(ctx, `snowbough${w}c${clear}`, l - 60, -clear - 290, w + 230, clear + 308, c => {
                Art.ellipse(c, r + 66, 0, 58, 6, 'rgba(35,31,34,0.14)');
                TrailArt.pole(c, r + 66, -2, r + 62, -clear - 236, 26, ['#4C4A4E', '#77665E', '#A08C80']);
                // Short boughs on the far side and a snowy crown finish the tree.
                for (const [y, reach] of [[250, 34], [206, 46], [146, 56], [84, 62]]) { for (let i = 0; i < 6; i++) twig(c, r + 62 + reach * i / 6, -clear - y + i * 4, 30, .5 + i * .1, i % 2); TrailArt.powder(c, r + 58, -clear - y - 2, r + 64 + reach, -clear - y + 16, 17, 9, y, '#A9D6EA', 22); } TrailArt.powder(c, r + 28, 5, r + 108, 5, 11, 0, 2, '#CFE6F0', 26);
                // Boughs from the top down, each heavier and lower than the one above it.
                for (const [y, reach, thick] of [[238, .6, 34], [172, .84, 40], [108, .96, 44], [40, 1.1, 46]]) {
                    const tip = r + 60 - (w + 66) * reach, root = r + 62, at = p => -clear - y - 16 + 34 * p * p * (y === 40 ? .3 : 1) - Math.sin(p * 3) * 10;
                    c.strokeStyle = '#5E4B42'; c.lineWidth = 9; c.beginPath(); c.moveTo(root, at(0)); c.quadraticCurveTo((root + tip) / 2, at(.5) - 4, tip, at(1)); c.stroke();
                    const n = Math.round((root - tip) / 15); for (let i = 0; i <= n; i++) { const p = i / n, px = root + (tip - root) * p; twig(c, px, at(p), y === 40 ? 40 + 14 * TrailArt.pick(3, i) - Math.max(0, at(p) + clear + 40) : thick, -.3 - .25 * TrailArt.pick(y, i), i % 2); }
                    twig(c, tip + 4, at(1) - 2, 26, -1.2, 0);
                    TrailArt.powder(c, tip - 2, at(1) + 2, root - 6, at(0) + 2, 21, 12, y, '#A9D6EA', 25);
                }
                for (const p of [.24, .7]) { const px = l + w * p; c.fillStyle = '#7A5240'; c.beginPath(); c.ellipse(px, -clear - 15, 7, 13, 0, 0, 7); c.fill(); c.strokeStyle = '#B98A66'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(px - 5, -clear - 22 + i * 5); c.quadraticCurveTo(px, -clear - 19 + i * 5, px + 5, -clear - 22 + i * 5); c.stroke(); } }
            });
            return;
        }
        for (let i = 0; i < 4; i++) twig(ctx, l + w * (.06 + .3 * i), -clear - 36 + i % 2 * 5, 33, Math.sin(i * 2.4) * .3 - .15 + shake * .7, i % 2);
        if (o.ago < 1.5) TrailArt.shed(ctx, w, clear, o.ago, o.quiet, 16, i => { const s = 3 + 5 * TrailArt.pick(i, 2); Art.ellipse(ctx, 1, 1.5, s, s * .8, '#A9D6EA'); Art.ellipse(ctx, 0, 0, s, s * .8, '#FFFFFF'); });
    }
});

// Super Paws: the dog runs straight through and everything flies. `event` ages for about a second.
// Six of these can be alive at once, so a burst is a handful of small pictures: each piece is
// painted once (`bits`, about 56 across), and from then on only moved, turned and stamped.
Object.assign(TrailArt, {
    // What each thing breaks into: `many` go round again until there are enough of them, `once`
    // fly just the one time. `size` is how big the pieces are, `more(ctx, e, quiet)` adds a turn
    // of its own.
    HEAPS: new Set(['crabs', 'hay', 'snowbank', 'logpile', 'cinders']), // domes, see `mound`
    breaks: {
        fence: { many: ['rail', 'post', 'rail', 'splinter', 'pole', 'bonnet', 'rail', 'splinter'], once: ['board'], size: 1.2 },
        saguaro: { many: ['cactus', 'bloom', 'cactus', 'bloom', 'cactus'], once: [], size: 1.05 },
        tumbleweed: { many: ['twig', 'straw', 'twig', 'bonnet'], once: [], size: .95 },
        hay: { many: ['wad', 'brick', 'straw', 'wad', 'brick', 'bonnet'], once: ['bale'], size: 1.35 },
        haymound: { many: ['wad', 'straw', 'wad', 'flags', 'wad', 'straw', 'bonnet'], once: ['sunflower', 'fork', 'sunflower', 'banner'], size: 2 },
        snowwall: { many: ['block', 'lump', 'block', 'lump', 'crumb'], once: ['pennon', 'pennon'], size: 1.25 },
        snowball: { many: ['lump', 'chunk', 'crumb', 'lump', 'chunk'], once: ['twigs'], size: 1.25 },
        snowbank: { many: ['lump', 'chunk', 'lump', 'crumb'], once: ['hare', 'twigs'], size: 1.3 },
        snowpile: { many: ['lump', 'crumb'], once: [], size: .9 },
        beachball: { many: ['gore0', 'gore1', 'gore2'], once: [], size: 1.1 },
        sapling: { many: ['lump', 'needles', 'crumb', 'needles'], once: ['scarf'], size: 1.05 },
        snowdog: { many: ['lump', 'chunk', 'lump', 'crumb', 'lump', 'block'], once: ['scarf', 'coal', 'twigs', 'coal'], size: 2.05 }
    },
    bits: {
        rail(c) { TrailArt.pole(c, -27, 2, 27, -2, 14, TrailArt.WOOD.rail, 'butt'); Art.ellipse(c, -19, 1, 2.2, 2.2, '#6B412E'); Art.ellipse(c, 19, -2, 2.2, 2.2, '#6B412E'); },
        post(c) { TrailArt.pole(c, -21, 0, 17, 0, 17, TrailArt.WOOD.post); Art.ellipse(c, 20, 0, 5, 8.6, '#F0CC9C'); Art.ellipse(c, 20, 0, 2.6, 4.6, '#C9935E'); },
        pole(c) { c.save(); c.beginPath(); c.rect(-28, -10, 56, 20); c.clip(); TrailArt.jumpPole(c, 28, 2); c.restore(); },
        splinter(c) { for (const [x0, y0, x1, y1, w] of [[-18, 5, 16, -5, 6], [-9, -9, 13, -12, 4]]) TrailArt.pole(c, x0, y0, x1, y1, w, TrailArt.WOOD.rail, 'butt'); },
        board(c) { c.fillStyle = '#1F7F86'; c.beginPath(); c.roundRect(-26, -17, 52, 38, 7); c.fill(); c.fillStyle = '#35B0AE'; c.beginPath(); c.roundRect(-26, -20, 52, 37, 7); c.fill(); TrailArt.paw(c, 0, 0, 15, '#FFF6E0'); },
        bonnet(c) { TrailArt.bluebonnet(c, -3, 19, 38, .16); },
        cactus(c) { for (const [color, w, up] of [['#24563F', 25, 0], ['#3F8456', 19, -1], ['#5FA366', 11, -3], ['#9CCB7E', 3, -7]]) { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(-13, up + 2); c.quadraticCurveTo(0, up - 3, 13, up + 1); c.stroke(); } c.strokeStyle = '#F3EBC0'; c.lineWidth = 1.6; for (const px of [-12, -3, 6, 14]) { c.beginPath(); c.moveTo(px, 3); c.lineTo(px + 3, -1); c.stroke(); } },
        bloom(c) { for (let i = 0; i < 6; i++) { const a = i * 1.047; Art.ellipse(c, Math.cos(a) * 10, Math.sin(a) * 10, 7.4, 7.4, i % 2 ? '#F58FA8' : '#EE6F93'); } Art.ellipse(c, 0, 0, 6, 6, '#FFE07A'); },
        twig(c) { for (const [k, w] of [['#8F5B30', 5.4], ['#EDC183', 2.4]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(-24, 8); c.quadraticCurveTo(-2, -16, 23, 2); c.moveTo(-3, -4); c.quadraticCurveTo(8, -14, 12, -20); c.stroke(); } },
        straw(c) { for (let i = 0; i < 7; i++) { const a = (i - 3) * .3; c.strokeStyle = ['#C98F3C', '#F6CE64', '#FFF1B8'][i % 3]; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-Math.cos(a) * 21, -Math.sin(a) * 19 + 2); c.quadraticCurveTo(0, 5 - i, Math.cos(a) * 22, Math.sin(a) * 20 - 2); c.stroke(); } },
        wad(c) { // an armful, torn off and still combed one way
            for (const [n, reach, tone, seed] of [[15, 27, ['#A8691F', '#C98A2E'], 3], [13, 23, ['#E3A63C', '#F0BC4C'], 4], [9, 17, ['#F8CC5C', '#FFE79A'], 5]]) for (let i = 0; i < n; i++) { const v = (i / (n - 1) - .5) * 2, y = v * reach * .56, long = reach * (1 - .42 * v * v) * (.82 + .3 * TrailArt.pick(seed, i)), off = (TrailArt.pick(seed + 9, i) - .5) * 9, tilt = v * 5 + (TrailArt.pick(seed + 5, i) - .5) * 5; c.strokeStyle = tone[i % 2]; c.lineWidth = 4.2; c.beginPath(); c.moveTo(off - long, y + tilt * .7); c.quadraticCurveTo(off, y * .7 - 3, off + long, y - tilt * .4 + v * 4); c.stroke(); }
        },
        bale(c) { TrailArt.bale(c, 0, 0, 27, 0, 3); },
        brick(c) { TrailArt.brick(c, -27, -16, 54, 32, 4); },
        ...Object.fromEntries(['#E8503F', '#FFF3DC', '#2FA7B5'].map((color, i) => ['gore' + i, c => { c.fillStyle = ['#A92E3A', '#D9BE8E', '#1F7F8E'][i]; c.beginPath(); c.moveTo(-26, 9); c.quadraticCurveTo(0, -26, 26, 3); c.quadraticCurveTo(4, 22, -26, 9); c.fill(); c.fillStyle = color; c.beginPath(); c.moveTo(-25, 6); c.quadraticCurveTo(0, -26, 25, 1); c.quadraticCurveTo(2, 13, -25, 6); c.fill(); }])),
        hare(c) { c.translate(0, 16); TrailArt.hare(c, 0, 0); },
        sunflower(c) { TrailArt.sunflower(c, 27); },
        flags(c) { c.strokeStyle = '#9A5A2A'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-27, -8); c.quadraticCurveTo(0, 0, 27, -9); c.stroke(); for (const [x, k] of [[-18, '#F0604D'], [0, '#4FA3DC'], [18, '#FFF8E6']]) { c.fillStyle = k; c.beginPath(); c.moveTo(x - 8, -6); c.lineTo(x + 8, -5); c.lineTo(x, 13); c.fill(); } },
        fork(c) { TrailArt.pole(c, -27, 0, 6, 0, 5, ['#6B412E', '#B57A4C', '#EBC08C']); for (const [k, w] of [['#3F4C58', 4.6], ['#A9BCC8', 2]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(6, 0); c.lineTo(27, 0); for (const s of [-1, 1]) { c.moveTo(6, 0); c.quadraticCurveTo(7, s * 11, 26, s * 10); } c.stroke(); } },
        banner(c) { c.translate(-22, 24); c.scale(.8, .8); TrailArt.banner(c, 48, 0, true, ['#A92E3A', '#E8503F', '#FF8A66']); },
        lump(c) { const g = c.createRadialGradient(-9, -10, 2, 0, 0, 25); g.addColorStop(0, '#FFFFFF'); g.addColorStop(.55, '#EAF6FB'); g.addColorStop(1, '#7DBBDB'); c.fillStyle = g; c.beginPath(); for (let i = 0; i <= 24; i++) { const a = i * .2618, d = 22 + 2.4 * Math.sin(a * 3 + 1) + 1.2 * Math.sin(a * 5); c.lineTo(Math.cos(a) * d, Math.sin(a) * d * .9); } c.fill(); },
        crumb(c) { for (const [x, y, d] of [[-15, 5, 8], [3, -12, 10], [16, 8, 7], [-2, 13, 5]]) { Art.ellipse(c, x + 1.4, y + 1.8, d, d * .9, '#7DBBDB'); Art.ellipse(c, x, y, d * .94, d * .84, '#FFFFFF'); } },
        chunk(c) { c.fillStyle = '#5FA7CE'; c.beginPath(); c.arc(0, 8, 26, Math.PI * 1.08, Math.PI * 1.92); c.quadraticCurveTo(8, 6, 6, 13); c.quadraticCurveTo(-8, 8, -25, 1); c.closePath(); c.fill(); c.fillStyle = '#F4FBFE'; c.beginPath(); c.arc(-1, 6, 23, Math.PI * 1.1, Math.PI * 1.88); c.quadraticCurveTo(-1, -9, -23, -1); c.closePath(); c.fill(); },
        block(c) { c.fillStyle = '#5BA2CA'; c.beginPath(); c.roundRect(-25, -14, 50, 32, 7); c.fill(); c.fillStyle = '#A2D3EA'; c.beginPath(); c.roundRect(-25, -17, 49, 31, 7); c.fill(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(-25, -18, 49, 11, 6); c.fill(); },
        needles(c) { for (const [k, w] of [['#1F5F5A', 5], ['#4C9C86', 2.6]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(-23, 5); c.lineTo(23, -4); for (let i = 0; i < 6; i++) { const x = -15 + i * 7, y = 3.4 - i * 1.4; c.moveTo(x, y); c.lineTo(x + 8, y - 12); c.moveTo(x, y); c.lineTo(x + 10, y + 10); } c.stroke(); } },
        scarf(c) { for (const [k, w] of [['#A92E3A', 15], ['#E8503F', 11]]) { c.strokeStyle = k; c.lineWidth = w; c.lineCap = 'butt'; c.beginPath(); c.moveTo(-26, 7); c.bezierCurveTo(-8, -16, 6, 18, 26, -6); c.stroke(); } c.setLineDash([6, 12]); c.strokeStyle = '#FFF3DC'; c.beginPath(); c.moveTo(-26, 7); c.bezierCurveTo(-8, -16, 6, 18, 26, -6); c.stroke(); c.setLineDash([]); },
        coal(c) { c.fillStyle = '#26303C'; c.beginPath(); c.moveTo(-14, 3); c.lineTo(-7, -11); c.lineTo(8, -10); c.lineTo(14, 2); c.lineTo(5, 12); c.lineTo(-7, 11); c.fill(); c.fillStyle = '#6D8298'; c.beginPath(); c.moveTo(-9, -1); c.lineTo(-5, -8); c.lineTo(5, -7); c.lineTo(-1, -2); c.fill(); },
        twigs(c) { TrailArt.pole(c, -20, 12, 18, -12, 8, TrailArt.WOOD.bark); TrailArt.pole(c, 2, -2, 6, -21, 5, TrailArt.WOOD.bark); TrailArt.pole(c, 9, -6, 25, -3, 4.4, TrailArt.WOOD.bark); },
        pennon(c) { c.save(); c.scale(1.5, 1.5); TrailArt.pennant(c, -9, 14, 28, 0, 0, true); c.restore(); }
    },
    // One piece at (x, y).
    bit(ctx, name, x, y, turn, size, dusk = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.scale(size, size); TrailArt.stamp(ctx, 'bit-' + name, -32, -32, 64, 64, c => TrailArt.bits[name](c), size / (size > 1.5 ? 2.2 : 1.15), dusk); ctx.restore(); }, // two sharpnesses, for small bursts and for giants
    // The pieces of `k` (type, x, floor, width, height, age, seed) after `k.age` seconds. They
    // start where they were built into it, then go up, outward and on ahead by `drive`.
    scatter(ctx, k, quiet, drive = 0) {
        const made = TrailArt.breaks[k.type], age = k.age, big = made.size > 1.6, dome = big || TrailArt.HEAPS.has(k.type), snow = /snow|sapling/.test(k.type), count = quiet ? big ? 9 : 6 : big ? 24 : Math.min(17, 8 + Math.round(k.width * k.height / 4200));
        const size = big ? made.size * Math.sqrt(k.width * k.height / 132000) : made.size * Math.max(.72, Math.min(1.2, Math.sqrt(k.width * k.height) / 140)), dusk = snow ? TrailArt.dusk() : 0, pop = quiet ? 1 : Math.min(1, .6 + age * 6);
        for (let i = 0; i < count; i++) {
            const one = i >= count - made.once.length ? made.once[count - 1 - i] : made.many[i % made.many.length], p = TrailArt.pick(k.seed + 3, i), q = TrailArt.pick(k.seed + 5, i), v = (i * .618 + p * .3) % 1;
            const side = (v - .5) * .92, roof = k.height * (dome ? 1 - 4 * side * side : .92), from = roof * (.12 + .8 * TrailArt.pick(k.seed + 7, i));
            const up = TrailArt.thrown((big ? 260 : 210) + 380 * q + from * .5, age, from), landed = up <= 0, x = k.x + drive * (.78 + .44 * p) + side * k.width * (1 + age * 1.7) + (p - .5) * 170 * age;
            const s = size * (.72 + .5 * q) * pop * (1 - .45 * Math.max(0, age - .55)), turn = quiet ? i : landed ? i % 5 * .3 : i + age * (i % 2 ? 7.5 : -6);
            TrailArt.bit(ctx, one, x, k.floor - up - s * (landed ? 9 : 14), turn, s, dusk);
        }
        made.more?.(ctx, k, quiet, drive);
    },
    // A flash the moment it goes: one bright spiky star, then a ring that opens out and is gone,
    // with a few darts of light ahead of it.
    flash(ctx, x, y, r, age, quiet) {
        const p = age / .22; if (p >= 1) return; const big = quiet ? r * .8 : r * (.4 + .8 * (1 - (1 - p) ** 2)), wide = Math.min(24, r * .19) * (1 - p) ** .8;
        if (!quiet && p < .5) for (const [color, k] of [['#FFB52E', 1], ['#FFFBE0', .78]]) { const out = r * (.62 + p * .7) * k * (1 - p * p * 1.6); ctx.fillStyle = color; ctx.beginPath(); for (let i = 0; i < 22; i++) { const a = i * .2856 + .1, d = out * (i % 2 ? .56 : i % 4 ? .84 : 1.12); ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } ctx.closePath(); ctx.fill(); }
        for (const [color, w] of [['#FFB52E', wide], ['#FFFBE0', wide * .55]]) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, big, 0, 7); ctx.stroke(); }
        if (quiet || p < .25) return; ctx.fillStyle = '#FFE58A'; ctx.beginPath();
        for (let i = 0; i < 7; i++) { const a = i * .8976 - .3, from = big * 1.16, to = big * (1.4 + .16 * (i % 2)), half = r * .045 * (1 - p) + .8, cx = Math.cos(a), cy = Math.sin(a); ctx.moveTo(x + cx * from - cy * half, y + cy * from + cx * half); ctx.lineTo(x + cx * to, y + cy * to); ctx.lineTo(x + cx * from + cy * half, y + cy * from - cx * half); } ctx.fill();
    }
});
TrailArt.smashed = (ctx, event, quiet) => {
    const age = event.age || 0, life = event.duration || 1.05, kind = event.type;
    if (!TrailArt.breaks[kind]) { Art.fracture?.(ctx, event, quiet); return; }
    if (age >= life) return;
    const floor = event.groundY || 600, w = event.width || 70, h = event.height || 70, x = event.x + (event.centerOffset || 0), drive = (event.speed || 400) * 1.3 * age, seed = (event.seed || 0) % 97;
    ctx.save(); ctx.globalAlpha = Math.min(1, (life - age) / .28); ctx.lineCap = 'round';
    TrailArt.scatter(ctx, { type: kind, x, floor, width: w, height: h, age, seed }, quiet, drive);
    TrailArt.flash(ctx, x + drive * .8, floor - h * .46, Math.max(62, Math.min(260, Math.sqrt(w * h) * .5)), age, quiet);
    ctx.restore();
};
// The moment of a bump, where the two of them meet: a cheerful comic burst of short strokes with a
// few little stars spinning out of it, all solid, over in under a third of a second.
TrailArt.bump = (ctx, x, y, age, quiet) => {
    const p = age / .3; if (!(p >= 0 && p < 1)) return;
    const out = quiet ? .75 : 1 - (1 - p) ** 3, thin = quiet ? 1 : Math.min(1, (1 - p) * 2.1), n = 9;
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
    // The heart of it: a jagged star that bursts first and is swallowed first.
    const heart = quiet ? 1 : Math.min(1, .55 + p * 3) * Math.min(1, Math.max(0, (.72 - p) * 3.2));
    if (heart > .05) for (const [color, k] of [['#4A2A35', 1.16], ['#FF7A45', 1], ['#FFE07A', .74], ['#FFFBE6', .42]]) { ctx.fillStyle = color; ctx.beginPath(); for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9 + .12, d = 46 * heart * k * (i % 2 ? .58 : i % 4 ? .88 : 1.08); ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d); } ctx.closePath(); ctx.fill(); }
    // Short tapered strokes all round, long and short by turns.
    for (const [color, grow] of [['#4A2A35', 3.4], [null, 0]]) for (let i = 0; i < n; i++) {
        const a = i * Math.PI * 2 / n - .35, from = 30 + 42 * out - grow * .5, to = from + ((i % 2 ? 24 : 36) * thin + grow) * (quiet ? 1 : .6 + .4 * Math.min(1, p * 5)), half = (i % 2 ? 5 : 6.6) * thin + grow, cx = Math.cos(a), cy = Math.sin(a);
        ctx.fillStyle = color || (i % 2 ? '#FFFBE6' : '#FFD23B'); ctx.beginPath(); ctx.moveTo(cx * from - cy * half * .45, cy * from + cx * half * .45); ctx.lineTo(cx * to - cy * half, cy * to + cx * half); ctx.lineTo(cx * (to + half), cy * (to + half)); ctx.lineTo(cx * to + cy * half, cy * to - cx * half); ctx.lineTo(cx * from + cy * half * .45, cy * from - cx * half * .45); ctx.closePath(); ctx.fill();
    }
    for (let i = 0; i < 3; i++) { const a = [-2.2, -1.25, -.35][i], d = 46 + 62 * out; TrailArt.bit(ctx, 'spark' + i, Math.cos(a) * d, Math.sin(a) * d - 8 * out, quiet ? i : i + p * (i % 2 ? 4 : -4), (i === 1 ? .82 : .64) * Math.min(1, .5 + p * 4) * Math.min(1, thin * 1.4)); }
    ctx.restore();
};
// A word or two beside the dog's head when something went really well. Each letter is set by hand:
// a little tilt, a little hop, thick and dark round the edge so that it reads on any sky. It pops,
// lifts and closes up again within `CHEER` seconds. (x, y) is a point above the dog's head.
TrailArt.CHEER = .8; TrailArt.words = new Map();
TrailArt.cheer = (ctx, x, y, words, age, quiet, last = TrailArt.CHEER, edge = 0) => {
    if (!(age >= 0 && age < last) || !words) return;
    const size = words.length > 12 ? 50 : 58, font = `900 ${size}px "Chalkboard SE","Marker Felt","Comic Sans MS","Avenir Next","Segoe UI",system-ui,sans-serif`;
    let set = TrailArt.words.get(words);
    if (!set) { // measured once
        ctx.save(); ctx.font = font; const wide = [...words].map(l => ctx.measureText(l).width * (l === ' ' ? 1.25 : 1) + 2.5); ctx.restore();
        if (TrailArt.words.size > 24) TrailArt.words.clear(); TrailArt.words.set(words, set = { wide, w: wide.reduce((a, b) => a + b, 0) });
    }
    const left = last - age, pop = quiet ? 1 : age < .1 ? .35 + age * 8 : age < .2 ? 1.15 - (age - .1) * 1.5 : 1, k = Math.max(.02, pop * (quiet ? 1 : Math.min(1, left / .12))), W = set.w + 44, H = size * 1.9;
    x = Math.max(x, edge + W * .57 + 4); // never over the left edge of the picture
    ctx.save(); ctx.translate(x, y - (quiet ? 12 : 30 * (1 - (1 - age / last) ** 2.4))); ctx.rotate(quiet ? -.03 : -.05 + .02 * Math.sin(age * 9)); ctx.scale(k, k);
    TrailArt.stamp(ctx, `cheer${words}`, -W / 2, -H * .62, W, H, c => {
        c.font = font; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
        const letters = (color, thick, dx, dy) => { let px = -set.w / 2; [...words].forEach((l, i) => { const wide = set.wide[i], cx = px + wide / 2, bow = (cx / Math.max(120, set.w / 2)) ** 2 * 9; px += wide; if (l === ' ') return; c.save(); c.translate(cx + dx, size * .34 + bow + (i % 2 ? 2.4 : -2.4) + dy); c.rotate(cx / set.w * .12 + (TrailArt.pick(words.length, i) - .5) * .17); if (thick) { c.strokeStyle = color; c.lineWidth = thick; c.strokeText(l, 0, 0); } else { c.fillStyle = color; c.fillText(l, 0, 0); } c.restore(); }); };
        letters('#3A2433', 17, 1.5, 4); letters('#3A2433', 14, 0, 0); letters('#F0A93A', 0, 0, 2.4); letters('#FFF6DC', 0, -.6, -.8);
    }, k);
    ctx.restore();
    if (!quiet && age < .5) for (const s of [-1, 1]) { const q = age / .5, size = .52 * Math.min(1, q * 5) * (1 - q) ** .6; TrailArt.bit(ctx, s > 0 ? 'spark1' : 'spark0', x + s * (W / 2 + 4 + q * 34), y - 14 - q * 44 + s * 8, s * (1 + q * 3), size); }
};
// What is left of a tumbleweed goes bounding on ahead as two little ones.
TrailArt.breaks.tumbleweed.more = (ctx, k, quiet, drive) => {
    for (let i = 0; i < 2; i++) {
        const r = Math.min(k.width, k.height) * (.3 - .07 * i), go = k.age + .16 * i, hop = Math.abs(Math.sin(go * 5.2)) * 120 * Math.exp(-go * 1.7);
        ctx.save(); ctx.translate(k.x + drive * (1.02 + .22 * i), k.floor - r - hop); ctx.rotate(quiet ? i : drive / r * .5); ctx.scale(r / 34, r / 34); TrailArt.stamp(ctx, `tumblet${i}`, -39, -39, 78, 78, c => TrailArt.weave(c, 34, i), r / 34); ctx.restore();
    }
};
// While Super Paws lasts: a rim of small stars runs round the dog, from the nose over the back,
// and paw prints stream off behind. There are fewer stars as time runs out, and in the last fifth
// they swell and shrink. Nothing is laid over the dog or the trail.
Object.assign(TrailArt.bits, {
    ...Object.fromEntries([['spark0', '#B5651B', '#FFC63A', '#FFF3B4'], ['spark1', '#C24A3A', '#FF8566', '#FFD6C2'], ['spark2', '#B98322', '#FFF0B0', '#FFFFFF']].map(([name, edge, body, light]) => [name, c => {
        for (const [color, r, up] of [[edge, 27, 0], [body, 21.5, 0], [light, 9, -4]]) { c.fillStyle = c.strokeStyle = color; c.lineWidth = r * .22; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, d = r * (i % 2 ? .5 : .9); c.lineTo(Math.cos(a) * d - (up ? 3 : 0), Math.sin(a) * d + up); } c.closePath(); c.fill(); c.stroke(); }
    }])),
    print(c) { TrailArt.paw(c, 0, 2.5, 33, '#B5651B'); TrailArt.paw(c, 0, 2, 27, '#FFC63A'); TrailArt.paw(c, -1.5, -1, 15, '#FFF3B4'); }
});
TrailArt.starring = (ctx, x, y, rx, ry, left, time, quiet) => {
    if (left <= 0) return;
    const t = quiet ? 0 : time, last = left < .2, throb = last && !quiet ? .8 + .2 * Math.cos(time * 13) : 1, stars = Math.round(7 + 9 * Math.min(1, left)), start = Math.min(1, (1 - left) * 14 + (quiet ? 1 : .25));
    ctx.save(); ctx.lineCap = 'round';
    // Beads of light between the stars hold the rim together.
    ctx.fillStyle = last ? '#FF9A6E' : '#FFD95E'; ctx.beginPath();
    for (let i = 0; i < stars; i++) { const a = (i + .5) / stars * Math.PI * 2 - t * 2.3, px = x + Math.cos(a) * rx * start, py = y + Math.sin(a) * ry * start; ctx.moveTo(px + 4.6 * throb, py); ctx.arc(px, py, 4.6 * throb, 0, 7); } ctx.fill();
    for (let i = 0; i < stars; i++) {
        const a = i / stars * Math.PI * 2 - t * 2.3, swell = 1 + (quiet ? 0 : .22 * Math.sin(time * 9 + i * 2.4)), size = (i % 3 ? .5 : .7) * swell * throb;
        TrailArt.bit(ctx, 'spark' + i % 3, x + Math.cos(a) * rx * start, y + Math.sin(a) * ry * start, quiet ? i : t * 3 + i, size);
    }
    // The wake: prints and stars let go at the tail and fall behind, shrinking as they go.
    for (let i = 0; i < (quiet ? 0 : 9); i++) {
        const p = (t * 1.25 + i / 9) % 1, paw = i % 2 === 0, lane = ((i * 4) % 9) / 8 - .5, size = (paw ? .8 : .46) * Math.min(1, p * 7) * (1 - p) ** .7 * throb; if (size < .05) continue;
        TrailArt.bit(ctx, paw ? 'print' : 'spark' + i % 3, x - rx * .92 - p * 190, y + lane * ry * 1.25 + Math.sin(p * 6 + i) * 7, paw ? -1.35 + lane * .5 : t * 4 + i, size);
    }
    ctx.restore();
};
// Something is rolling this way, though it is not in view yet: at the edge of the screen (x) the
// ground begins to jump. `near` goes 0 to 1 as it comes. `track` picks the colour of the dust.
TrailArt.coming = (ctx, x, ground, kind, near, time, quiet, track) => {
    if (near <= 0) return;
    const snow = kind === 'snowball', [edge, body, light, stone] = snow ? ['#7DBBDB', '#DDF0F9', '#FFFFFF', '#FFFFFF'] : track === 'coast' ? ['#C99858', '#F3CF8E', '#FFF0C4', '#B98A55'] : track === 'forest' ? ['#7C7A45', '#B9AE68', '#DDD494', '#7A5A41'] : track === 'ember' ? ['#5B4470', '#9A7AA6', '#C7A6C0', '#4B3B58'] : ['#B86F3A', '#EDB674', '#FFDFA6', '#8E5637'];
    const p = Math.min(1, near), t = quiet ? 0 : time, grow = .3 + .7 * p, dusk = snow ? TrailArt.dusk() : 0;
    ctx.save(); ctx.translate(x, ground);
    // Dust boils up low along the ground and leans in from the edge.
    for (const [color, inset, dx, dy] of [[edge, 0, 0, 0], [body, 4, -1, -3], [light, 13, -6, -9]]) {
        ctx.fillStyle = color; ctx.beginPath();
        for (let i = 0; i < 7; i++) { const boil = quiet ? 0 : Math.sin(t * 9 + i * 2.2), px = (8 - i * 21) * grow + dx, r = (40 - i * 4.4 + (i % 2) * 9 + boil * 3) * grow - inset * (.5 + .5 * grow), py = -r * .72 - (6 - i) * (i % 2 ? 7 : 3.4) * grow + dy; if (r < 1) continue; ctx.moveTo(px + r, py); ctx.ellipse(px, py, r, r * .92, 0, 0, 7); }
        ctx.fill();
    }
    // Pebbles or crumbs of snow hop ahead of it, higher the nearer it is.
    const n = quiet ? 4 : 7;
    for (let i = 0; i < n; i++) {
        const q = quiet ? .3 + i * .1 : (t * (1.7 + .25 * (i % 3)) + i * .37) % 1, reach = (54 + i * 25) * grow, hop = Math.sin(q * Math.PI) * (12 + 20 * (i % 3)) * (.35 + .9 * p), r = (4 + (i * 5) % 4 * 1.5) * (.6 + .5 * p), px = -reach - q * 26, py = -r * .7 - hop;
        Art.ellipse(ctx, px, 3, r * 1.1, 2, 'rgba(35,31,34,0.16)'); Art.ellipse(ctx, px + 1, py + 1.4, r * 1.06, r * .96, edge); Art.ellipse(ctx, px, py, r * .95, r * .82, stone); Art.ellipse(ctx, px - r * .28, py - r * .3, r * .4, r * .28, light);
    }
    // A tumbleweed sends its loose twigs on in front.
    if (kind === 'tumbleweed') for (let i = 0; i < (quiet ? 1 : 3); i++) { const q = quiet ? .4 : (t * .9 + i / 3) % 1; TrailArt.bit(ctx, i % 2 ? 'straw' : 'twig', (-70 - q * 120) * grow, -26 - Math.abs(Math.sin(q * 7 + i)) * 46 * grow, quiet ? 0 : -t * 6 + i, .42 * grow * Math.min(1, (1 - q) * 4, q * 6), dusk); }
    ctx.restore();
};
// --- The high way: ramps up and ledges along ----------------------------------------------
// The trail runs on underneath a ledge, so what holds it up is slim, set back and quiet.
Object.assign(TrailArt, {
    // `o.ground` is where the trail runs below it. Ledges stand 120 to 240 above that; without it, 150.
    ledge(ctx, style, x0, x1, top, o) { ctx.save(); TrailArt.ledges[style](ctx, x0, x1, top, o.ground ?? top + 150, o); ctx.restore(); },
    ramp(ctx, kind, x, ground, w, lip, o) { ctx.save(); TrailArt.ramps[kind](ctx, x, ground, w, lip, o); ctx.restore(); },
    // The flag of the best run so far on this day: a paw on yellow, high enough to be seen from
    // far off. Once the dog is past, it spins round and flies the other way.
    flag(ctx, x, ground, { time = 0, passed = null, quiet = false } = {}) {
        const since = passed === null ? 0 : time - passed, turn = passed === null ? 1 : quiet ? -1 : Math.cos(Math.min(since / .7, 1) * Math.PI * 3), wave = quiet ? 0 : 1, high = 172;
        ctx.save(); ctx.translate(Math.round(x), ground); Art.ellipse(ctx, 0, 2, 17, 4, 'rgba(35,31,34,.2)');
        TrailArt.pole(ctx, 0, 2, 0, -high, 7, ['#6B4631', '#9A6B49', '#C99467']); Art.ellipse(ctx, 0, -high - 3, 6.5, 6.5, '#FFF3D2');
        const at = (u, v) => [turn * u * 88, -high + 8 + v * 56 + Math.sin(u * 5 - time * 6) * 4.5 * u * wave];
        ctx.beginPath(); ctx.moveTo(...at(0, 0)); for (let i = 1; i <= 8; i++) ctx.lineTo(...at(i / 8, 0)); ctx.lineTo(...at(.8, .5)); for (let i = 8; i >= 0; i--) ctx.lineTo(...at(i / 8, 1)); ctx.closePath();
        ctx.fillStyle = '#FFCB2E'; ctx.fill(); ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.strokeStyle = '#8A5A12'; ctx.stroke();
        const [px, py] = at(.4, .5); ctx.translate(px, py); ctx.scale(Math.max(.05, Math.abs(turn)), 1);
        Art.ellipse(ctx, 0, 6, 10, 8.5, '#6B3F12'); for (const [dx, dy] of [[-12, -3], [-4.6, -11], [4.6, -11], [12, -3]]) Art.ellipse(ctx, dx, dy, 4, 5.2, '#6B3F12');
        ctx.restore();
    },
    ledges: {
        'log-ledge'(ctx, x0, x1, top, ground, o) {
            const w = Math.round(x1 - x0), h = Math.round(ground - top); ctx.translate(x0, top);
            TrailArt.stamp(ctx, `logs${w}x${h}n${o.index % 3}`, -26, -22, w + 52, h + 34, c => {
                const n = Math.max(2, Math.round(w / 300)), back = ['#5E3B2C', '#7D5139', '#96694A'];
                for (let i = 0; i < n; i++) { const px = 46 + (w - 92) * i / (n - 1); Art.ellipse(c, px + 4, h - 1, 26, 4, 'rgba(35,31,34,0.16)'); TrailArt.pole(c, px, h - 3, px, 24, 14, back); for (const s of [-1, 1]) TrailArt.pole(c, px, Math.min(74, h * .56), px + s * 34, 28, 8, back); TrailArt.tuft(c, px + (i % 2 ? 9 : -9), h, 17, TrailArt.GRASS, 5, i); }
                // A tall one is tied across lower down as well.
                if (h > 175) for (let i = 1; i < n; i++) { const a = 46 + (w - 92) * (i - 1) / (n - 1), b = 46 + (w - 92) * i / (n - 1); TrailArt.pole(c, a, h * .62, b, h * .58, 9, back); }
                const log = c.createLinearGradient(0, 0, 0, 38); log.addColorStop(0, '#C68B5C'); log.addColorStop(.45, '#A56C46'); log.addColorStop(1, '#6B412E');
                c.fillStyle = log; c.beginPath(); c.moveTo(0, 0); c.lineTo(w - 4, 0); c.quadraticCurveTo(w + 9, 18, w - 4, 36); c.lineTo(2, 38); c.closePath(); c.fill();
                c.lineWidth = 2; for (let i = 0; i < w / 74; i++) { const px = 40 + i * 74 + 26 * TrailArt.pick(o.index, i), y = 17 + 13 * TrailArt.pick(o.index + 4, i); if (px > w - 60) break; c.strokeStyle = i % 2 ? '#7E4B32' : '#CF9A6B'; c.beginPath(); c.moveTo(px, y); c.quadraticCurveTo(px + 22, y + 3, px + 44, y); c.stroke(); }
                // The split face, planed flat by paws: this edge is exactly where they land.
                c.fillStyle = '#EDBE84'; c.beginPath(); c.moveTo(-6, 0); c.lineTo(w + 1, 0); c.lineTo(w + 2, 9); for (let px = w - 20; px > 0; px -= 40) c.lineTo(px, 8.5 + Math.sin(px * .08) * 1.6); c.lineTo(-4, 10); c.closePath(); c.fill(); c.fillStyle = '#FFE8BC'; c.fillRect(-5, 0, w + 6, 3);
                for (const [rx, ry, color] of [[10, 18.5, '#8E5637'], [8.4, 16.5, '#EDBE84'], [5, 10, '#CB935F'], [2.6, 5, '#F6D6A2']]) Art.ellipse(c, 0, 19.5, rx, ry, color);
                for (const px of [w * .5 - 60, w * .5 + 60]) { c.strokeStyle = '#F3DDAF'; c.lineWidth = 3; for (const dx of [0, 5]) { c.beginPath(); c.moveTo(px + dx, 1); c.quadraticCurveTo(px + dx + 5, 18, px + dx, 37); c.stroke(); } }
                TrailArt.tuft(c, 15, 1, 15, TrailArt.GRASS, 5, 2); TrailArt.tuft(c, w - 14, 1, 14, TrailArt.GRASS, 5, 5);
            });
        },
        'snow-shelf'(ctx, x0, x1, top, ground, o) {
            const w = Math.round(x1 - x0), h = Math.round(ground - top); ctx.translate(x0, top);
            TrailArt.frost(ctx, `shelf${w}x${h}n${o.index % 3}`, -26, -12, w + 52, h + 24, c => {
                const n = Math.max(2, Math.round(w / 320));
                for (let i = 0; i < n; i++) { const px = 54 + (w - 108) * i / (n - 1), ice = c.createLinearGradient(px - 18, 0, px + 18, 0); ice.addColorStop(0, '#C4E3F0'); ice.addColorStop(.5, '#93C3DA'); ice.addColorStop(1, '#6EA9C8'); Art.ellipse(c, px + 4, h - 1, 34, 4, 'rgba(35,31,34,0.12)'); c.fillStyle = ice; c.beginPath(); c.moveTo(px - 30, 26); c.quadraticCurveTo(px - 9, 52, px - 10, h * .6); c.lineTo(px - 18, h); c.lineTo(px + 18, h); c.lineTo(px + 11, h * .6); c.quadraticCurveTo(px + 9, 52, px + 30, 26); c.closePath(); c.fill(); TrailArt.powder(c, px - 30, h + 1, px + 32, h + 2, 9, 0, i, '#CFE6F0', 24); }
                c.fillStyle = '#A9D6EA'; for (let px = 12, i = 0; px < w - 8; px += 15, i++) { const d = 8 + 17 * TrailArt.pick(o.index + 2, i); c.beginPath(); c.moveTo(px - 5, 32); c.lineTo(px, 38 + d); c.lineTo(px + 5, 32); c.fill(); }
                const body = c.createLinearGradient(0, 0, 0, 42); body.addColorStop(0, '#B9DFEF'); body.addColorStop(.5, '#8CC6E2'); body.addColorStop(1, '#5AA3CB');
                c.fillStyle = body; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.quadraticCurveTo(w + 8, 20, w - 12, 38); for (let px = w - 40; px > 30; px -= 46) c.quadraticCurveTo(px + 24, 44, px, 38); c.lineTo(14, 39); c.quadraticCurveTo(-9, 20, 0, 0); c.closePath(); c.fill();
                for (const [color, sink] of [['#7DBBDB', 4], ['#FFFFFF', 0]]) { c.fillStyle = color; c.beginPath(); c.moveTo(-6, sink); c.lineTo(w + 6, sink); c.quadraticCurveTo(w + 13, 9, w + 2, 15 + sink); const k = Math.round(w / 44); for (let i = k; i > 0; i--) c.quadraticCurveTo(w * (i - .5) / k, 16 + sink + 9 * TrailArt.pick(o.index, i), w * (i - 1) / k, 12 + sink); c.quadraticCurveTo(-13, 8, -6, sink); c.closePath(); c.fill(); }
            });
        }
    },
    // The lifted edge is exactly the line the paws follow, and the flag stands at the lip.
    ramps: {
        rise(c, w, lip, down = 0) { c.moveTo(-w / 2, down); for (let i = 1; i <= 18; i++) { const t = i / 18; c.lineTo(-w / 2 + w * t, down - lip * Math.pow(t, 1.35)); } c.lineTo(w / 2 + 40, down - lip); },
        'log-ramp'(ctx, x, ground, w, lip, o) {
            ctx.translate(x, ground);
            TrailArt.stamp(ctx, `ramp${w}x${lip}`, -w / 2 - 20, -lip - 20, w + 84, lip + 34, c => {
                Art.ellipse(c, 16, 4, w * .62, 6, 'rgba(35,31,34,0.16)'); const rise = TrailArt.ramps.rise;
                c.fillStyle = '#6B412E'; c.beginPath(); rise(c, w, lip); c.lineTo(w / 2 + 40, 5); c.lineTo(-w / 2, 4); c.closePath(); c.fill();
                c.save(); c.clip(); for (let i = 0; i < 4; i++) TrailArt.pole(c, w / 2 - 128 + i * 52, 8, w / 2 - 128 + i * 52, -lip, 13, TrailArt.WOOD.post); TrailArt.pole(c, -w / 2 + 40, 2, w / 2 + 44, -lip * .42, 9, ['#7E4B32', '#C08A58', '#E6BC86']); c.restore();
                for (const [color, wide, down] of [['#8E5637', 13, 7], ['#E2B077', 9, 5], ['#FFE8BC', 3, 1.5]]) { c.strokeStyle = color; c.lineWidth = wide; c.lineCap = 'butt'; c.beginPath(); rise(c, w, lip, down); c.stroke(); }
                c.strokeStyle = '#A5683F'; c.lineWidth = 2; for (let t = .14; t < 1; t += .13) { const px = -w / 2 + w * t, y = -lip * Math.pow(t, 1.35); c.beginPath(); c.moveTo(px, y + 1); c.lineTo(px - 2, y + 12); c.stroke(); }
                for (const [rx, ry, color] of [[7, 11, '#8E5637'], [5.6, 9.4, '#EDBE84'], [3, 5, '#CB935F']]) Art.ellipse(c, w / 2 + 40, -lip + 9, rx, ry, color);
                TrailArt.tuft(c, -w / 2 + 4, 5, 18, TrailArt.GRASS, 5, 1); TrailArt.tuft(c, w / 2 + 42, 6, 22, TrailArt.GRASS, 6, 3);
            });
            TrailArt.pennant(ctx, w / 2 + 28, -lip + 2, 40, o.time, 0, o.quiet);
        },
        'snow-ramp'(ctx, x, ground, w, lip, o) {
            ctx.translate(x, ground);
            TrailArt.frost(ctx, `kicker${w}x${lip}`, -w / 2 - 24, -lip - 16, w + 90, lip + 32, c => {
                Art.ellipse(c, 16, 4, w * .62, 6, 'rgba(35,31,34,0.14)'); const rise = TrailArt.ramps.rise, body = c.createLinearGradient(0, -lip, 0, 6); body.addColorStop(0, '#9CCFE8'); body.addColorStop(1, '#4C95C0');
                c.fillStyle = body; c.beginPath(); rise(c, w, lip); c.quadraticCurveTo(w / 2 + 33, -lip * .4, w / 2 + 44, 7); c.lineTo(-w / 2 - 4, 6); c.closePath(); c.fill();
                c.strokeStyle = '#C7E6F3'; c.lineWidth = 3; for (const p of [.38, .68]) { c.beginPath(); c.moveTo(-w / 2 + w * (p + .06), -lip * Math.pow(p, 1.35) * .55); c.quadraticCurveTo(w * .2, -lip * .62 * p - 4, w / 2 + 30, -lip * p); c.stroke(); }
                for (const [color, wide, down] of [['#7DBBDB', 8, 9], ['#FFFFFF', 11, 5.5]]) { c.strokeStyle = color; c.lineWidth = wide; c.beginPath(); rise(c, w, lip, down); c.stroke(); }
                TrailArt.powder(c, w / 2 + 8, 7, w / 2 + 58, 8, 11, 0, 3, '#CFE6F0', 24);
            });
            TrailArt.pennant(ctx, w / 2 + 28, -lip + 4, 40, o.time, 0, o.quiet);
        }
    }
});
