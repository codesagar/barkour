// What stands on the Coast, Mosswood and Ember trails. js/trail-art.js calls these; the
// sizes come from js/trails.js, so nothing here may assume one.
//
// Everything that keeps its shape is worked out once for its size and kept as an `Ink`, a
// short list of shapes to fill and stroke, drawn round x = 0 with the ground at y = 0 and up
// as minus. What stands on the trail is then stamped (js/trail-art.js), so a frame costs one
// picture and the few parts that move; gaps and doorways replay the list.
//
// Two rules keep the picture honest. A tall thing is solid across its width up to 26 below
// its top, and only light things (a pole, a twig, a moss tuft, a crystal tip) reach higher,
// because paws may brush through that part. And the light always comes from the upper left.
(() => {
    const TAU = Math.PI * 2, TOP = 26;
    // The same wobble every time for the same thing.
    const some = (seed, i) => { const v = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); };
    const calm = o => o.quiet ? 0 : o.time;
    // The quick rattle after paws brush the top: 1 to -1, dying away.
    const shiver = o => o.ago < .6 ? Math.sin(o.ago * 46) * (1 - o.ago / .6) * (o.quiet ? .3 : 1) : 0;

    // Shapes, only made while an Ink is being worked out.
    const run = (p, closed) => { const path = new Path2D(); path.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) path.lineTo(p[i], p[i + 1]); if (closed) path.closePath(); return path; };
    const poly = (...p) => run(p, true), line = (...p) => run(p, false);
    const bow = (x0, y0, cx, cy, x1, y1) => { const path = new Path2D(); path.moveTo(x0, y0); path.quadraticCurveTo(cx, cy, x1, y1); return path; };
    const oval = (x, y, rx, ry = rx, turn = 0) => { const path = new Path2D(); path.ellipse(x, y, rx, ry, turn, 0, TAU); return path; };
    const box = (x, y, w, h, r) => { const path = new Path2D(); path.roundRect(x, y, w, h, r); return path; };
    // A closed shape with soft corners at the given points.
    const soft = p => {
        const path = new Path2D(), n = p.length / 2, x = i => p[(i % n) * 2], y = i => p[(i % n) * 2 + 1];
        path.moveTo((x(0) + x(1)) / 2, (y(0) + y(1)) / 2);
        for (let i = 1; i <= n; i++) path.quadraticCurveTo(x(i), y(i), (x(i) + x(i + 1)) / 2, (y(i) + y(i + 1)) / 2);
        path.closePath(); return path;
    };

    class Ink {
        constructor(ctx) { this.ctx = ctx; this.list = []; }
        grad(x0, y0, x1, y1, ...stops) { const g = this.ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color)); return g; }
        fill(paint, path) { this.list.push(paint, path, 0); return this; }
        line(paint, width, path) { this.list.push(paint, path, width); return this; }
        within(path) { this.list.push(null, path, 0); return this; } // clip, until out()
        out() { this.list.push(null, null, 0); return this; }
        move(x, y) { this.list.push(null, x, y); return this; } // everything after this sits x, y further
        draw(ctx) {
            const list = this.list; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            for (let i = 0; i < list.length; i += 3) {
                const paint = list[i], path = list[i + 1], width = list[i + 2];
                if (typeof path === 'number') ctx.translate(path, width);
                else if (paint === null) { if (path) { ctx.save(); ctx.clip(path); } else ctx.restore(); }
                else if (width) { ctx.strokeStyle = paint; ctx.lineWidth = width; ctx.stroke(path); }
                else { ctx.fillStyle = paint; ctx.fill(path); }
            }
        }
    }
    // One set of Inks for each kind and size, made on first sight.
    const kept = {};
    const keep = (ctx, kind, w, h, seed, make) => {
        const shelf = kept[kind] ||= new Map(), key = (Math.round(w) * 1000 + Math.round(h)) * 1000 + seed % 1000;
        let made = shelf.get(key);
        if (!made) {
            if (shelf.size > 40) shelf.clear();
            made = { side: new Ink(ctx), body: new Ink(ctx), tips: new Ink(ctx), foot: new Ink(ctx) };
            make(made, w, h, seed);
            for (const part of Object.values(made)) if (part instanceof Ink) part.ctx = null;
            shelf.set(key, made);
        }
        return made;
    };
    const shadow = (ctx, w) => { Art.ellipse(ctx, w * .14, 4, w * .64, 7, 'rgba(35,31,34,0.10)'); Art.ellipse(ctx, 2, 1, w * .46, 3, 'rgba(35,31,34,0.20)'); };
    // The usual thing on the trail: shadow, what lies beside it, body, the light part on top that
    // rattles, the foot.
    // `spread` is how far its low feet reach past the size it was given. A narrow tall thing needs
    // them to look planted, and they are never solid.
    const stand = (kind, make, live, spread = 34) => {
        TrailArt.kinds[kind] = (ctx, x, ground, w, h, o) => {
            const seed = (o.seed || 0) % 6, made = keep(ctx, kind, w, h, seed, make), shake = shiver(o), key = (o.knocked ? 'k' : '') + kind + w + 'x' + h + 's' + seed;
            ctx.translate(x, ground);
            if (!o.knocked) shadow(ctx, w);
            if (made.tips.list.length || live) {
                ctx.save(); ctx.translate(shake * 4, TOP - h); ctx.rotate(shake * .08); ctx.translate(0, h - TOP);
                if (made.tips.list.length) TrailArt.stamp(ctx, 't' + key, -w / 2 - 34, -h - 14, w + 68, TOP + 52, c => made.tips.draw(c));
                live?.(ctx, w, h, o, made); ctx.restore();
            }
            TrailArt.stamp(ctx, key, -w / 2 - spread, -h - 14, w + spread * 2, h + 34, c => { if (!o.knocked) made.side.draw(c); made.body.draw(c); if (!o.knocked) made.foot.draw(c); }); // knocked over, it leaves behind what belongs to the ground
        };
    };

    // ---- Wood, shared by the beach and the forest --------------------------------------
    // Tones run lit, middle, shade, cut face, ring.
    const POSTS = [['#D6AE7E', '#A97B53', '#6C4A36', '#F0DBB0', '#B98F62'], ['#C79C6E', '#976B49', '#5F4131', '#E6CC9C', '#A97F56'], ['#E0BC8D', '#B4875D', '#77533B', '#F6E4BF', '#C49A6B']];
    const DRIFT = [['#FFF7E3', '#E9D8B6', '#B39A76', '#FBF0D6', '#D6C19C'], ['#F6E9CC', '#DBC7A1', '#A08663', '#F3E4C3', '#CBB48E'], ['#FFFAEC', '#F0E2C4', '#BFA782', '#FDF4DD', '#DBC8A5']];
    const BARK = [['#C08E60', '#8E6243', '#583B2C', '#F3D9A8', '#C4945F'], ['#AF7F56', '#7F563B', '#4E3528', '#EACB97', '#B78754']];
    const post = (ink, x, y0, y1, w, lean, tone) => {
        const a = w / 2, b = a * .9, X = x + lean, side = ink.grad(x - a, 0, x + a, 0, tone[0], tone[1], tone[2]);
        ink.fill(side, poly(x - a, y0, X - b, y1, X + b, y1, x + a, y0));
        ink.line(tone[2], 1.6, line(x - a * .25, y0 - 4, X - b * .3, y1 + 16)); ink.line(tone[2], 1.3, line(x + a * .36, y0 - 9, X + b * .3, y1 + 34));
        ink.fill(tone[1], oval(X, y1, b, b * .4)); ink.fill(tone[3], oval(X - .5, y1 - 1, b * .86, b * .32)); ink.line(tone[4], 1.2, oval(X, y1 - 1, b * .42, b * .15));
    };
    // A log lying along a line, lit along its upper side.
    const bole = (ink, x0, y0, x1, y1, r, tone, grain = 2) => {
        const long = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / long, uy = (y1 - y0) / long; let nx = uy, ny = -ux; if (ny > 0) { nx = -nx; ny = -ny; }
        const at = (d, trim) => line(x0 + ux * trim + nx * d, y0 + uy * trim + ny * d, x1 - ux * trim + nx * d, y1 - uy * trim + ny * d);
        ink.line(tone[2], r * 2, at(0, 0)); ink.line(tone[1], r * 1.56, at(r * .2, r * .1)); ink.line(tone[0], r * .56, at(r * .52, r * .5));
        for (let i = 0; i < grain; i++) { const d = r * (.12 - i * .42), from = long * (.12 + i * .2); ink.line(tone[2], 1.4, line(x0 + ux * from + nx * d, y0 + uy * from + ny * d, x0 + ux * (from + long * .42) + nx * d, y0 + uy * (from + long * .42) + ny * d)); }
    };
    // The same, but crooked: a branch or a leaning trunk.
    const bough = (ink, x0, y0, cx, cy, x1, y1, r, tone) => { ink.line(tone[2], r * 2, bow(x0, y0, cx, cy, x1, y1)); ink.line(tone[1], r * 1.5, bow(x0 - r * .14, y0 - r * .2, cx - r * .14, cy - r * .2, x1 - r * .14, y1 - r * .2)); ink.line(tone[0], r * .52, bow(x0 - r * .42, y0 - r * .3, cx - r * .42, cy - r * .3, x1 - r * .42, y1 - r * .3)); };
    // A log end that looks at the player.
    const cut = (ink, x, y, r, tone, turn = 0) => {
        ink.fill(tone[2], oval(x, y, r)); ink.fill(tone[1], oval(x - r * .06, y - r * .08, r * .92));
        ink.fill(tone[3], oval(x - r * .02, y, r * .74)); ink.line(tone[4], Math.max(1.2, r * .07), oval(x, y + r * .02, r * .47, r * .45)); ink.line(tone[4], Math.max(1.1, r * .06), oval(x + r * .03, y + r * .04, r * .2, r * .18));
        const c = Math.cos(turn), s = Math.sin(turn); ink.line(tone[4], Math.max(1.1, r * .06), line(x + c * r * .22, y + s * r * .22, x + c * r * .66, y + s * r * .66));
        ink.line(tone[0], r * .1, (() => { const path = new Path2D(); path.arc(x, y, r * .86, Math.PI * 1.02, Math.PI * 1.56); return path; })());
    };
    // Rope round a row of posts: each post makes it swell.
    const rope = (ink, xs, y, half) => {
        const path = new Path2D(), twist = new Path2D(); path.moveTo(xs[0] - half, y - 1);
        for (const px of xs) { path.quadraticCurveTo(px, y + 5, px + half, y - 1); for (let k = -1; k <= 1; k++) { const tx = px + k * half * .62, ty = y + 2 - Math.abs(k) * 1.4; twist.moveTo(tx - 2.6, ty + 3); twist.lineTo(tx + 2.2, ty - 3); } }
        ink.line('#94714A', 9.5, path); ink.line('#F1DDAE', 6.4, path); ink.line('#C39C66', 1.7, twist);
    };
    const tuft = (ink, x, y, size, colors, blades = 5, lean = 0) => { for (let i = 0; i < blades; i++) { const a = i - (blades - 1) / 2; ink.line(colors[i % colors.length], Math.max(1.8, size * .12), bow(x + a * size * .1, y, x + a * size * .2 + lean * .3, y - size * .6, x + a * size * .42 + lean, y - size * (1 - Math.abs(a) * .13))); } };

    // ---- Pacific Coast ------------------------------------------------------------------
    // Weathered posts lashed with rope, with a marker pole and its little flag on top.
    stand('groyne', ({ side, body, tips, foot }, w, h, seed) => {
        const top = TOP - h, count = Math.max(3, Math.round(w / 27)), pitch = w / count, xs = [];
        for (const f of w > 118 ? [-.24, .2] : [-.12]) {
            const px = w * f + some(seed, 40) * 8, up = f < 0 ? 0 : 7;
            tips.line('#8C6A49', 8, line(px, top + 26, px + 2, up - h + 3)); tips.line('#F3E2B8', 4.6, line(px - 1.4, top + 26, px + .6, up - h + 3));
        }
        // The rest of the old row, worn down by the sea, with a slack rope from post to post.
        for (const s of [-1, 1]) {
            const x0 = s * (w / 2 - 4), x1 = s * (w / 2 + 19), x2 = s * (w / 2 + 43), y1 = -Math.min(h * .34, 66) - some(seed, s + 3) * 8, y2 = -Math.min(h * .19, 36) - some(seed, s + 5) * 6;
            for (const [dy, color, wide] of [[0, '#94714A', 6.4], [-.8, '#F1DDAE', 3.8]]) { side.line(color, wide, bow(x0, top * .42 + dy, (x0 + x1) / 2, y1 + 24 + dy, x1, y1 + 11 + dy)); side.line(color, wide, bow(x1, y1 + 11 + dy, (x1 + x2) / 2, y2 + 24 + dy, x2, y2 + 10 + dy)); }
            post(side, x2, 5, y2, 14, s * 3, POSTS[(seed + 1) % 3]); post(side, x1, 4, y1, 16, s * 2, POSTS[(seed + 2) % 3]);
            for (const [px, y] of [[x1 + s, y1], [x2 + s * 2, y2]]) { side.line('#94714A', 6.6, line(px - 8, y + 11, px + 8, y + 10)); side.line('#F1DDAE', 4, line(px - 8, y + 10.4, px + 8, y + 9.4)); }
            side.fill('#D9BE88', soft([x1 - 14, 9, x1 - 8, 0, x1 + 8, 0, x1 + 14, 9])); side.fill('#D9BE88', soft([x2 - 13, 9, x2 - 7, 1, x2 + 7, 1, x2 + 13, 9]));
        }
        body.fill('#5F4131', box(-w / 2 + pitch * .5, top + 18, w - pitch, -top - 18, 4));
        for (let i = 0; i < count; i++) {
            const px = -w / 2 + pitch * (i + .5), tallest = Math.abs(i - (count - 1) / 2) < 1; xs.push(px);
            post(body, px, 2, top + (tallest ? 2 : 3 + some(seed, i) * 12), pitch * 1.06, (some(seed, i + 9) - .5) * 4, POSTS[(i + seed) % 3]);
        }
        rope(body, xs, top * .76, pitch / 2); if (h > 112) rope(body, xs, top * .42, pitch / 2);
        // A net float hangs from the rope.
        const fx = xs[(seed + 1) % count === 0 ? 1 : (seed + 1) % count], fy = top * .76 + 24;
        body.line('#94714A', 2, line(fx, fy - 20, fx, fy - 8)); body.fill('#A9432F', oval(fx, fy, 10.5)); body.fill('#EB7A55', oval(fx - .8, fy - .8, 9)); body.fill('#FFC9A0', oval(fx - 3.4, fy - 3.8, 3, 2.2, -.6)); body.line('#A9432F', 1.4, bow(fx - 9, fy + 2, fx, fy + 6, fx + 9, fy + 1));
        // Deep ones have a second, lower row of posts on the near side.
        if (w > 104) {
            const near = Math.max(2, Math.round((w - 30) / 38)), gap = (w - 22) / near, row = [];
            for (let i = 0; i < near; i++) { const px = -w / 2 + 11 + gap * (i + .5); row.push(px); post(body, px, 7, top * (.36 + some(seed, i + 30) * .14), Math.min(gap * .82, 33), (some(seed, i + 50) - .5) * 5, POSTS[(i + seed + 2) % 3]); }
            rope(body, row, top * .2, Math.min(gap * .5, 19));
        }
        // Weed and barnacles where the tide reaches.
        const weed = [-w / 2 - 1, 7]; for (let i = 0; i <= count * 2; i++) weed.push(-w / 2 + pitch * i / 2, -10 - some(seed, i + 60) * 13); weed.push(w / 2 + 1, 7);
        foot.fill('#5E7F4C', soft(weed)); weed.forEach((v, i) => { if (i % 2 && i > 2 && i < weed.length - 2) weed[i] = v * .45; }); foot.fill('#7FA05A', soft(weed));
        for (let i = 0; i < count * 2; i++) { const px = -w / 2 + 7 + some(seed, i + 80) * (w - 14), py = -16 - some(seed, i + 90) * 16; foot.fill('#8C7258', oval(px + .6, py + .8, 3.2, 2.6)); foot.fill('#FFF1D2', oval(px, py, 2.5, 2)); }
        foot.fill('#D9BE88', soft([-w / 2 - 13, 9, -w / 2 - 5, -3, -w * .2, -6, w * .1, 0, w * .32, -7, w / 2 + 6, -2, w / 2 + 14, 9, 0, 11]));
        foot.line('#F7E8C0', 2.4, bow(-w / 2 - 4, -1, -w * .26, -7, -w * .02, -1)); foot.line('#F7E8C0', 2.4, bow(w * .14, -1, w * .32, -7, w / 2 + 3, 1));
    }, (ctx, w, h, o) => {
        const t = calm(o), px = (w > 118 ? -.24 : -.12) * w + some(o.seed || 0, 40) * 8 + 3, flap = Math.sin(t * 5 + (o.seed || 0)) * 2.4, y = 3 - h;
        ctx.fillStyle = '#C9503A'; ctx.beginPath(); ctx.moveTo(px, y); ctx.quadraticCurveTo(px + 13, y + 1 + flap, px + 28, y + 9 + flap); ctx.quadraticCurveTo(px + 12, y + 14 - flap * .4, px, y + 18); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#F58A62'; ctx.beginPath(); ctx.moveTo(px, y + .5); ctx.quadraticCurveTo(px + 13, y + 1 + flap, px + 27, y + 8.5 + flap); ctx.quadraticCurveTo(px + 12, y + 9 - flap * .2, px, y + 9); ctx.closePath(); ctx.fill();
    }, 62);

    const starfish = (ink, x, y, r, dark, light) => { const p = [], q = []; for (let i = 0; i < 10; i++) { const a = -1.3 + i * TAU / 10, d = i % 2 ? r * .46 : r * 1.22; p.push(x + Math.cos(a) * d, y + Math.sin(a) * d); q.push(x - r * .08 + Math.cos(a) * d * .72, y - r * .1 + Math.sin(a) * d * .72); } ink.fill(dark, soft(p)); ink.fill(light, soft(q)); };
    // Bare branches that reach up out of a pile.
    const antler = (ink, x, y0, y1, bend, tone) => {
        const h = y0 - y1, stem = bow(x, y0, x - bend * .4, y0 - h * .5, x + bend, y1 + 2);
        const arms = [bow(x - bend * .05, y0 - h * .42, x - bend * .9, y0 - h * .55, x - bend * 1.2, y0 - h * .86), bow(x + bend * .3, y0 - h * .66, x + bend * 1.3, y0 - h * .68, x + bend * 1.9, y0 - h * .92)];
        ink.line(tone[2], 7, stem); for (const arm of arms) ink.line(tone[2], 5, arm); ink.line(tone[0], 4, stem); for (const arm of arms) ink.line(tone[0], 2.4, arm);
    };
    // A stack of sun-bleached driftwood, log ends and long grey-gold trunks.
    stand('driftpile', ({ body, tips, foot }, w, h, seed) => {
        const top = TOP - h, tall = -top, rows = Math.max(3, Math.round(tall / 32)), r = tall / rows / 2 * 1.08, step = (tall - 2 * r) / (rows - 1);
        antler(tips, -w * .2, top + 20, -h + 1, 11, DRIFT[0]); if (w > 110) antler(tips, w * .24, top + 20, -h + 8, -10, DRIFT[1]);
        body.fill('#7B6650', box(-w / 2 + 6, top + 8, w - 12, tall - 6, 16));
        for (let k = 0; k < rows; k++) {
            const y = -r - k * step, inset = k === rows - 1 ? 8 : some(seed, k) * 6;
            if (k % 2 === 0) { // ends, looking out of the pile, no two the same size
                const count = Math.max(2, Math.round((w - 2 * inset) / (r * 2.1))), gap = (w - 2 * inset) / count;
                for (let i = 0; i < count; i++) { const size = Math.min(gap / 2 * 1.08, r * 1.06) * (.84 + some(seed, k * 7 + i) * .2); cut(body, -w / 2 + inset + gap * (i + .5), k ? y + (some(seed, k * 9 + i) - .5) * 5 : -size, size, DRIFT[(i + k + seed) % 3], some(seed, i + k) * TAU); }
            } else { const tilt = (some(seed, k + 3) > .5 ? 1 : -1) * Math.min(6, w * .05), tone = DRIFT[(k + seed) % 3]; bole(body, -w / 2 + r * .95 + inset, y + tilt, w / 2 - r * .95 - inset, y - tilt, r * (.86 + some(seed, k + 15) * .14), tone, 3); const kx = (some(seed, k + 12) - .5) * w * .5;
            body.fill('#A08663', oval(kx, y + 2, r * .34, r * .24)); body.fill('#7B6650', oval(kx, y + 2, r * .18, r * .12)); }
        }
        // Long crooked branches lean against it.
        bough(body, -w * .43, 1, -w * .34, top * .4, -w * .08, top * .78, 6.5, DRIFT[2]); bough(body, -w * .3, top * .36, -w * .36, top * .52, -w * .33, top * .66, 4, DRIFT[2]);
        if (w > 100) { bough(body, w * .43, 2, w * .4, top * .34, w * .14, top * .6, 7, DRIFT[0]); bough(body, w * .33, top * .36, w * .38, top * .5, w * .36, top * .62, 4, DRIFT[0]); }
        starfish(body, w * .16, -r - step * (rows > 3 ? 2 : 1), 11, '#B9502F', '#F08A5B');
        // A ribbon of kelp thrown over one end.
        const kx = w / 2 - 22; for (let i = 0; i < 3; i++) { const drop = 24 + i % 2 * 15; body.line(i % 2 ? '#8FAF57' : '#5F8347', 6 - i * .6, bow(kx - 6 + i * 8, top + 7, kx - 12 + i * 9, top + drop * .6, kx - 5 + i * 7, top + drop)); }
        foot.fill('#D9BE88', soft([-w / 2 - 14, 9, -w / 2 - 4, -5, -w * .24, -3, w * .06, 1, w * .3, -4, w / 2 + 5, -6, w / 2 + 15, 9, 0, 11])); foot.line('#F7E8C0', 2.4, bow(-w / 2 - 4, -2, -w * .3, -6, -w * .1, 0));
    });
    // A small armful of driftwood, for running through.
    stand('driftwood', ({ body, foot }, w, h, seed) => {
        const r = h * .27; body.fill('#7B6650', oval(0, -h * .3, w * .36, h * .26));
        cut(body, -w * .27, -r, r, DRIFT[seed % 3], 1); cut(body, w * .26, -r * .96, r * .96, DRIFT[(seed + 1) % 3], 2.4);
        bole(body, w * .3, -h * .56, w * .42, -h * .94, 4, DRIFT[2], 0); bole(body, w * .36, -h * .74, w * .24, -h * .93, 3, DRIFT[2], 0);
        bole(body, -w * .33, -h * .6, w * .33, -h * .72, h * .16, DRIFT[(seed + 2) % 3], 2);
        foot.fill('#D9BE88', soft([-w / 2 - 6, 7, -w * .36, -4, 0, -1, w * .36, -4, w / 2 + 6, 7]));
    });

    // Crabs: they run to and fro, then stop with their claws up and look at the dog.
    const CRABS = [['#C4492F', '#F07F57', '#FFC79C'], ['#A8324C', '#E65C74', '#FFBCC0'], ['#CB6227', '#F69A52', '#FFDCA6']];
    const crab = (c, tone) => {
        const [dark, mid, lit] = CRABS[tone], fill = (color, path) => { c.fillStyle = color; c.fill(path); }, rule = (color, width, path) => { c.strokeStyle = color; c.lineWidth = width; c.stroke(path); };
        for (const s of [-1, 1]) rule(dark, 4.6, line(s * 8, -32, s * 9.5, -45));
        fill(dark, soft([-27, -25, -21, -39, 0, -43, 21, -39, 27, -25, 17, -9, 0, -5, -17, -9]));
        fill(mid, soft([-26, -26, -20, -39, 0, -42.5, 20, -39, 25, -27, 16, -14, 0, -12, -17, -14]));
        fill(lit, soft([-19, -31, -15, -38, -4, -40.5, 6, -39, 0, -35, -10, -33]));
        fill('#FFE3BF', soft([-15, -14, 0, -19, 15, -14, 9, -6.5, 0, -5, -9, -6.5]));
        for (const [px, py, r] of [[13, -33, 1.8], [18, -28, 1.4], [8, -36.5, 1.3]]) fill(dark, oval(px, py, r));
        rule('#5B2A26', 2.2, bow(-8.5, -24, -2.5, -18.5, 3.5, -24)); // a small smile
        for (const px of [-13, 8]) fill('#FFAE8C', oval(px, -23.5, 2.8, 1.8));
        for (const s of [-1, 1]) { fill(dark, oval(s * 9.5, -47, 7)); fill('#FFFDF4', oval(s * 9.5, -47, 5.8)); fill('#33282C', oval(s * 9.5 - 1.8, -46.4, 3.4)); fill('#FFFFFF', oval(s * 9.5 - 2.9, -47.8, 1.2)); }
    };
    const claw = (c, tone, snap) => {
        const [dark, mid, lit] = CRABS[tone]; Art.ellipse(c, 0, 0, 8.4, 8.8, dark); Art.ellipse(c, -.7, .2, 7, 7.2, mid);
        for (const j of [-1, 1]) { c.save(); c.rotate(j * (.12 + snap)); c.fillStyle = dark; c.beginPath(); c.moveTo(j * 7.8, 0); c.quadraticCurveTo(j * 9, -11, j * 1.8, -14); c.quadraticCurveTo(j * 3.4, -8, j * .4, -3); c.closePath(); c.fill(); c.fillStyle = mid; c.beginPath(); c.moveTo(j * 6.2, -1); c.quadraticCurveTo(j * 7.4, -9.6, j * 2.8, -12.4); c.quadraticCurveTo(j * 4, -7, j * 1.6, -2); c.closePath(); c.fill(); c.restore(); }
        c.save(); c.translate(-2.6, 0); c.rotate(.3); Art.ellipse(c, 0, 0, 2.4, 3.2, lit); c.restore();
    };
    // One crab standing at the origin, about 62 wide and 60 high. `go` scuttles; at rest its
    // claws go up, and with `wave` the right one says hello.
    const onecrab = (ctx, tone, t, go, wave, i = 0) => {
        const dark = CRABS[tone][0], beat = t * 17 + i * 2.1, bob = go ? Math.abs(Math.sin(beat)) * -2.4 : Math.sin(t * 5 + i) * .8;
        ctx.strokeStyle = dark; ctx.lineWidth = 4.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
        for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const swing = go * Math.sin(beat + k * 2.1 + s); ctx.moveTo(s * 17, -17 + k * 2); ctx.lineTo(s * (29 - k * 3.4) + swing * 2, -19 + k * 4 + bob); ctx.lineTo(s * (31.5 - k * 6.5) + swing * 4.5, -1.6 - Math.max(0, go * Math.cos(beat + k * 2.1 + s)) * 4); }
        ctx.stroke(); ctx.save(); ctx.translate(0, bob);
        for (const s of [-1, 1]) { // claws, tucked in on the run and up in the air at rest
            const hello = wave && s > 0, low = go && !hello, open = !go && Math.sin(t * 6 + i * 1.7 + s) > .3, sway = hello ? Math.sin(t * 7) * .34 : 0, cx = s * (go ? 24 : 24.5) + (hello ? 7 + sway * 16 : 0), cy = low ? -27 : hello ? -57 : -42;
            ctx.lineWidth = 5.4; ctx.beginPath(); ctx.moveTo(s * 18, -27); ctx.lineTo(s * (hello ? 32 : 28), low ? -22 : -30); ctx.lineTo(cx, cy + 5); ctx.stroke();
            ctx.save(); ctx.translate(cx, cy); ctx.scale(s * .86, .92); ctx.rotate(low ? -.5 : -.12 + sway); TrailArt.stamp(ctx, `claw${tone}${open}`, -14, -18, 28, 28, c => claw(c, tone, open ? .24 : 0)); ctx.restore();
        }
        TrailArt.stamp(ctx, `crab${tone}`, -30, -57, 60, 54, c => crab(c, tone)); ctx.restore();
    };
    // A cheerful heap of them: a broad row at the bottom, fewer above, and one on top who waves.
    // `heap` works out who stands where, as [x, height, size] from the top down, to fill the dome.
    const heaps = new Map();
    const heap = (w, h) => {
        const key = w * 1000 + h; let all = heaps.get(key); if (all) return all;
        if (h < 84) { const n = Math.max(1, Math.round(w / (h * 1.18))); all = []; for (let i = 0; i < n; i++) all.push([(i - (n - 1) / 2) * w / n, 0, h / 62]); heaps.set(key, all); return all; } // too low to climb: a row
        const k = h / 126, lift = 35 * k, wide = 57 * k; all = [];
        const bottom = Math.max(2, Math.round((w - 4 * k) / wide)), middle = Math.max(1, Math.min(bottom - 1, Math.round(w * .8 / wide)));
        all.push([0, lift * 2, k]);
        for (const [row, n] of [[1, middle], [0, bottom]]) { const span = Math.min(row ? w * .8 - wide * .7 : w - 62 * k, (n - 1) * wide * 1.12); for (let i = 0; i < n; i++) all.push([n > 1 ? -span / 2 + span * i / (n - 1) : 0, lift * row - (row && n > 2 && (i === 0 || i === n - 1) ? 5 * k : 0), k]); }
        if (heaps.size > 40) heaps.clear(); heaps.set(key, all); return all;
    };
    TrailArt.kinds.crabs = (ctx, x, ground, w, h, o) => {
        const t = calm(o), all = heap(w, h), go = o.settled ? 0 : 1, seed = o.seed || 0; ctx.translate(x, ground);
        if (!o.knocked) shadow(ctx, w);
        // On the move the whole heap sways, more the higher you sit.
        all.forEach(([px, up, k], i) => { ctx.save(); ctx.translate(px + go * Math.sin(t * 8.5) * (2 + up * .07), -up); ctx.scale(k, k); onecrab(ctx, (i + seed) % 3, t, up && go ? .35 : go, i === 0, i); ctx.restore(); });
    };

    // ---- The giants: one for each trail, all filling the dome in js/trail-art.js ------------
    // Painted around x = 0 with the ground at 0, 420 wide and 315 high, then kept as a picture.
    const paint = c => {
        const p = { c, fill: (color, path) => { c.fillStyle = color; c.fill(path); return p; }, line: (color, width, path) => { c.strokeStyle = color; c.lineWidth = width; c.stroke(path); return p; },
            grad: (x0, y0, x1, y1, ...stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color)); return g; }, within: path => { c.save(); c.clip(path); return p; }, out: () => { c.restore(); return p; } };
        return p;
    };
    const dome = (x, grow) => TrailArt.dome(x, grow);
    // The dome's outline from x0 to x1, as points, pushed out by `grow`.
    const crest = (x0, x1, grow = 0, n = 24, rough = 0, seed = 1) => { const p = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; p.push(x, dome(x, grow) + (some(seed, i) - .5) * rough); } return p; };
    const SAND = { lit: '#FFE9B4', light: '#F9D28A', mid: '#E9B067', shade: '#C98A4C', deep: '#9A623A', dark: '#6B4230' };
    // A scallop shell, `r` across its fan.
    const scallop = (p, x, y, r, turn, [dark, mid, lit]) => {
        const { c } = p; c.save(); c.translate(x, y); c.rotate(turn); c.fillStyle = dark; c.beginPath(); c.moveTo(0, r * .72); for (let i = 0; i <= 6; i++) { const a = Math.PI * (1.12 + i * .127), b = a + .2; c.quadraticCurveTo(Math.cos(a) * r * 1.13, Math.sin(a) * r * 1.13, Math.cos(b) * r, Math.sin(b) * r); } c.closePath(); c.fill();
        c.fillStyle = mid; c.beginPath(); c.moveTo(0, r * .6); for (let i = 0; i <= 6; i++) { const a = Math.PI * (1.12 + i * .127), b = a + .2; c.quadraticCurveTo(Math.cos(a) * r * .97, Math.sin(a) * r * .97, Math.cos(b) * r * .86, Math.sin(b) * r * .86); } c.closePath(); c.fill();
        c.strokeStyle = lit; c.lineWidth = r * .1; c.lineCap = 'round'; for (const a of [-1, -.55, 0, .55, 1]) { c.beginPath(); c.moveTo(0, r * .42); c.lineTo(Math.sin(a) * r * .72, -Math.cos(a) * r * .74); c.stroke(); } c.fillStyle = dark; c.fillRect(-r * .28, r * .56, r * .56, r * .2); c.restore();
    };
    const SHELLS = [['#C7697C', '#F7A9B0', '#FFE3DE'], ['#B98A5E', '#FFF3DC', '#E9C79A'], ['#8A6BB0', '#C9B2E8', '#F4EAFF']];
    // The proudest castle on the beach: a hill of wet sand with towers all the way up.
    TrailArt.kinds.sandcastle = (ctx, x, ground, w, h, o) => TrailArt.giant(ctx, 'sandcastle', x, ground, w, h, o, (c, even) => {
        const p = paint(c), { fill, line: rule, grad } = p;
        // One bucketful: a tower a little narrower at the top, teeth round its rim.
        const tower = (cx, half, top, foot, teeth, seed) => {
            const t = half * .88, side = grad(cx - half, 0, cx + half, 0, SAND.lit, SAND.light, SAND.mid, SAND.shade);
            fill(SAND.deep, poly(cx + t * .3, top, cx + t + 7, top + 16, cx + half + 9, foot, cx + half * .3, foot)); // its shade on the wall behind
            fill(side, poly(cx - half, foot, cx - t, top, cx + t, top, cx + half, foot));
            const n = teeth * 2 - 1, wide = t * 2.24 / n; // battlements
            for (let i = 0; i < n; i += 2) { const px = cx - t * 1.12 + i * wide; fill(grad(cx - half, 0, cx + half, 0, SAND.lit, SAND.light, SAND.mid, SAND.shade), box(px, top - 13, wide, 18, [3, 3, 0, 0])); rule('#FFF6D6', 2.6, line(px + 2.5, top - 11.6, px + wide - 2.5, top - 11.6)); }
            fill(side, box(cx - t * 1.12, top - 1, t * 2.24, 13, 4)); rule(SAND.deep, 2.4, line(cx - t * .98, top + 13.6, cx + t * .98, top + 13.6)); rule('#FFF6D6', 2.4, line(cx - t * 1.06, top + 1, cx + t * .5, top + 1));
            for (let i = 0; i < 5; i++) { const y = top + 26 + (foot - top - 34) * some(seed, i), px = cx - half * .7 + half * 1.4 * some(seed, i + 9); rule(i % 2 ? SAND.shade : SAND.lit, 2.4, line(px, y, px + 6 + 6 * some(seed, i + 19), y + 1)); }
        };
        const window_ = (x, y, wide, tall) => { const arch = g => { const path = new Path2D(); path.moveTo(x - wide - g, y); path.lineTo(x - wide - g, y - tall + wide); path.arc(x, y - tall + wide, wide + g, Math.PI, 0); path.lineTo(x + wide + g, y); path.closePath(); return path; }; fill(SAND.lit, arch(3)); fill(SAND.dark, arch(0)); };
        // The hill it stands on fills the whole dome.
        const hill = poly(-212, 6, ...crest(-209, 209, -3, 40, 5, 7), 212, 6); fill(grad(-200, -140, 200, 0, '#FBDC9C', SAND.mid, '#B9794A'), hill); p.within(hill);
        for (let i = 0; i < 46; i++) { const px = (some(3, i) * 2 - 1) * 200, y = dome(px) * some(4, i); rule(i % 3 ? '#D79C5A' : '#FFE9B4', 2.4, line(px, y, px + 5 + 7 * some(5, i), y + (px > 0 ? 3 : -3))); }
        p.out();
        // Walls climb from tower to tower with their teeth following the slope.
        const wall = (x0, y0, x1, y1, foot) => {
            fill(grad(x0, 0, x1, 0, '#F9D692', '#E3AA63'), poly(x0, foot, x0, y0, x1, y1, x1, foot)); const n = Math.round(Math.abs(x1 - x0) / 13);
            for (let i = 0; i < n; i += 2) { const a = (i + .15) / n, b = (i + 1.05) / n, ya = y0 + (y1 - y0) * a, yb = y0 + (y1 - y0) * b; fill('#F9D692', poly(x0 + (x1 - x0) * a, ya + 2, x0 + (x1 - x0) * a, ya - 10, x0 + (x1 - x0) * b, yb - 10, x0 + (x1 - x0) * b, yb + 2)); }
            rule('#FFF1C8', 3, line(x0, y0 + 1, x1, y1 + 1)); rule(SAND.shade, 2.6, line(x0, y0 + 12, x1, y1 + 12));
        };
        tower(0, 47, -302, -120, 5, 1);
        window_(-17, -246, 6.5, 24); window_(17, -246, 6.5, 24); window_(0, -204, 7.5, 28);
        wall(-110, -190, -40, -246, -110); wall(40, -246, 110, -190, -110);
        tower(-87, 30, -219, -80, 4, 2); tower(88, 30, -219, -80, 4, 3);
        window_(-88, -174, 7, 27); window_(88, -174, 7, 27);
        // The middle wall, with the gate in it.
        fill(grad(-120, 0, 120, 0, '#FFE3A4', '#F2C077', '#D79A56'), poly(-122, 4, -112, -128, 112, -128, 122, 4)); for (let i = 0; i < 9; i++) { const px = -106 + i * 24.4; fill(i < 5 ? '#FFE3A4' : '#EDB76E', box(px, -141, 15.5, 16, [3, 3, 0, 0])); rule('#FFF6D6', 2.4, line(px + 2.5, -139.6, px + 13, -139.6)); } rule('#FFF1C8', 3, line(-110, -126.6, 110, -126.6)); rule(SAND.shade, 3, line(-108, -114, 109, -114));
        tower(-147, 28, -121, 4, 3, 4); tower(148, 28, -121, 4, 3, 5); window_(-148, -70, 6.5, 25); window_(148, -70, 6.5, 25);
        // Low outer mounds, patted by hand, keep the foot of the hill as wide as it is solid.
        for (const s of [-1, 1]) { fill(s < 0 ? grad(-214, 0, -164, 0, SAND.lit, SAND.light) : grad(164, 0, 214, 0, SAND.mid, SAND.shade), soft([s * 216, 7, s * 210, -16, s * 200, -42, s * 186, -58, s * 172, -46, s * 164, 7])); }
        const gate = g => { const path = new Path2D(); path.moveTo(-31 - g, 6); path.lineTo(-31 - g, -52); path.arc(0, -52, 31 + g, Math.PI, 0); path.lineTo(31 + g, 6); path.closePath(); return path; };
        fill(SAND.shade, gate(13)); fill(SAND.dark, gate(0)); fill('#4A2E26', gate(-7));
        for (let i = 0; i < 9; i++) { const a = Math.PI * (1 + i / 8), px = Math.cos(a) * 38, y = -52 + Math.sin(a) * 38; fill('#8C6B55', oval(px + 1, y + 1.4, 8, 6.4, a + 1.57)); fill(['#F4EBDA', '#CFC3B4', '#E9D3BE'][i % 3], oval(px, y, 7.2, 5.6, a + 1.57)); } // pebbles round the arch
        for (const y of [-34, -14]) for (const s of [-1, 1]) { fill('#8C6B55', oval(s * 38 + 1, y + 1.4, 6.6, 7.6)); fill(y > -20 ? '#E9D3BE' : '#CFC3B4', oval(s * 38, y, 5.8, 6.8)); }
        // A row of shells, one starfish, and a line of drips down the walls.
        for (const [px, y, r, turn, k] of [[-80, -88, 13, -.1, 0], [80, -88, 13, .1, 0], [0, -103, 11, 0, 1], [-149, -36, 11, .1, 1], [149, -36, 11, -.1, 2], [0, -276, 10, 0, 0], [98, -150, 10, 0, 1], [-190, -26, 10, -.3, 2], [191, -26, 10, .3, 0]]) even(px, y, () => scallop(p, 0, 0, r, turn, SHELLS[k]));
        even(-80, -44, () => starfish(p, 0, 0, 17, '#B9502F', '#F08A5B')); even(82, -42, () => { for (const [d, r] of [[0, 13], [9, 9.6], [17, 6.6], [23, 4]]) { fill('#A9743F', oval(-9 + d, d * .32, r, r * .94)); fill('#FFE7C6', oval(-10 + d, -1 + d * .32, r * .8, r * .76)); } });
        // The moat, dug round the front and filled one bucket at a time.
        fill('#C98A4C', soft([-232, 14, -214, 2, -120, 6, 0, 10, 120, 6, 214, 2, 232, 14, 120, 26, 0, 29, -120, 26])); fill('#2F9BAE', soft([-222, 14, -206, 6, -120, 10, 0, 14, 120, 10, 206, 6, 222, 14, 118, 22, 0, 25, -118, 22])); fill('#7FD8D2', soft([-212, 12, -190, 8, -110, 11, -30, 15, -60, 18, -130, 17]));
        rule('#EFFFF6', 2.8, bow(-190, 13, -110, 15, -40, 19)); rule('#EFFFF6', 2.8, bow(60, 18, 120, 16, 186, 12));
        fill('#8E5637', poly(-30, 4, 30, 4, 38, 30, -38, 30)); fill('#D9A26C', poly(-28, 4, 28, 4, 35, 26, -35, 26)); for (const t of [.25, .5, .75]) rule('#8E5637', 2.2, line(-28 - 7 * t, 4 + 22 * t, 28 + 7 * t, 4 + 22 * t)); // a drawbridge of driftwood
        // Bucket and spade, still where they were dropped.
        even(-196, 2, () => { p.c.rotate(-.1); fill('#2F6FA8', poly(-15, -30, 17, -30, 12, 6, -10, 6)); fill('#5BB4E8', poly(-13, -30, 6, -30, 4, 6, -9, 6)); fill('#1F4F7F', oval(1, -30, 16, 5)); fill('#FFD66E', oval(0, -14, 5, 5)); rule('#F4EBDA', 2.6, bow(-14, -30, 1, -50, 16, -30)); });
        even(200, 4, () => { p.c.rotate(.3); rule('#A92E3A', 8, line(0, -26, 0, -52)); rule('#F0604D', 4.6, line(-1, -26, -1, -52)); rule('#A92E3A', 7, line(-8, -54, 8, -54)); rule('#F0604D', 4, line(-8, -55, 7, -55)); fill('#A92E3A', soft([-11, -28, 11, -28, 11, -6, 0, 6, -11, -6])); fill('#F0604D', soft([-9, -26, 7, -26, 7, -8, 0, 1, -9, -8])); });
    }, (c, even, shake) => {
        // Paper flags on every tower, the tallest with a paw, and the crab who lives here.
        const t = calm(o);
        for (const [px, y, s, k] of [[-147, -131, .62, 0], [148, -131, .62, 1], [-87, -229, .74, 1], [88, -229, .74, 0]]) even(px, y, () => { const [dark, lit] = k ? ['#1F7F8E', '#46C0C4'] : ['#D98A1E', '#FFC94A'], flap = Math.sin(t * 4 + px) * 2.6; c.strokeStyle = '#8C6A49'; c.lineWidth = 4.4; c.beginPath(); c.moveTo(0, 6); c.lineTo(0, -50); c.stroke(); c.fillStyle = dark; c.beginPath(); c.moveTo(1, -50); c.quadraticCurveTo(18, -48 + flap, 38, -36 + flap); c.quadraticCurveTo(18, -30 + flap * .4, 1, -23); c.fill(); c.fillStyle = lit; c.beginPath(); c.moveTo(1, -49); c.quadraticCurveTo(18, -47 + flap, 36, -37 + flap); c.quadraticCurveTo(18, -37 + flap * .4, 1, -33); c.fill(); }, s);
        even(0, -308, () => { c.rotate(shake * .1); TrailArt.banner(c, 58, t, o.quiet, ['#B23A33', '#F0604D', '#FF9A7C']); }, .95);
        even(-46, -139, () => { c.scale(.74, .74); if (!o.quiet) c.translate(0, Math.abs(Math.sin(t * 2.4)) * -3); onecrab(c, 1, t, 0, true); crowned(c); });
    });

    // An oak that came down long ago. What is left has a doorway, a garden and one tenant.
    TrailArt.kinds.oldoak = (ctx, x, ground, w, h, o) => TrailArt.giant(ctx, 'oldoak', x, ground, w, h, o, (c, even) => {
        const p = paint(c), { fill, line: rule, grad } = p, half = y => 210 * Math.sqrt(Math.max(0, 1 + y / 315)), TOPS = -286;
        // Pale splinters where the trunk broke, and the first green twigs of a new tree.
        const jag = [-62, TOPS + 14]; for (let i = 0; i <= 14; i++) jag.push(-60 + i * 8.6, i % 2 ? -302 - 32 * some(6, i) : TOPS - 6); jag.push(62, TOPS + 14); fill('#C4945F', poly(...jag)); fill('#F7E0B2', poly(...jag.map((v, i) => i % 2 ? v + 4 : v - 2.4)));
        // Bark, spreading into roots.
        const skin = [-228, 9, -214, -12]; for (let i = 0; i <= 26; i++) { const y = -34 + (TOPS + 34) * i / 26; skin.push(-half(y) + (some(2, i) - .5) * 7, y); } for (let i = 26; i >= 0; i--) { const y = -34 + (TOPS + 34) * i / 26; skin.push(half(y) + (some(3, i) - .5) * 7, y); } skin.push(214, -12, 230, 9, 150, 5, 108, 12, 60, 4, -58, 5, -112, 12, -160, 5);
        const bark = soft(skin); fill(grad(-200, -90, 200, 0, '#C08E60', '#9A6B48', '#7C5439', '#54382A'), bark); p.within(bark);
        for (let i = 0; i < 25; i++) { // ridges run from the crown out to the roots
            const f = -1 + 2 * (i + .5) / 25 + (some(8, i) - .5) * .05, from = -8 - 40 * some(9, i), to = -150 - 140 * some(10, i), path = g => { const q = new Path2D(); for (let k = 0; k <= 12; k++) { const y = from + (to - from) * k / 12, px = f * half(y) + Math.sin(y * .05 + i) * 3 + g; if (k) q.lineTo(px, y); else q.moveTo(px, y); } return q; };
            rule('#4B3226', 5.4, path(0)); rule(f < -.35 ? '#D9AA78' : f < .3 ? '#B07F57' : '#8A5F42', 3, path(5));
        }
        for (const f of [-.78, -.46, .44, .76]) fill('#4B3226', soft([f * 206 - 14, 14, f * 200 - 6, -14, f * 194, -42, f * 200 + 9, -14, f * 206 + 18, 14])); // the hollows between the roots
        p.out();
        fill('#6C4A36', oval(0, TOPS, 63, 14)); fill('#F3D9A8', oval(-1, TOPS - 2, 57, 11)); for (const k of [.68, .4, .16]) rule('#C4945F', 2.2, oval(-1, TOPS - 2, 57 * k, 11 * k));
        // The doorway: a lip of healed wood round the dark, and a flat stone to stand on.
        const door = g => { const q = new Path2D(); q.moveTo(-39 - g, 8); q.bezierCurveTo(-45 - g, -40, -44 - g, -112 - g, -4, -116 - g); q.bezierCurveTo(38 + g, -112 - g, 42 + g, -40, 38 + g, 8); q.closePath(); return q; };
        fill('#4B3226', door(17)); fill('#B98458', door(13)); fill('#E2B27C', door(9)); fill('#A06F4A', door(3)); fill('#2C1C1A', door(-3)); p.within(door(-3)); fill('#46302A', soft([-40, 12, -44, -60, -30, -100, -18, -60, -22, 12])); fill('#3A2622', oval(6, 8, 46, 20)); p.out();
        fill('#6F6A5C', soft([-50, 13, -44, -1, 0, -4, 44, -1, 50, 13, 0, 18])); fill('#D4C9AA', soft([-46, 9, -40, -2, 0, -5, 40, -2, 46, 9, 0, 13]));
        // Upstairs, a round hollow with an owl fast asleep in it.
        even(3, -196, () => {
            fill('#4B3226', oval(1, 2, 63, 61)); fill('#C08E60', oval(-1, 0, 59, 57)); fill('#E2B27C', oval(-1, -1, 55, 53)); fill('#8E6243', oval(1, 1, 50, 48)); fill('#2C1C1A', oval(2, 2, 47, 45));
            p.within(oval(2, 2, 47, 60));
            fill('#8A5A3C', soft([-37, 56, -40, 8, -30, -22, 0, -31, 32, -22, 42, 8, 39, 56])); fill('#C08A58', soft([-35, 56, -38, 8, -29, -21, -2, -29, 26, -21, 33, 8, 30, 56]));
            fill('#F6E3BE', soft([-22, 60, -24, 24, 0, 14, 24, 24, 22, 60])); for (const [px, y] of [[-12, 28], [0, 26], [12, 28], [-6, 37], [6, 37]]) rule('#C08A58', 3, line(px - 4, y, px, y + 4.5, px + 4, y));
            for (const e of [-1, 1]) { fill('#8A5A3C', soft([e * 38, 50, e * 41, 14, e * 33, 2, e * 25, 20, e * 27, 50])); rule('#6B422C', 2.4, bow(e * 36, 18, e * 34, 32, e * 32, 46)); }
            for (const e of [-1, 1]) { fill('#8A5A3C', oval(e * 15, -3, 19, 18)); fill('#FFF1D2', oval(e * 14.6, -3.6, 16.6, 15.6)); }
            for (const e of [-1, 1]) { rule('#4B3226', 4.4, bow(e * 15 - 9, -4, e * 15, 6, e * 15 + 9, -4)); rule('#4B3226', 2.4, line(e * 15 + e * 8, -2, e * 15 + e * 12, 1)); fill('#FFB9A0', oval(e * 23, 6, 4.4, 2.8)); }
            fill('#C96F2C', poly(-6, 1, 6, 1, 0, 13)); fill('#F6A84B', poly(-5, 0, 3, 0, -1, 9));
            p.out();
            // An acorn cup makes a good nightcap.
            fill('#5F3E29', soft([-29, -17, -26, -34, 0, -45, 27, -34, 30, -17, 0, -12])); fill('#9A6B40', soft([-27, -19, -24, -34, 0, -43, 21, -34, 24, -20, 0, -15])); for (const [px, y] of [[-15, -24], [-4, -22], [7, -23], [-10, -32], [2, -32], [13, -30]]) rule('#C99A60', 2.6, bow(px - 4, y - 2, px, y + 3, px + 4, y - 2)); rule('#5F3E29', 6, line(3, -42, 9, -54)); rule('#9A6B40', 2.6, line(2.4, -43, 8, -53));
        });
        // Moss: over the crown, down the lit shoulder and along the roots.
        const pad = (points, dx = 0, dy = 0) => { fill(LEAF[0], soft(points.map((v, i) => i % 2 ? v + 6 : v + 2))); fill(LEAF[1], soft(points)); fill(LEAF[2], soft(points.map((v, i) => i % 2 ? (v - points[1]) * .62 + points[1] - 1 : (v - points[0]) * .9 + points[0] + dx))); };
        pad([-70, -280, -46, -300, -8, -303, 24, -299, 60, -290, 70, -276, 54, -262, 40, -274, 22, -258, 8, -276, -12, -256, -26, -272, -44, -240, -58, -262, -76, -228, -86, -252]);
        pad([-128, -206, -104, -246, -88, -252, -92, -214, -104, -190, -108, -160, -122, -178, -132, -138, -150, -160]);
        pad([-196, -60, -176, -104, -160, -112, -160, -74, -150, -50, -168, -58, -176, -28, -190, -40]); pad([140, -112, 160, -120, 182, -84, 192, -50, 178, -58, 168, -30, 156, -66, 146, -58]);
        for (const [x0, y, x1] of [[-56, -299, -14], [-124, -204, -102], [-186, -74, -168]]) rule(LEAF[3], 4, bow(x0, y + 6, (x0 + x1) / 2, y - 6, x1, y));
        // Shelves of fungus climb the shady side like stairs.
        for (const [px, y, rr] of [[118, -176, 30], [142, -134, 27], [104, -128, 20]]) { fill('#8A4527', soft([px - rr, y + 5, px, y - rr * .5, px + rr, y + 4, px + rr * .5, y + 13, px - rr * .5, y + 13])); fill('#F0904E', soft([px - rr * .95, y + 1, px, y - rr * .54, px + rr * .95, y, px, y + 5])); fill('#FFC27E', soft([px - rr * .75, y - 1, px - rr * .1, y - rr * .5, px + rr * .5, y - 3, px, y])); rule('#FFE9C4', 3, line(px - rr * .62, y + 6, px + rr * .62, y + 5.4)); }
        // Toadstools and ferns at the door.
        const stool = (px, tall, rr, lean = 0) => { rule('#C9AE84', rr * .62, bow(px, 6, px, -tall * .5, px + lean, -tall)); rule('#FFF1D6', rr * .42, bow(px - 1, 6, px - 1, -tall * .5, px + lean - 1, -tall)); const X = px + lean; fill('#8F2F2F', soft([X - rr, -tall + 5, X - rr * .84, -tall - rr * .6, X, -tall - rr * 1.02, X + rr * .88, -tall - rr * .56, X + rr, -tall + 5, X, -tall + 9])); fill('#E8503F', soft([X - rr * .92, -tall + 2, X - rr * .76, -tall - rr * .58, X - 1, -tall - rr * .96, X + rr * .7, -tall - rr * .5, X + rr * .78, -tall + 1, X, -tall + 4])); fill('#FF8A66', soft([X - rr * .74, -tall - rr * .2, X - rr * .52, -tall - rr * .66, X - rr * .06, -tall - rr * .86, X - rr * .3, -tall - rr * .4])); for (const [dx, dy, k] of [[-.4, -.3, .17], [.12, -.62, .15], [.44, -.2, .14], [0, -.08, .11]]) fill('#FFF6E3', oval(X + dx * rr, -tall + dy * rr, k * rr * 1.2, k * rr * .9)); };
        stool(-108, 62, 34, -6); stool(-72, 34, 23, 4); stool(96, 38, 25, 5); stool(126, 20, 16, 2);
        for (const [px, size, lean] of [[-176, 62, -1], [-150, 44, 1], [172, 64, 1], [150, 42, -1]]) fern(p, px, 6, size, lean);
        for (const [x0, x1] of [[-232, -140], [128, 234]]) { fill(LEAF[0], soft([x0, 11, x0 + 14, -5, (x0 + x1) / 2, -8, x1 - 10, -3, x1, 11])); fill(LEAF[2], soft([x0 + 6, 6, x0 + 18, -5, (x0 + x1) / 2, -8, x1 - 22, -2, (x0 + x1) / 2, 3])); }
    }, (c, even, shake) => {
        // One green twig on the crown, and the sound of somebody sleeping.
        const t = calm(o), leaf = (px, y, turn, k) => { c.save(); c.translate(px, y); c.rotate(turn); c.fillStyle = k ? '#729B44' : '#9DC057'; c.beginPath(); c.moveTo(0, 0); for (const [a, b, d, e] of [[-9, -5, -7, -11], [-13, -15, -8, -21], [-10, -29, 0, -33], [10, -29, 8, -21], [13, -15, 7, -11], [9, -5, 0, 0]]) c.quadraticCurveTo(a, b, d, e); c.fill(); c.strokeStyle = k ? '#A9C95F' : '#D9EC92'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -2); c.lineTo(0, -25); c.stroke(); c.restore(); };
        even(34, -290, () => { c.rotate(Math.sin(t * 1.6) * .05 + shake * .16); c.strokeStyle = '#583B2C'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 8); c.quadraticCurveTo(2, -20, 16, -40); c.stroke(); leaf(3, -14, -1.1, 1); leaf(7, -24, 1.2, 0); leaf(15, -38, -.3, 0); leaf(16, -38, .75, 1); });
        for (let i = 0; i < 3; i++) { const q = o.quiet ? .25 + i * .27 : (t * .26 + i / 3) % 1, s = 6 + q * 9, fade = Math.min(1, q * 6, (1 - q) * 4); if (fade < .1) continue; even(48 + q * 44 + Math.sin(q * 7) * 6, -226 - q * 92, () => { c.globalAlpha = fade; c.rotate(-.14); for (const [color, wide] of [['#4B3226', s * .62], ['#FFF6E0', s * .3]]) { c.strokeStyle = color; c.lineWidth = wide; c.beginPath(); c.moveTo(-s, -s); c.lineTo(s, -s); c.lineTo(-s, s); c.lineTo(s, s); c.stroke(); } }); }
        if (!o.quiet) for (let i = 0; i < 3; i++) { const blink = Math.sin(t * 2.2 + i * 2.1); if (blink > 0) even(-16 + i * 15 + Math.sin(t * .9 + i) * 5, -30 - i * 22 + Math.sin(t * 1.3 + i * 2) * 6, () => Art.ellipse(c, 0, 0, 3.4 * blink, 3.4 * blink, '#FFE98A')); }
    });

    // ---- Gaps -----------------------------------------------------------------------------
    // A gap is a cut right across the trail. It opens at the far side of the path and runs
    // down towards the player, so it reads as a hole in the ground and never as a box on it.
    // `bend` lets the whole cut wander to one side as it comes nearer.
    const DEEP = [0, 14, 34, 62, 100, 190, 420, 1500];
    const drift = (d, bend) => bend * 190 * Math.sin(Math.min(1, d / 190) * Math.PI / 2), splay = d => Math.min(d, 190) * .16;
    const banks = (w, seed, rough, inset, top, bend = 0) => {
        const p = [inset, top]; DEEP.forEach((d, i) => { if (d >= top) p.push(inset - splay(d) + drift(d, bend) + (some(seed, i) - .5) * rough * (i ? 1 : .3), d); });
        for (let i = DEEP.length - 1; i >= 0; i--) { const d = DEEP[i]; if (d >= top) p.push(w - inset + splay(d) + drift(d, bend) + (some(seed, i + 20) - .5) * rough * (i ? 1 : .3), d); }
        p.push(w - inset, top); return p;
    };
    const glints = (ctx, w, t, color, from = 20, seed = 0) => {
        // Short strokes that slide a little and fade at each end of the slide.
        const right = Math.min(w, 2600), near = Math.min(26, Math.max(4, Math.round(right / 58))), count = near + Math.min(10, near); // the later ones show on tall screens only
        ctx.strokeStyle = color; ctx.lineWidth = 2.6; ctx.beginPath();
        for (let i = 0; i < count; i++) {
            const row = i % 4, y = i < near ? from + row * 17 + (i % 3) * 3 : 110 + ((i - near) * 83) % 230, slide = (t * (.16 + row * .02) + some(seed, i)) % 1, long = (9 + row * 5) * Math.sin(slide * Math.PI);
            const px = 26 + (right - 52) * (i < near ? (i + .5) / near : some(seed, i + 30)) + (slide - .5) * 34; if (long < 2) continue;
            ctx.moveTo(px - long, y); ctx.quadraticCurveTo(px, y - 2.6, px + long, y);
        }
        ctx.stroke();
    };
    // The sea comes in across the sand, with foam on both banks.
    TrailArt.gaps.tide = (ctx, x0, x1, ground, o) => {
        const w = x1 - x0, t = calm(o), seed = o.seed || 0;
        const made = keep(ctx, 'tide', w, 0, seed, ({ body, tips, foot }) => {
            body.fill(body.grad(0, -6, 0, 120, '#B8935E', '#A98452', '#9C784A'), soft(banks(w, seed, 5, -3, -5)));
            body.fill(body.grad(0, -6, 0, 110, '#7CC4BC', '#58B4B3', '#43A3A9'), soft(banks(w, seed, 6, 6, -8)));
            body.fill(body.grad(0, -8, 0, 90, '#74BEB9', '#3795A1', '#2A8495'), soft(banks(w, seed + 3, 14, Math.min(44, w * .15), -9)));
            body.fill(body.grad(0, -8, 0, 84, '#6AB8B5', '#2F8798', '#1F6C82'), soft(banks(w, seed + 7, 26, Math.min(96, w * .27), -9)));
            tips.line('#FFF3D0', 3.6, bow(-24, -3, -8, -5, -1, 2)); tips.line('#FFF3D0', 3.6, bow(w + 24, -3, w + 8, -5, w + 1, 2));
            // Foam along one bank; the other is its mirror.
            const lace = (reach, k0) => { const p = [-6, -6]; p.push(reach - 2, -6); for (let k = 0; k < 64; k++) { const y = 4 + k * 13; p.push(reach + (k % 2 ? 5 : -3) + some(k0, k) * 5 - splay(y), y); } for (let k = 63; k >= 0; k -= 2) p.push(1 - splay(4 + k * 13), 4 + k * 13); return soft(p); };
            foot.fill('#A6E0D6', lace(19, seed)); foot.fill('#FFFFF6', lace(10, seed + 1));
            for (let k = 0; k < 7; k++) foot.fill('#EAFBF3', oval(21 + some(seed, k + 60) * 14 - k * 3, 6 + k * 17, 3.4 - some(seed, k) * 1.6, 1.8));
        });
        ctx.translate(x0, ground); made.body.draw(ctx); glints(ctx, w, t, '#C9F2E6', 18, seed);
        const breath = Math.sin(t * 1.5 + seed) * 3; // foam draws in and out
        ctx.save(); ctx.translate(breath, 0); made.foot.draw(ctx); ctx.restore();
        if (x1 < 2700) { ctx.save(); ctx.translate(w - breath, 0); ctx.scale(-1, 1); made.foot.draw(ctx); ctx.restore(); }
        made.tips.draw(ctx);
    };
    // A clear forest brook between grassy banks.
    TrailArt.gaps.brook = (ctx, x0, x1, ground, o) => {
        const w = x1 - x0, t = calm(o), seed = o.seed || 0, bend = seed % 2 ? .2 : -.2;
        const made = keep(ctx, 'brook', w, 0, seed, ({ body, tips }) => {
            body.fill(body.grad(0, -5, 0, 110, '#54402F', '#634936', '#735640'), soft(banks(w, seed, 9, -2, -6, bend)));
            body.fill(body.grad(0, 8, 0, 90, '#A5DDD0', '#5DB9B9', '#3A9BA6'), soft(banks(w, seed + 1, 9, 6, 9, bend)));
            body.fill(body.grad(0, 8, 0, 84, '#97D7CC', '#3E9CA7', '#2A7F92'), soft(banks(w, seed + 4, 14, Math.min(38, w * .15), 9, bend)));
            body.fill(body.grad(0, 8, 0, 80, '#8CD0C7', '#318A9A', '#216F84'), soft(banks(w, seed + 8, 24, Math.min(84, w * .27), 9, bend)));
            // The far bank stands lower than the path, so the trail is plainly broken here.
            const parts = Math.max(5, Math.round(w / 34)), shade = [2, 1, w - 2, 1]; for (let i = parts; i >= 0; i--) shade.push(w * i / parts, 8 + some(seed, i + 30) * (i % 2 ? 7 : 2));
            body.fill('#4C7867', poly(1, -9, w - 1, -9, w - 1, 6, 1, 6)); body.fill('#4F4031', soft(shade));
            const turf = [4, 0]; for (let i = 0; i <= parts; i++) turf.push(w * (i + .5) / (parts + 1), 1 + some(seed, i + 50) * 3); turf.push(w - 4, 0); body.line('#557A55', 4, run(turf, false));
            for (let i = 0; i < 54; i++) { const side = i % 2, y = 18 + i * 9 + Math.max(0, i - 8) * 5, px = (side ? w - 5 + y * .14 - some(seed, i) * 9 : 5 - y * .14 + some(seed, i) * 9) + drift(y, bend), r = 5 + some(seed, i + 9) * 5; body.fill('#6F6A5C', oval(px + 1, y + 2, r, r * .62)); body.fill(i % 3 ? '#B9B097' : '#D4C9AA', oval(px, y, r * .92, r * .52)); }
            if (w > 270) { // one lily, for company
                const lx = w * .62; for (const [dx, dy, r] of [[0, 40, 17], [25, 47, 12], [-22, 50, 10]]) { body.fill('#2F7F6C', oval(lx + dx, dy + 2, r, r * .36)); body.fill('#8FC05E', oval(lx + dx, dy, r, r * .34)); }
                for (const [dx, dy] of [[-6, -1], [6, -1], [-3, -5], [3, -5], [0, 0]]) body.fill(dy < -2 ? '#FFE3E2' : '#F7B3BE', oval(lx + 2 + dx, 36 + dy, 5, 3.6, dx * .12)); body.fill('#FFD66E', oval(lx + 2, 33, 2.6, 2));
            }
            for (const side of [0, 1]) { // grass hangs over each edge
                const at = side ? w : 0, out = side ? -1 : 1;
                tips.fill('#6E8E4B', soft([at - out * 34, 3, at - out * 26, -6, at - out * 6, -7, at + out * 7, -2, at + out * 5, 13, at - out * 3, 12, at - out * 9, 21, at - out * 14, 9, at - out * 24, 10]));
                tips.fill('#A5C466', soft([at - out * 32, 0, at - out * 24, -7, at - out * 6, -8, at + out * 6, -3, at + out * 1, 4, at - out * 12, 2, at - out * 22, 5]));
                const big = side === seed % 2; tuft(tips, at - out * 9, -3, big ? 25 : 14, ['#7FA14F', '#B9D272', '#94B558'], big ? 6 : 4, out * 5); if (big) tuft(tips, at - out * 25, -2, 15, ['#94B558', '#7FA14F'], 4, out * 3);
                else for (const [dx, dy] of [[-15, -3], [-24, 0], [-5, 0]]) { tips.fill('#FFF6E0', oval(at + out * dx, dy - 7, 3.4)); tips.fill('#F2B84B', oval(at + out * dx, dy - 7, 1.5)); }
            }
        });
        ctx.translate(x0, ground); made.body.draw(ctx); glints(ctx, w, t, '#E4FBF0', 24, seed); made.tips.draw(ctx);
    };
    // A crack in the ground with the ridge's warmth deep inside it.
    TrailArt.gaps.fissure = (ctx, x0, x1, ground, o) => {
        const w = x1 - x0, t = calm(o), seed = o.seed || 0, bend = seed % 2 ? .24 : -.24;
        const made = keep(ctx, 'fissure', w, 0, seed, ({ body, tips }) => {
            // Shelf under shelf of rock, each one warmer, down to the light. It runs on toward the
            // player and off the bottom of the tallest screen, as every other gap does.
            const LOW = [0, 14, 34, 62, 100, 150, 205, 268, 340, 420, 510, 610, 720, 860], roam = d => Math.max(0, d - 150) * .16 * Math.sin(d * .0085 + seed) * Math.min(1, w / 260);
            const shelf = (k0, inset, top, rough, wild, ...tones) => {
                const p = [], a = inset * (.7 + some(k0, 60) * .7), b = w - inset * (.7 + some(k0, 61) * .7), n = Math.max(3, Math.round((b - a) / 52)), side = (x, out, i) => { const d = LOW[i]; p.push(x + out * splay(d) + (some(k0, i + (out > 0 ? 20 : 0)) - .5) * wild * (d > 110 ? 1.9 : 1) + drift(d, bend) + roam(d), d); };
                for (let i = 0; i <= n; i++) p.push(a + (b - a) * (i + (i && i < n ? (some(k0, i + 70) - .5) * .7 : 0)) / n, top + (i && i < n ? some(k0, i + 40) * rough : rough));
                for (let i = 0; i < LOW.length; i++) if (LOW[i] > top + rough + 4) side(b, 1, i);
                for (let i = LOW.length - 1; i >= 0; i--) if (LOW[i] > top + rough + 4) side(a, -1, i);
                return [body.grad(0, top, 0, 860, ...tones), run(p, true)];
            };
            const d = Math.min(1, w / 300);
            // Hairline cracks run out into the trail on both sides.
            for (const side of [0, 1]) for (let k = 0; k < 2; k++) {
                const at = side ? w : 0, out = side ? -1 : 1, y = 30 + k * 34 + side * 9 + some(seed, k + side * 5 + 120) * 9, x = at - out * splay(y) + drift(y, bend) + out * 16, far = 40 + some(seed, k + side * 5 + 130) * 34, y1 = y + 7 - some(seed, k + 140) * 12, x1 = x - out * far * .56;
                body.fill('#3A2E3E', poly(x, y - 6, x - out * far * .4, y1 - 4, x1, y1 - 1, x - out * far, y1 + 5, x1 - out * 2, y1 + 3, x - out * far * .38, y1 + 3, x, y + 6)); body.line('#3A2E3E', 1.8, line(x1, y1, x1 - out * far * .22, y1 - 6)); body.line('#D9764E', 2, line(x, y, x - out * far * .4, y1));
            }
            body.fill(...shelf(seed, -1, -6, 0, 18, '#2B2333', '#3D2C3D', '#3D2C3D', '#33283A')); body.fill('#474961', poly(1, -9, w - 1, -9, w - 7, 1, w * .7, -1, w * .4, 2, 6, 0));
            const lit = shelf(seed + 1, 16 * d, 5, 13, 22, '#5A3344', '#7C404A', '#8A464B', '#7C404A', '#6B3A48', '#5F3645'); body.fill(...lit); body.line('#A4565A', 2, lit[1]);
            const warm = shelf(seed + 2, 38 * d, 13, 19, 32, '#7F3D48', '#F08F50', '#FFBE6E', '#EE8E50', '#D4704A', '#B45A48', '#964A48', '#7F4048'); body.fill(...warm); body.line('#D87954', 2.2, warm[1]);
            body.fill(...shelf(seed + 5, 74 * d, 28, 20, 34, '#B0534A', '#FBAA5E', '#FFD68E', '#FBA860', '#E98650', '#CC6A4A', '#AC5648', '#944A49'));
            // Cooled crust drifts on the glow, larger as it comes nearer.
            body.within(warm[1]);
            for (let i = 0; i < 9; i++) {
                const y = 128 + i * 74 + some(seed, i + 150) * 34, s = (20 + i * 5) * (.7 + some(seed, i + 160) * .6) * Math.min(1.2, .5 + d * .6), px = w / 2 + (some(seed, i + 170) - .5) * w * .66 + drift(y, bend) + roam(y), slab = [], top = [];
                for (let k = 0; k < 7; k++) { const a = k * TAU / 7 + some(seed, i) * 2, f = .8 + some(seed + i, k + 180) * .4; slab.push(px + Math.cos(a) * s * f, y + Math.sin(a) * s * .42 * f); top.push(px - 1 + Math.cos(a) * s * f * .88, y - s * .1 + Math.sin(a) * s * .36 * f); }
                body.fill('#FFE3A2', run(slab.map((v, k) => k % 2 ? v + 4 : v + (v - px) * .1), true)); body.fill('#5A3344', run(slab, true)); body.fill('#8A464B', run(top, true)); body.line('#C4675A', 2, line(top[6], top[7], top[8], top[9], top[10], top[11]));
            }
            body.out();
            for (const side of [0, 1]) { const out = side ? -1 : 1, y = 30 + some(seed, side + 80) * 14, at = (side ? w : 0) + drift(y, bend) - out * (splay(y) - 5), far = Math.min(58, w * .17) * (.7 + some(seed, side + 84) * .5); body.fill('#3A2A3A', poly(at - out * 6, y - 13, at + out * far * .55, y - 7, at + out * far, y + 2, at + out * far * .6, y + 11, at + out * far * .3, y + 27, at - out * 10, y + 30)); body.line('#E88A5B', 2.4, line(at + out * far * .55, y - 7, at + out * far, y + 2, at + out * far * .6, y + 11, at + out * far * .3, y + 27)); }
            for (const side of [0, 1]) { const at = side ? w : 0, out = side ? -1 : 1, big = side === seed % 2 ? 1 : .62; // broken lips
                tips.fill('#8E7C8C', poly(at - out * 42 * big, 1, at - out * 26 * big, -3 - 5 * big, at - out * 9, -6, at + out * 3, -3, at - out * 1, 8, at - out * 14, 6, at - out * 26 * big, 9));
                tips.fill('#C4AEB6', poly(at - out * 37 * big, -1, at - out * 26 * big, -3 - 5 * big, at - out * 9, -6, at + out * 3, -3, at - out * 14, -1)); tips.line('#FFC08A', 2.4, line(at + out * 3, -3, at - out * 1, 8, at - out * 6 + drift(17, bend), 17)); }
        });
        ctx.translate(x0, ground); made.body.draw(ctx);
        // Slow bright glints deep down, and a few sparks on their way up.
        const right = Math.min(w, 2600), glow = .5 + .5 * Math.sin(t * 1.3 + seed);
        ctx.strokeStyle = '#FFE3A2'; ctx.lineWidth = 1.4 + glow * 2.4; ctx.beginPath();
        for (let i = 0; i < 9; i++) { const y = i < 4 ? 52 + i % 3 * 12 : 96 + (i - 4) * 92, px = right * (i < 4 ? .27 + i * .15 : .3 + i * 7 % 5 * .1) + (i < 4 ? 0 : drift(y, bend) + Math.max(0, y - 150) * .16 * Math.sin(y * .0085 + seed) * Math.min(1, w / 260)), long = (9 + 11 * Math.abs(Math.sin(t * .6 + i * 1.7))) * (i < 4 ? 1 : 1.5); ctx.moveTo(px - long, y + 2); ctx.quadraticCurveTo(px, y - 3, px + long, y + 1); }
        ctx.stroke(); made.tips.draw(ctx);
        if (!o.quiet) for (let i = 0; i < 4; i++) { const p = (t * .3 + i * .27) % 1; Art.ellipse(ctx, right * (.24 + i * .17) + Math.sin(t * 2 + i) * 6, 26 - p * 62, 2.6 * (1 - p) + .5, 2.6 * (1 - p) + .5, '#FFCB7D'); }
    };

    // ---- Lakes ------------------------------------------------------------------------------
    // Water a ramp throws the dog over is a sight of its own: rows of waves that grow as they come
    // nearer, and somebody afloat. Everything here is painted once at about 120 across, round its
    // own waterline, and then only bobs. Nothing in it can be bumped into.
    const AFLOAT = {
        floe(p) {
            p.fill('#2A80B8', soft([-66, 8, -30, 22, 30, 23, 68, 9, 40, 2, -40, 2])); p.fill('#7FC6E6', poly(-64, 0, -56, 11, -28, 18, 24, 19, 58, 11, 66, 1, 20, 12, -40, 11)); p.fill('#F6FCFE', poly(-64, 0, -40, -13, 18, -16, 56, -8, 66, 1, 22, 11, -40, 10));
            p.fill('#D3ECF7', poly(-20, 10, 4, -2, 40, -5, 60, -2, 64, 1, 22, 11)); p.line('#FFFFFF', 3, line(-62, 0, -40, 10, 22, 11, 64, 1)); p.line('#A9D6EA', 2.4, line(-34, -4, -14, -8));
        },
        ballfloe(p) {
            AFLOAT.floe(p); p.fill('#A9D6EA', oval(4, -2, 27, 7)); const g = p.c.createRadialGradient(-12, -38, 3, -2, -26, 29); g.addColorStop(0, '#FFFFFF'); g.addColorStop(.5, '#EAF6FB'); g.addColorStop(1, '#6FB0D3'); p.fill(g, oval(-2, -27, 27));
            p.line('#6B412E', 4, line(12, -48, 25, -68)); p.line('#6B412E', 3, line(19, -58, 31, -60)); p.line('#C7E7F4', 3, bow(-12, -10, 4, -6, 16, -14)); TrailArt.paw(p.c, -6, -29, 11, '#8CC6E2', -.15);
        },
        harefloe(p) { AFLOAT.floe(p); p.c.save(); p.c.translate(-2, -13); p.c.scale(1.35, 1.35); p.fill('#A9D6EA', oval(0, 12, 20, 4)); TrailArt.hare(p.c, 0, 0); p.c.restore(); p.fill('#E8604A', soft([-22, -14, -6, -10, 16, -12, 19, -17, 2, -20, -19, -19])); p.fill('#FF9A7C', soft([-19, -16, -4, -13, 14, -15, 16, -17, 0, -18.5])); p.fill('#D24836', poly(12, -14, 21, -11, 24, 5, 14, 6)); },
        pads(p) {
            for (const [x, y, r, turn] of [[-34, 4, 26, .5], [30, 8, 32, 2.4], [6, -7, 22, 4]]) { const pad = (dy, color, k) => { const q = new Path2D(); q.moveTo(x, y + dy); q.ellipse(x, y + dy, r * k, r * .34 * k, 0, turn, turn + TAU - .5); q.closePath(); p.fill(color, q); }; pad(3, '#2E7A4C', 1); pad(0, '#7DBB55', 1); pad(-.6, '#A3D46A', .66); }
            for (const [k, tone] of [[1, '#E98FA6'], [.74, '#FBC4CF'], [.44, '#FFEDEE']]) for (let i = 0; i < 7; i++) { const a = Math.PI + i * Math.PI / 6; p.fill(tone, oval(-34 + Math.cos(a) * 11 * k, -5 + Math.sin(a) * 12 * k, 4 + 3 * k, 8 * k + 2, a + Math.PI / 2)); } p.fill('#FFD66E', oval(-34, -7, 5, 4));
        },
        frog(p) {
            for (const [dy, tone, k] of [[4, '#2E7A4C', 1], [0, '#7DBB55', 1], [-1, '#A3D46A', .8]]) { const q = new Path2D(); q.moveTo(20, dy); q.ellipse(0, dy, 58 * k, 17 * k, 0, .35, TAU - .02); q.closePath(); p.fill(tone, q); }
            const D = '#2F7A3A', G = '#5DB548', L = '#93D863'; for (const e of [-1, 1]) { p.fill(D, oval(e * 24, -13, 14, 12, e * .4)); p.fill(G, oval(e * 23.4, -14, 12, 10, e * .4)); p.fill(D, oval(e * 13, -3, 10, 4.6)); p.fill(L, oval(e * 13, -4, 8.6, 3.4)); }
            p.fill(D, oval(0, -21, 24, 20)); p.fill(G, oval(-.6, -22, 22.4, 18.6)); p.fill('#EAF5B8', oval(0, -15, 14.6, 12)); p.fill(D, oval(0, -39, 26, 17)); p.fill(G, oval(-.6, -39.6, 24.4, 15.4)); p.fill(L, oval(-5, -46, 13, 5.4, -.15));
            for (const e of [-1, 1]) { p.fill(D, oval(e * 14, -52, 10.4)); p.fill(L, oval(e * 14 - .5, -52.6, 9)); p.fill('#FFFFFF', oval(e * 14, -52.6, 6.6)); p.fill('#26303C', oval(e * 14 + 1, -52, 4.2)); p.fill('#FFFFFF', oval(e * 14 - .8, -54, 1.6)); p.fill('#FF9E8A', oval(e * 19, -36, 4, 2.6)); }
            p.line('#1F5A2B', 2.6, bow(-13, -37, 0, -27, 13, -37));
        },
        turtle(p) {
            p.fill('#17586C', soft([-70, 8, -30, 22, 40, 22, 82, 8, 50, 2, -50, 2])); p.fill('#5C9A56', soft([-38, 2, -62, 14, -66, 6, -46, -6])); p.fill('#5C9A56', soft([18, 2, 40, 18, 52, 14, 42, -4]));
            p.fill('#4C8A4A', soft([40, -8, 52, -22, 66, -30, 82, -24, 84, -12, 72, -5, 54, 2])); p.fill('#8CC76A', soft([42, -9, 53, -22, 66, -28, 79, -23, 80, -15, 66, -11, 52, -3])); p.fill('#26303C', oval(70, -19, 3.4, 4)); p.fill('#FFFFFF', oval(69, -20.4, 1.3)); p.line('#2F5F34', 2.2, bow(74, -11, 79, -11, 82, -16)); p.fill('#FF9E8A', oval(65, -12.6, 3.4, 2.2));
            const shell = new Path2D(); shell.moveTo(-50, 5); shell.bezierCurveTo(-46, -46, 40, -50, 50, 3); shell.quadraticCurveTo(0, 14, -50, 5); shell.closePath(); p.fill(p.grad(-30, -40, 30, 10, '#F2B45E', '#D98A3C', '#96531F'), shell); p.within(shell); for (const [x, y, r] of [[-28, -8, 12], [-2, -22, 14], [25, -10, 12], [-2, 5, 11]]) { p.fill('#8A4A1C', oval(x + 1, y + 1.4, r, r * .74)); p.fill('#FFD48A', oval(x, y, r * .82, r * .58)); } p.out(); p.line('#FFE6B4', 3.6, bow(-49, 3, 0, 13, 49, 1));
        },
        fish(p) { p.fill('#B9502F', soft([-24, 0, -8, -13, 14, -11, 27, 0, 14, 10, -8, 11])); p.fill('#FF9A5E', soft([-22, -1, -8, -12, 13, -10, 24, -1, 12, 5, -8, 6])); p.fill('#D9603C', poly(-18, 0, -38, -14, -33, 0, -39, 13)); p.fill('#FFC98A', poly(-4, -10, 6, -21, 11, -9)); p.fill('#FFE9C4', oval(4, 5, 13, 3)); p.fill('#26303C', oval(15, -3, 2.8)); p.fill('#FFFFFF', oval(14.2, -4, 1)); },
        boat(p) { // folded from a sheet of paper, with a paw print for a name
            p.fill('#2F6C68', soft([-52, 9, -20, 18, 30, 18, 58, 8, 30, 3, -30, 3])); p.fill('#D9C6A6', poly(0, -74, -31, -10, 30, -10)); p.fill('#FFFDF4', poly(0, -74, -31, -10, 0, -10)); p.fill('#EFDFC2', poly(0, -74, 0, -10, 30, -10));
            p.fill('#E9D8B8', poly(-66, -24, -36, 11, 36, 11, 66, -24, 30, -10, -30, -10)); p.fill('#FFFDF4', poly(-66, -24, -36, 11, 6, 11, 0, -10, -30, -10)); p.fill('#F4E7CE', poly(66, -24, 36, 11, 6, 11, 0, -10, 30, -10)); p.line('#C9AF86', 2, line(-30, -10, 30, -10)); p.line('#C9AF86', 1.8, line(0, -74, 0, -10, 6, 11)); TrailArt.paw(p.c, -26, 0, 8.4, '#E8604A', -.2);
            p.line('#8A4B2C', 3, line(0, -74, 0, -90)); p.fill('#D24836', poly(0, -91, 21, -84, 0, -76)); p.fill('#FF9A7C', poly(0, -91, 21, -84, 0, -86));
        },
        hat(p) { // blown off somebody's head at the ranch
            p.fill('#2F6C68', soft([-56, 8, -20, 18, 30, 18, 58, 7, 30, 2, -30, 2])); p.fill('#8E5A28', oval(0, 2, 55, 14)); p.fill('#E9BC6E', oval(0, -1, 54, 13)); p.fill('#C48A40', oval(0, -5, 30, 7.4));
            const top = soft([-29, -4, -27, -34, -14, -43, 0, -36, 14, -43, 27, -34, 29, -4, 0, 3]); p.fill(p.grad(-28, 0, 28, 0, '#FFE2A0', '#EBBF70', '#B47A36'), top); p.within(top); p.fill('#D24836', poly(-34, -17, 0, -12, 34, -17, 34, -6, 0, -1, -34, -6)); p.fill('#FF8A6E', poly(-34, -17, 0, -12, 34, -17, 34, -14, 0, -9, -34, -14)); p.out(); for (let i = -4; i < 5; i++) p.line('#C48A40', 1.8, line(i * 11, 9 - Math.abs(i), i * 12, 5 - Math.abs(i)));
        },
        island(p) {
            p.fill('#FFF3C0', soft([-72, 6, -44, 21, 6, 25, 58, 19, 76, 5, 44, -6, -44, -6])); p.fill('#5A3344', poly(-64, 2, -42, 14, 4, 18, 50, 13, 66, 2, 44, -10, -40, -10)); p.fill('#7C5262', poly(-64, 0, -46, -14, -20, -20, 8, -30, 30, -17, 52, -12, 66, 1, 30, 9, -30, 9)); p.fill('#A97F88', poly(-60, -1, -44, -13, -20, -19, 8, -29, 0, -12, -26, -4)); p.line('#E9B9AE', 3, line(-56, -4, -44, -13, -20, -19, 6, -28)); p.line('#FF9A46', 3, line(20, 8, 26, -2, 40, -5));
        },
        gemisland(p) { AFLOAT.island(p); p.c.save(); p.c.translate(4, -22); prism(p, -15, -7, 15, 38, GEMS[2]); prism(p, 16, 8, 14, 32, GEMS[1]); prism(p, 1, 0, 20, 62, GEMS[0]); p.c.restore(); p.fill('#5A3344', soft([-26, -12, -14, -22, 6, -20, 24, -20, 34, -10, 4, -8])); tuft(p, -34, -12, 20, ['#E9896B', '#FFC39A', '#C9729A'], 5, -3); }
    };
    // For each lake: the shade behind a wave, its crest, and who is out there, from the far side to
    // the near one, as [who, place across 0 to 1, how far down, size].
    const LAKES = {
        melt: ['#2272AE', '#C4ECFA', [['ballfloe', .3, 26, 1], ['floe', .56, 16, .62], ['harefloe', .76, 32, 1], ['floe', .5, 76, 1.05], ['floe', .2, 104, .9], ['floe', .82, 160, 1.5], ['ballfloe', .3, 250, 1.9], ['floe', .66, 340, 2.1], ['floe', .24, 470, 2.4], ['harefloe', .7, 560, 2.3], ['floe', .36, 720, 2.7]]],
        brook: ['#1F6D81', '#B5E8DC', [['frog', .54, 30, 1], ['pads', .24, 26, .95], ['pads', .8, 40, 1.05], ['pads', .38, 92, 1.2], ['frog', .72, 178, 1.6], ['pads', .28, 230, 1.8], ['pads', .62, 330, 2.1], ['frog', .3, 450, 2.2], ['pads', .74, 540, 2.4], ['pads', .36, 700, 2.7]]],
        tide: ['#196078', '#A6E6DC', [['turtle', .52, 34, 1.1], ['turtle', .3, 250, 1.9], ['turtle', .66, 520, 2.4]]],
        wash: ['#3C877F', '#C6EAD6', [['boat', .36, 30, 1], ['hat', .72, 40, 1], ['boat', .64, 220, 1.8], ['hat', .3, 340, 2.1], ['boat', .34, 580, 2.4]]],
        fissure: ['#E97C42', '#FFF3C4', [['island', .27, 34, .9], ['gemisland', .55, 38, 1.05], ['island', .8, 50, 1], ['island', .42, 104, 1.1]]]
    };
    const ROWS = [18, 38, 64, 98, 142, 196, 262, 340, 430, 535, 655, 790];
    TrailArt.lake = (ctx, kind, x0, x1, ground, o) => {
        const plan = LAKES[kind]; if (!plan) return;
        const [shade, crest, crowd] = plan, w = x1 - x0, t = calm(o), seed = o.seed || 0, T = ctx.getTransform?.(), deep = T ? Math.min(870, (ctx.canvas.height - T.f) / T.d - ground) : 390, bend = kind === 'brook' ? seed % 2 ? .2 : -.2 : kind === 'fissure' ? seed % 2 ? .24 : -.24 : 0, across = (f, y) => w * f + drift(y, bend);
        const wave = c => { const p = paint(c); p.fill(shade, soft([-60, 4, -36, -6, -14, 0, 4, 3, 22, 0, 38, -6, 60, 3, 36, 9, 2, 13, -34, 10])); const q = new Path2D(); q.moveTo(-55, 1); q.quadraticCurveTo(-36, -10, -16, -2); q.quadraticCurveTo(2, 5, 20, -3); q.quadraticCurveTo(38, -10, 55, 0); p.line(crest, 3.8, q); };
        ctx.save(); ctx.translate(x0, ground);
        for (let r = 0; r < ROWS.length && ROWS[r] < deep; r++) {
            const y = ROWS[r], size = .42 + y * .0026, n = Math.max(2, Math.round(w * .86 / (150 * size + 26)));
            for (let i = 0; i < n; i++) {
                const f = .09 + .82 * (i + .5 + (some(seed + r, i) - .5) * .5) / n, swell = Math.sin(t * 1.5 + r * 1.3 + i * 2.1), long = size * (.8 + .35 * some(seed + r, i + 20));
                ctx.save(); ctx.translate(across(f, y) + Math.sin(t * .7 + r + i) * 9 * size, y + swell * 2.4 * size); ctx.scale(long, size * (1 + .16 * swell)); TrailArt.stamp(ctx, `wave-${kind}`, -62, -18, 124, 32, wave, long); ctx.restore();
            }
        }
        if (kind === 'tide' && !o.quiet) for (let i = 0; i < 4; i++) { // fish leap, one after another
            const y = [30, 62, 210, 420][i]; if (y > deep) break; const size = [.8, 1, 1.5, 2][i], p = (t * .42 + i * .29 + some(seed, i)) % 1, q = p / .42, f = [.2, .8, .74, .3][i]; if (q > 1.25) continue;
            const reach = 120 * size, x = across(f, y) + (q - .5) * reach; if (q > .92 || q < .12) { ctx.strokeStyle = '#D8F6EC'; ctx.lineWidth = 3 * size; const wide = q < .5 ? q * 160 : (q - .92) * 90; ctx.beginPath(); ctx.ellipse(across(f, y) + (q < .5 ? -.5 : .5) * reach, y + 2, (8 + wide) * size, (3 + wide * .22) * size, 0, 0, TAU); ctx.stroke(); }
            if (q < 1) { ctx.save(); ctx.translate(x, y - Math.sin(q * Math.PI) * 84 * size); ctx.rotate(-Math.cos(q * Math.PI) * .95); ctx.scale(size * .9, size * .9); TrailArt.stamp(ctx, 'fish', -42, -24, 72, 40, c => AFLOAT.fish(paint(c)), size * .9); ctx.restore(); }
        }
        if (kind === 'fissure') for (let i = 0; i < 6; i++) { // slow bubbles swell on the glow and pop
            const y = [70, 24, 130, 200, 300, 430][i]; if (y > deep) break; const p = o.quiet ? .55 : (t * .32 + i * .37) % 1, r = (7 + y * .035) * Math.min(1, p * 1.6), x = across(.2 + i * .37 % .62, y); if (p < .82) { Art.ellipse(ctx, x, y, r * 1.25, r * .6, '#E97C42'); Art.ellipse(ctx, x, y - r * .35, r, r * .82, '#FFD27A'); Art.ellipse(ctx, x - r * .3, y - r * .65, r * .32, r * .22, '#FFFBE0'); } else { ctx.strokeStyle = '#FFF3C4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y, r * (1 + (p - .82) * 5), r * (.5 + (p - .82) * 2), 0, 0, TAU); ctx.stroke(); }
        }
        for (const [i, [who, f, y, k]] of crowd.entries()) {
            if (y + 4 * k > deep) continue; const small = k * Math.min(1, .62 + w / 2200), bob = Math.sin(t * 1.35 + i * 1.9 + seed), swim = who === 'turtle' ? Math.sin(t * .35 + i) * 26 : 0;
            ctx.save(); ctx.translate(across(f + (some(seed, i + 40) - .5) * .05, y) + swim, y + bob * 2.6 * small); ctx.rotate(bob * .028); ctx.scale(small, small); TrailArt[kind === 'melt' ? 'frost' : 'stamp'](ctx, 'afloat-' + who, -92, -98, 184, 130, c => AFLOAT[who](paint(c)), small / (small > 1.4 ? 2 : 1));
            if (who === 'turtle') { ctx.translate(-4, -30); ctx.scale(.62, .62); onecrab(ctx, (i + seed) % 3, t, 0, true, i); }
            ctx.restore();
        }
        ctx.restore();
    };

    // ---- Steps ------------------------------------------------------------------------------
    // Tide rocks: dry and pale on top, dark and wet at the waterline.
    TrailArt.steps.searock = (ctx, x0, x1, top, base, o) => {
        const w = x1 - x0, h = base - top, low = h + (o.stone ? 17 : 5), seed = 3 + (o.index || 0);
        const made = keep(ctx, 'searock', w, h * 2 + Number(Boolean(o.stone)), seed, ({ body }) => {
            const parts = Math.max(3, Math.round(w / 74)), under = [w + 4, h * .4, w + 8, low - 5]; for (let i = parts * 2; i >= 0; i--) under.push(w * i / parts / 2, low + (some(seed, i) - .3) * 7); under.push(-8, low - 4, -5, h * .42);
            const shape = run([0, 0, w, 0, ...under], true);
            body.fill(body.grad(0, 0, 0, low, '#A8917A', '#85735F', '#5E5A54'), shape); body.within(shape);
            // Boulders, leaning on each other, each lit from the upper left.
            for (let i = 0; i < parts; i++) for (const back of [1, 0]) {
                const wide = w / parts, a = wide * (i + .5 + back * .5) + (some(seed, i + 9) - .5) * wide * .5, rx = wide * (.46 + some(seed, i + 19) * .3), y0 = back ? 8 : h * (.1 + some(seed, i + 29) * .22);
                const rock = soft([a - rx, low + 8, a - rx * .98, h * .55, a - rx * .62, y0 + 3, a - rx * .1, y0 - 3, a + rx * .6, y0 + 4, a + rx, h * .5, a + rx * 1.02, low + 8]);
                body.fill(back ? body.grad(a - rx, 0, a + rx, low, '#B79F85', '#8D7966', '#6A5D54') : body.grad(a - rx, 0, a + rx, low, '#D6C09D', '#A89078', '#786A5E'), rock);
                if (!back) { if (some(seed, i + 39) > .5) body.line('#6C5C52', 2.2, line(a + rx * .16, y0 + 5, a + rx * .3, h * .42, a + rx * .12, h * .7, a + rx * .24, h)); body.line('#EBD8B4', 3.4, bow(a - rx * .84, h * .5, a - rx * .7, y0 + 8, a - rx * .2, y0 + 2)); }
            }
            const wet = [-12, low + 12]; for (let i = 0; i <= parts * 2; i++) wet.push(w * i / parts / 2, h * .66 + some(seed, i + 30) * 13); wet.push(w + 12, low + 12); body.fill('#54605A', run(wet, true));
            for (let i = 3; i < wet.length - 2; i += 2) wet[i] += 9; body.fill('#3E4C4B', run(wet, true)); body.out();
            // The top: solid, level, sunlit. Its upper edge is where paws land.
            const lip = [0, 0, w, 0, w + 3, 7]; for (let i = parts * 2; i >= 0; i--) lip.push(w * i / parts / 2, 9 + some(seed, i + 40) * 7); lip.push(-3, 7);
            body.fill('#F3E3BC', run(lip, true)); body.line('#FFF8E2', 3, line(2, 1.6, w - 2, 1.6)); body.line('#6A5B54', 2.6, line(-1, 3, -5, h * .42, -8, low - 6)); body.line('#FFF1CF', 3, line(3, 5, 0, h * .4));
            for (let i = 0; i < parts; i++) { // weed over the edge, and a pool or two
                const px = w * (i + .2 + some(seed, i + 50) * .6) / parts, what = some(seed, i + 56); if (what < .24) continue;
                if (what < .42) { body.fill('#5E9FA1', oval(px, 7, 19, 3.6)); body.fill('#A7E3DB', oval(px - 3, 6.4, 12, 2)); continue; }
                const r = 14 + what * 14, d = 12 + some(seed, i + 63) * 14; body.fill('#5C7F45', soft([px - r, 4, px - r * .5, 1, px + r * .5, 1, px + r, 5, px + r * .7, 7 + d * .6, px + r * .3, 11, px, 8 + d, px - r * .3, 12, px - r * .7, 8 + d * .5]));
                body.fill('#9DBE62', soft([px - r * .86, 4, px - r * .4, 0, px + r * .4, 0, px + r * .84, 4, px + r * .4, 8, px - r * .4, 8]));
            }
            for (let i = 0; i < parts * 3; i++) { const px = 10 + some(seed, i + 70) * (w - 20), py = h * .6 + some(seed, i + 90) * 10; body.fill('#FFF1D2', oval(px, py, 2.6, 2)); }
        });
        ctx.translate(x0, top); made.body.draw(ctx);
        if (!o.stone) return;
        const t = calm(o), parts = Math.max(4, Math.round(w / 46)); // foam round the foot
        for (let pass = 0; pass < 2; pass++) {
            ctx.strokeStyle = pass ? '#FFFFF4' : '#9FDCD3'; ctx.lineWidth = pass ? 5 : 4; ctx.lineCap = 'round'; ctx.beginPath(); const y = low + (pass ? 0 : 7) + Math.sin(t * 1.5 + seed) * 1.6; ctx.moveTo(-14, y - 3);
            for (let i = 1; i <= parts; i++) { const px = -14 + (w + 28) * i / parts; ctx.quadraticCurveTo(px - w / parts * .5, y + 6 + (i % 2) * 3, px, y - (i === parts ? 3 : 0)); }
            ctx.stroke();
        }
    };
    // Fallen trunks laid along the trail, soft with moss on top.
    TrailArt.steps.mosslog = (ctx, x0, x1, top, base, o) => {
        const w = x1 - x0, h = base - top, seed = 5 + (o.index || 0);
        const made = keep(ctx, 'mosslog', w, h, seed, ({ body, foot }) => {
            const rows = Math.max(1, Math.round(h / 62)), tall = (h + 4) / rows;
            for (let k = rows - 1; k >= 0; k--) {
                const y = k * tall, tone = BARK[k % 2], shape = box(0, y, w, tall, [0, 10, 16, 8]);
                body.fill(body.grad(0, y, 0, y + tall, tone[0], tone[1], tone[2]), shape); body.within(shape);
                for (let i = 0; i < w / 44; i++) { const a = 40 + i * 44 + some(seed, i + k * 9) * 16, yy = y + tall * (.36 + some(seed, i + 20 + k) * .5); body.line(tone[2], 2.4, bow(a, yy, a + 20, yy - 4, a + 34 + some(seed, i) * 18, yy + 1)); }
                for (let i = 0; i < w / 190; i++) { const a = 120 + i * 190 + some(seed, i + 44 + k * 7) * 60; body.fill(tone[2], oval(a, y + tall * .6, 13, 9)); body.fill(tone[0], oval(a - 1, y + tall * .58, 9, 6)); body.fill(tone[2], oval(a, y + tall * .6, 4, 3)); }
                body.out();
                // The cut end faces the dog.
                const cy = y + tall / 2; body.fill(tone[2], oval(11, cy, 16, tall / 2)); body.fill(tone[3], oval(10, cy, 13, tall / 2 - 4)); body.line(tone[4], 2, oval(10, cy, 8.4, tall * .31)); body.line(tone[4], 1.8, oval(10.4, cy, 4, tall * .15));
            }
            const moss = [0, 0, w, 0, w + 4, 8]; for (let i = Math.round(w / 17); i >= 0; i--) moss.push(i * 17, 11 + some(seed, i + 60) * (i % 2 ? 15 : 5)); moss.push(-6, 9);
            body.fill('#67893F', soft(moss)); body.fill('#67893F', poly(0, 0, w, 0, w, 9, 0, 9)); body.fill('#A9C95F', box(0, 0, w, 8, 4)); body.line('#D3E68C', 3, line(3, 1.6, w - 3, 1.6));
            for (let i = 0; i < Math.floor(w / 150); i++) { const a = 90 + i * 150 + some(seed, i + 80) * 40; body.fill('#C9763F', soft([a - 13, h * .34, a, h * .26, a + 14, h * .34, a + 8, h * .4, a - 8, h * .4])); body.fill('#FFD9A0', soft([a - 11, h * .335, a, h * .275, a + 11, h * .335, a, h * .35])); }
            foot.fill('#6E8E4B', soft([-14, h + 9, -8, h - 7, 14, h - 2, 34, h - 8, 52, h + 9])); tuft(foot, 6, h + 3, 20, ['#7FA14F', '#B9D272'], 5, -3);
        });
        ctx.translate(x0, top); made.body.draw(ctx);
        if (o.stone) { ctx.strokeStyle = '#E4FBF0'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-12, h + 9); ctx.quadraticCurveTo(w / 2, h + 13 + Math.sin(calm(o) * 1.5) * 2, w + 12, h + 8); ctx.stroke(); } else made.foot.draw(ctx);
    };
    // Basalt terraces: six-sided columns of every width, cut off level on top, with broken ones
    // standing in front and warmth showing in the hollows. No two steps in a row are alike.
    const STONE = { lit: '#CDB3BE', mid: '#947F93', dark: '#5C4D66', deep: '#3D3448', cap: '#F2DAD2' };
    // One column seen a little from above: [lit side, front, dark side, cap].
    const hexagon = (p, x, y, pw, foot, [lit, front, dark, cap]) => {
        const a = pw / 2, d = Math.min(9, pw * .19);
        p.fill(p.grad(0, y, 0, foot, front, front, '#5F4F68'), poly(x - a * .46, y + d, x + a * .5, y + d, x + a * .5, foot, x - a * .46, foot)); p.fill(p.grad(0, y, 0, foot, lit, '#A48C9E', '#75637A'), poly(x - a, y, x - a * .46, y + d, x - a * .46, foot, x - a, foot - 2)); p.fill(p.grad(0, y, 0, foot, dark, dark, STONE.deep), poly(x + a * .5, y + d, x + a, y, x + a, foot - 2, x + a * .5, foot));
        p.fill(cap, poly(x - a, y, x - a * .46, y - d, x + a * .5, y - d, x + a, y, x + a * .5, y + d, x - a * .46, y + d)); p.line('#FFF1E4', 1.8, line(x + a * .4, y - d, x - a * .46, y - d, x - a, y, x - a * .46, y + d));
    };
    TrailArt.steps.column = (ctx, x0, x1, top, base, o) => {
        const w = Math.round(x1 - x0), h = Math.round(base - top) + (o.stone ? 14 : 4), seed = 11 + (o.index || 0); ctx.translate(x0, top);
        TrailArt.stamp(ctx, `column${w}x${h}n${seed}`, -26, -24, w + 52, h + 38, c => {
            const p = paint(c), face = [['#D2B9C2', '#9A8598', '#66566F'], ['#BDA4B1', '#87738A', '#574861'], ['#AC93A5', '#76647D', '#4A3D55'], ['#C6A9B4', '#8E7588', '#5D4A62']];
            p.within(box(-1, -1, w + 2, h + 1, 0)); const cuts = [];
            for (let x = 0, i = 0; x < w - 1; i++) { let wide = 26 + 40 * some(seed, i); if (w - x - wide < 24) wide = w - x; cuts.push([x, wide, some(seed, i + 40)]); x += wide; }
            let last = -1; // neighbours never share a tone
            cuts.forEach(([x, wide, t], i) => {
                let pick = Math.floor(t * 3.99); if (pick === last) pick = (pick + 1) % 4; last = pick;
                const [lit, front, dark] = face[pick], y = 12 + t * 5, x1 = x + wide * (.2 + .12 * t), x2 = x + wide * (.7 + .1 * t);
                p.fill(p.grad(0, 0, 0, h, front, front, '#5B4B65'), box(x, 0, wide + 1, h, 0)); p.fill(p.grad(0, 0, 0, h, lit, front), poly(x, 5, x1, y, x1, h, x, h)); p.fill(p.grad(0, 0, 0, h, dark, STONE.deep), poly(x2, y, x + wide, 5, x + wide, h, x2, h)); p.line('#43374C', 2, line(x + wide, 6, x + wide, h));
                // Old breaks across it, some with a corner gone.
                for (let k = 0; k < h / 84; k++) { const yy = 38 + k * 74 + some(seed, i * 5 + k) * 52; if (yy > h - 12) break; p.line('#4B3F55', 2, line(x, yy - 4, x1, yy, x2, yy, x + wide, yy - 4)); if (some(seed, i * 7 + k + 3) > .55) p.fill('#E2C8CC', poly(x1, yy + 1.5, x1 + wide * .26, yy + 1.5, x1 + 2, yy + 8)); }
            });
            // Glowing hollows near the foot, with a few small crystals growing in the light.
            const hollows = Math.max(1, Math.round(w / 330));
            for (let i = 0; i < hollows; i++) {
                const size = some(seed, i * 3 + 210) ** 1.5, x = w * (i + .5) / hollows + (some(seed, i + 200) - .5) * w / hollows * .72, tall = Math.min(h * .64, 34 + 82 * size), wide = 19 + 42 * size; if (h < 46) continue;
                p.fill('#3D3448', poly(x - wide - 7, h, x - wide * .8, h - tall * .62, x - wide * .2, h - tall - 7, x + wide * .5, h - tall * .82, x + wide + 8, h)); p.fill(p.grad(0, h - tall, 0, h, '#8E3F63', '#E9764E', '#FFC776'), poly(x - wide, h, x - wide * .72, h - tall * .56, x - wide * .18, h - tall, x + wide * .42, h - tall * .74, x + wide, h));
                for (const [dx, lean, pw, ph, tone] of [[-.46, -5, 15, .5, 2], [.42, 6, 14, .46, 1], [.02, 1, 19, .78, 0]]) { c.save(); c.translate(x + dx * wide, h); prism(p, 0, lean, pw, tall * ph, GEMS[tone]); c.restore(); }
            }
            p.out();
            // Broken columns lean in from in front, in twos and threes.
            const near = [['#E0C8CD', '#A992A4', '#6A5A73', '#FFE9DF'], ['#CDB3BE', '#947F93', '#5C4D66', '#F6DDD4']];
            for (let i = 0; i < hollows + 2; i++) {
                const at = w * (i + .4) / (hollows + 2) + (some(seed, i + 230) - .5) * 40, n = 1 + Math.floor(some(seed, i + 240) * 3.4);
                for (let k = 0; k < n; k++) { const pw = 25 + 9 * some(seed, i * 4 + k + 250), x = at + (k - (n - 1) / 2) * 27, tall = Math.min(h - 26, h * (.2 + .34 * some(seed, i * 4 + k + 260))); if (x < pw / 2 + 2 || x > w - pw / 2 - 2 || tall < 14) continue; hexagon(p, x, h - tall, pw, h + 1, near[k % 2]); }
            }
            // The top is level and sunlit: its upper edge is where paws land.
            const cap = [0, 0, w, 0, w, 6]; for (const [x, wide, t] of [...cuts].reverse()) cap.push(x + wide * (.7 + .1 * t), 12 + t * 5, x + wide * (.2 + .12 * t), 12 + t * 5, x, 6); p.fill(STONE.cap, run(cap, true)); for (const [x, wide, t] of cuts) p.line('#D3B3B8', 1.6, line(x + wide, 0, x + wide, 6)); p.line('#FFF6EC', 3.4, line(1, 1.7, w - 1, 1.7));
            // The face the dog comes to: bright edge, dark foot.
            p.fill(p.grad(0, 0, 0, h, '#F0D5D1', '#CDADB6', '#9A7F8F'), poly(0, 6, 11, 13, 11, h, 0, h)); p.line(STONE.deep, 2.6, line(-.6, 3, -.6, h));
            for (let i = 0; i < w / 190; i++) { const a = 44 + i * 190 + some(seed, i + 90) * 80; if (a < w - 24) { p.fill('#8C6A86', soft([a - 16, 4, a, -4, a + 16, 4, a + 9, 11, a - 9, 11])); tuft(p, a, 3, 13 + 7 * some(seed, i + 95), ['#E9896B', '#FFC39A', '#C9729A'], 5); } }
            p.fill('#574A60', soft([-14, h + 3, -9, h - 12, 4, h - 14, 14, h - 4, 16, h + 3])); p.fill('#8E7A8B', soft([-12, h - 3, -8, h - 12, 3, h - 13, 9, h - 6]));
        });
    };

    // ---- Ledges -----------------------------------------------------------------------------
    // The high way. y = 0 is exactly where paws run; `h` below that is the trail, which goes on
    // underneath, so whatever holds the ledge up is slim, set back and quiet.
    const FAR = [['#A9AD84', '#858C66', '#5F694D'], ['#93996F', '#737B59', '#535D45']];
    // Bushes and grass on the far verge, over the foot of a trunk that stands behind the trail.
    const verge = (ink, x, y) => {
        ink.fill('#4B7B40', soft([x - 46, y + 1, x - 38, y - 14, x - 18, y - 18, x - 3, y - 27, x + 15, y - 20, x + 34, y - 16, x + 46, y + 1])); ink.fill('#6F9F4E', soft([x - 39, y - 1, x - 34, y - 12, x - 17, y - 15, x - 3, y - 23, x + 9, y - 16, x + 21, y - 8, x + 6, y - 2]));
        for (const [dx, size] of [[-32, 20], [30, 23]]) for (let i = 0; i < 4; i++) ink.line(i % 2 ? '#93BD5C' : '#6F9F4E', 3, bow(x + dx, y - 2, x + dx + (i - 1.5) * 4, y - size * .7, x + dx + (i - 1.5) * 9, y - size + Math.abs(i - 1.5) * 4));
    };
    // A fallen trunk, green on top, lying in the forks of trees that grow behind the trail.
    TrailArt.ledges.canopy = (ctx, x0, x1, top, ground, o) => {
        const w = Math.round(x1 - x0), h = Math.round(ground - top), seed = 3 + (o.index || 0) % 3; ctx.translate(x0, top);
        TrailArt.stamp(ctx, `canopy${w}x${h}n${seed}`, -40, -34, w + 80, h + 44, c => {
            const p = paint(c), n = Math.max(2, Math.round(w / 300)), sill = h - 20;
            for (let i = 0; i < n; i++) {
                const x = 58 + (w - 116) * i / (n - 1), lean = (i % 2 ? -1 : 1) * 5, fork = Math.min(h * .52, 92);
                bough(p, x, sill, x + lean, h * .6, x, fork, 11, FAR[0]); for (const s of [-1, 1]) bough(p, x, fork + 8, x + s * 9, fork - 16, x + s * 31, 24, 7, FAR[0]);
                p.line(FAR[0][2], 2, bow(x - 3, sill - 18, x - 4 + lean, h * .7, x - 4, fork + 16)); verge(p, x, h - 1);
            }
            // Moss and ferny ends hang from the underside, well clear of a dog below.
            for (let i = 0; i < (w - 34) / 15; i++) { const px = 20 + i * 15, d = 7 + 15 * some(seed, i + 7); p.fill(i % 2 ? '#5D8440' : '#7DA04A', soft([px - 7, 32, px + 7, 32, px + 3, 37 + d * .6, px, 40 + d, px - 3, 37 + d * .6])); }
            const tone = BARK[0], log = box(0, 0, w, 38, [4, 16, 18, 10]); p.fill(p.grad(0, 0, 0, 38, tone[0], tone[1], tone[2]), log); p.within(log);
            for (let i = 0; i < w / 52; i++) { const a = 44 + i * 52 + some(seed, i + 20) * 20, y = 20 + some(seed, i + 40) * 12; p.line(i % 3 ? tone[2] : '#D2A271', 2.2, bow(a, y, a + 18, y - 3, a + 30 + some(seed, i) * 14, y + 1)); }
            p.out();
            p.fill(tone[2], oval(4, 19, 14, 19)); p.fill(tone[3], oval(3, 19, 11.4, 16)); p.line(tone[4], 2, oval(3, 19, 7.4, 10.4)); p.line(tone[4], 1.8, oval(3.4, 19, 3.4, 4.8));
            // The moss on top is level: this edge is where paws land.
            const moss = [-4, 0, w + 2, 0, w + 7, 7]; for (let i = Math.round(w / 17); i >= 0; i--) moss.push(i * 17, 10 + some(seed, i + 60) * (i % 2 ? 13 : 4)); moss.push(-9, 8);
            p.fill('#67893F', soft(moss)); p.fill('#67893F', poly(-2, 0, w + 1, 0, w + 1, 9, -2, 9)); p.fill('#A9C95F', box(-3, 0, w + 5, 8, 4)); p.line('#D3E68C', 3, line(0, 1.6, w - 1, 1.6));
            for (const [px, s] of [[w * .28, 1], [w * .66, .8]]) { p.fill('#A8552E', soft([px - 15 * s, 27, px, 27 - 9 * s, px + 15 * s, 27, px + 8 * s, 32, px - 8 * s, 32])); p.fill('#F7A65E', soft([px - 13 * s, 25.6, px, 27 - 9 * s, px + 13 * s, 25.6, px, 27])); }
            // A sprig at each end says where the branch starts and stops.
            for (const [px, turn] of [[-8, -1], [w + 5, 1]]) for (const [a, long] of [[.5, 25], [1.15, 28], [1.8, 24]]) { p.line('#4E7A38', 2.4, line(px, 14, px + turn * Math.sin(a) * long * .6, 14 - Math.cos(a) * long * .6)); p.fill('#527B3A', oval(px + turn * Math.sin(a) * long * .8 + 1, 15 - Math.cos(a) * long * .8, 11, 5.6, turn * (a - 1.57))); p.fill('#B4D062', oval(px + turn * Math.sin(a) * long * .8, 13.6 - Math.cos(a) * long * .8, 10, 4.6, turn * (a - 1.57))); }
        });
    };
    // The old pier: sun-bleached boards on piles, tied with rope.
    TrailArt.ledges.pier = (ctx, x0, x1, top, ground, o) => {
        const w = Math.round(x1 - x0), h = Math.round(ground - top), seed = 5 + (o.index || 0) % 3; ctx.translate(x0, top);
        TrailArt.stamp(ctx, `pier${w}x${h}n${seed}`, -26, -12, w + 52, h + 24, c => {
            const p = paint(c), n = Math.max(2, Math.round(w / 210)), at = i => 34 + (w - 68) * i / (n - 1), pale = ['#C3AE8B', '#9C8567', '#6F5C49'];
            for (let i = 0; i < n; i++) {
                const x = at(i), lean = (i % 2 ? 1 : -1) * 3;
                if (i) { const a = at(i - 1); p.line(pale[2], 7, line(a, h * .74, x, h * .36)); p.line(pale[0], 3, line(a, h * .74 - 1.6, x, h * .36 - 1.6)); if (h > 175) { p.line(pale[2], 7, line(a, h * .36, x, h * .74)); p.line(pale[0], 3, line(a, h * .36 - 1.6, x, h * .74 - 1.6)); } }
            }
            for (let i = 0; i < n; i++) {
                const x = at(i), lean = (i % 2 ? 1 : -1) * 3;
                p.fill(p.grad(x - 9, 0, x + 9, 0, ...pale), poly(x - 9 + lean, h + 1, x - 7.5, 26, x + 7.5, 26, x + 9 + lean, h + 1));
                p.fill('#5E7F4C', soft([x - 12 + lean, h + 3, x - 11 + lean, h - 22 - some(seed, i) * 9, x - 3 + lean, h - 15, x + 4 + lean, h - 26 - some(seed, i + 4) * 8, x + 11 + lean, h - 17, x + 12 + lean, h + 3])); for (let k = 0; k < 3; k++) p.fill('#FFF1D2', oval(x - 6 + k * 5 + lean, h - 29 - some(seed, i + k * 3) * 10, 2.4, 1.9));
                p.fill('#D9BE88', soft([x - 27, h + 6, x - 16, h - 4, x + 2, h - 6, x + 17, h - 3, x + 28, h + 6])); p.line('#F7E8C0', 2.4, bow(x - 15, h - 2, x + 1, h - 7, x + 16, h - 1));
                for (const dy of [0, 6]) p.line('#94714A', 6, line(x - 9, 41 + dy, x + 9, 40 + dy)); for (const dy of [0, 6]) p.line('#F1DDAE', 3.6, line(x - 9, 40.4 + dy, x + 9, 39.4 + dy));
            }
            // One long beam under the boards, then the boards themselves, end on.
            p.fill(p.grad(0, 12, 0, 32, '#C9A878', '#A3815A', '#7A5D43'), box(4, 11, w - 8, 20, 6)); p.line('#6F553E', 2, line(10, 13.6, w - 10, 13.6));
            const boards = Math.max(3, Math.round(w / 27)), wide = (w + 10) / boards; for (let i = 0; i < boards; i++) { const x = -5 + i * wide, t = some(seed, i + 30); p.fill(['#C9A878', '#BC9869', '#D4B586'][Math.floor(t * 2.99)], box(x, 0, wide - 2, 13 + t * 2.6, [1, 1, 4, 4])); p.fill(t > .5 ? '#FBEBC8' : '#F3DDB2', box(x, 0, wide - 2, 5.4, 1)); p.fill('#8A6A4B', oval(x + wide * .5, 9.4, 1.5, 1.5)); }
            p.fill('#FFF8E4', poly(-5, 0, w + 3, 0, w + 3, 2.4, -5, 2.4));
            // A net float and a scallop hang from the rope between two piles.
            const a = at(0), b = at(1), mid = (a + b) / 2, sag = bow(a, 44, mid, 44 + Math.min(34, h * .22), b, 44); p.line('#94714A', 5, sag); p.line('#F1DDAE', 3, sag);
            p.fill('#A9432F', oval(mid - 22, 62 + Math.min(12, h * .05), 9.6)); p.fill('#EE7E58', oval(mid - 22.8, 61 + Math.min(12, h * .05), 8)); p.fill('#FFD3AE', oval(mid - 25.4, 58 + Math.min(12, h * .05), 2.7, 2));
            c.save(); c.translate(mid + 22, 66 + Math.min(10, h * .04)); scallop(p, 0, 0, 10, .1, SHELLS[1]); c.restore();
        });
    };

    // ---- Mosswood -----------------------------------------------------------------------------
    const LEAF = ['#4E7A38', '#729B44', '#9DC057', '#C6DC78'];
    const fern = (ink, x, y, size, lean) => { ink.line('#4E7A38', 2.4, bow(x, y, x + lean * size * .2, y - size * .7, x + lean * size * .8, y - size)); for (let i = 1; i < 6; i++) { const t = i / 6, px = x + lean * size * .8 * t * t * .9 + lean * size * .1 * t, py = y - size * (1.5 * t - .5 * t * t), r = size * .24 * (1.15 - t); ink.fill(i % 2 ? '#8DB250' : '#729B44', oval(px - r * .8, py + 1, r, r * .36, .4)); ink.fill('#A9C95F', oval(px + r * .8, py - 1, r, r * .36, -.4)); } };
    // A snapped trunk: solid bark, a pale broken top, splinters and moss above it.
    const trunk = (body, tips, x, w, top, h, seed, tone) => {
        const a = w / 2, up = TOP - h - top; // up: how much lower than the tallest this one ends
        const splint = [x - a * .7, top + 8]; for (let i = 0; i < 6; i++) { const px = x - a * .7 + a * 1.4 * i / 5; splint.push(px, i % 2 ? top - 23 + Math.max(0, up) + some(seed, i) * 7 : top - 5); } splint.push(x + a * .7, top + 8);
        tips.fill(tone[4], run(splint, true)); tips.fill(tone[3], run(splint.map((v, i) => i % 2 ? v + 3 : v - 1.6), true));
        const side = body.grad(x - a, 0, x + a, 0, tone[0], tone[1], tone[2]), shape = new Path2D();
        shape.moveTo(x - a * .8, top); shape.lineTo(x + a * .8, top); shape.quadraticCurveTo(x + a * .74, -h * .3, x + a * .86, -16); shape.quadraticCurveTo(x + a * .92, -3, x + a * 1.06, 3); shape.lineTo(x + a * .5, 2); shape.quadraticCurveTo(x + a * .34, -7, x + a * .16, 4);
        shape.lineTo(x - a * .3, 5); shape.quadraticCurveTo(x - a * .44, -6, x - a * .6, 3); shape.lineTo(x - a * 1.06, 3); shape.quadraticCurveTo(x - a * .9, -4, x - a * .84, -20); shape.quadraticCurveTo(x - a * .74, -h * .36, x - a * .8, top); shape.closePath();
        body.fill(side, shape);
        for (const [f, from, to, ink] of [[-.5, .12, .7, 0], [-.18, .3, .95, 2], [.12, .1, .62, 2], [.4, .34, .92, 2]]) body.line(tone[ink], ink ? 2.6 : 3.4, bow(x + a * f, top + 12 - top * from * .3, x + a * f * .86, top * (1 - (from + to) / 2), x + a * f * 1.1, top * (1 - to)));
        body.fill(tone[2], oval(x, top, a * .81, a * .25)); body.fill(tone[3], oval(x - 1, top - 1, a * .74, a * .2)); body.line(tone[4], 1.8, oval(x - 1, top - 1, a * .46, a * .12)); body.line(tone[4], 1.6, oval(x - 1, top - 1, a * .18, a * .05));
    };
    stand('stump', ({ side, body, tips, foot }, w, h, seed) => {
        const count = w < 108 ? 1 : w < 166 ? 2 : 3, top = TOP - h, wide = count === 1 ? w : w * (count === 2 ? .62 : .46);
        const order = count === 1 ? [0] : count === 2 ? [1, 0] : [0, 2, 1];
        // Roots spread along the ground on both sides, mossy where they leave the trunk.
        for (const s of [-1, 1]) {
            const root = (up, out, wide, tone) => { const x0 = s * (w / 2 - 12), x1 = s * (w / 2 + out); side.fill(tone[2], soft([x0, -up, s * (w / 2 - 3), -up * .72, s * (w / 2 + out * .3), -up * .3 - 6, x1, -3, x1 + s * 4, 5, s * (w / 2 + out * .4), 8, x0, 8])); side.fill(s < 0 ? tone[0] : tone[1], soft([x0, -up + 6, s * (w / 2 - 4), -up * .64, s * (w / 2 + out * .28), -up * .26 - 4, x1 - s * 7, -3, s * (w / 2 + out * .35), 0, x0, -4])); side.line(tone[2], 2.4, bow(s * (w / 2 - 6), -up * .4, s * (w / 2 + out * .16), -9, s * (w / 2 + out * .6), -1)); };
            const up = Math.min(h * .42, 84); root(up * .66, 52, 0, BARK[1]); root(up, 28, 0, BARK[0]);
            if (s < 0) { side.fill(LEAF[0], soft([-w / 2 + 8, -up * .8, -w / 2 - 4, -up * .56, -w / 2 - 17, -up * .22 - 5, -w / 2 - 30, -7, -w / 2 - 14, -7, -w / 2 - 2, -up * .3, -w / 2 + 8, -up * .4])); side.fill(LEAF[2], soft([-w / 2 + 6, -up * .78, -w / 2 - 4, -up * .56, -w / 2 - 16, -up * .24 - 5, -w / 2 - 24, -10, -w / 2 - 10, -up * .26, -w / 2 + 4, -up * .52])); }
        }
        for (const i of order) {
            const x = count === 1 ? 0 : -w / 2 + wide / 2 + (w - wide) * i / (count - 1), near = i === order.at(-1), low = near ? 0 : 5 + some(seed, i) * 7;
            trunk(body, tips, x, wide, top + low, h, seed + i, BARK[near ? 0 : 1]);
            // Moss spills over the lit side, and shelves of fungus climb the other.
            const a = wide / 2, y = top + low; body.fill(LEAF[0], soft([x - a * .9, y + 7, x - a * .8, y - 7, x - a * .3, y - 9, x + a * .06, y - 1, x - a * .1, y + 11, x - a * .26, y + 7, x - a * .36, y + 34, x - a * .5, y + 13, x - a * .66, y + 25, x - a * .8, y + 19]));
            body.fill(LEAF[2], soft([x - a * .86, y + 4, x - a * .76, y - 7, x - a * .3, y - 9, x + a * .01, y - 2, x - a * .2, y + 4, x - a * .4, y + 11, x - a * .6, y + 6, x - a * .76, y + 12])); body.line(LEAF[3], 2.6, bow(x - a * .72, y - 4, x - a * .46, y - 8, x - a * .14, y - 3));
            if (near && seed % 3 === 1) { // ivy
                const vine = new Path2D(); vine.moveTo(x + a * .74, 0); for (let k = 1; k <= 8; k++) vine.lineTo(x + a * (.5 + Math.sin(k * 1.3) * .24), y * .84 * k / 8); body.line('#3F6B38', 3, vine);
                for (let k = 1; k <= 8; k++) for (const side of [-1, 1]) { const lx = x + a * (.5 + Math.sin(k * 1.3) * .24) + side * 7, ly = y * .84 * k / 8 + side * 2; body.fill('#3F6B38', oval(lx + 1, ly + 1, 7, 4.6, side * .5)); body.fill(k % 3 ? LEAF[1] : LEAF[2], oval(lx, ly, 6, 3.8, side * .5)); }
            } else if (near && seed % 3 === 2) { // a knot hole, and toadstools at the foot
                body.fill(BARK[0][0], oval(x + a * .18, y * .6, a * .33, a * .4)); body.fill('#583B2C', oval(x + a * .19, y * .59, a * .25, a * .32)); body.fill('#38261F', oval(x + a * .22, y * .585, a * .19, a * .25));
                body.line(BARK[0][0], 2.4, bow(x - a * .16, y * .6 - a * .14, x + a * .12, y * .6 - a * .5, x + a * .44, y * .6 - a * .2));
                for (const [dx, tall, r] of [[.5, 24, 13], [.78, 16, 9.5]]) { const fx = x + a * dx; foot.line('#F6E6C4', r * .5, line(fx, 3, fx + 1, -tall)); foot.fill('#A83F35', soft([fx - r, -tall + 3, fx - r * .8, -tall - r * .6, fx + 1, -tall - r, fx + r * .9, -tall - r * .55, fx + r, -tall + 3])); foot.fill('#EE7F5F', soft([fx - r * .86, -tall + 1, fx - r * .7, -tall - r * .55, fx, -tall - r * .9, fx + r * .55, -tall - r * .5, fx + r * .5, -tall])); foot.fill('#FFF3D8', oval(fx - r * .3, -tall - r * .36, r * .2, r * .14)); foot.fill('#FFF3D8', oval(fx + r * .4, -tall - r * .2, r * .16, r * .12)); }
            } else if (near) for (let k = 0; k < 3; k++) { // shelves of fungus
                const fx = x + a * (.5 + k % 2 * .08), fy = y * (.72 - k * .15), r = a * .27 - k * 1.2; body.fill('#A8552E', soft([fx - r, fy + 2, fx, fy - r * .52, fx + r, fy + 2, fx + r * .5, fy + 6, fx - r * .5, fy + 6]));
                body.fill('#F7A65E', soft([fx - r * .9, fy + .6, fx, fy - r * .52, fx + r * .9, fy + .6, fx, fy + 2])); body.line('#FFE3B0', 1.8, line(fx - r * .6, fy + 2.6, fx + r * .6, fy + 2.6));
            }
        }
        tuft(tips, -w * .27, top + 2, 21, [LEAF[1], LEAF[3], LEAF[2]], 5);
        foot.fill(LEAF[0], soft([-w / 2 - 14, 7, -w / 2 - 5, -9, -w * .28, -7, -w * .16, 6])); foot.fill(LEAF[1], soft([-w / 2 - 10, 3, -w / 2 - 4, -9, -w * .32, -8, -w * .24, 0]));
        foot.fill(LEAF[1], soft([w * .22, 7, w * .33, -5, w / 2 + 6, -6, w / 2 + 14, 7])); fern(foot, w * .42, 3, 27, 1); if (w > 100) fern(foot, -w * .4, 3, 24, -1);
    }, null, 62);
    // A bank where the path has washed away: bare earth in bands, thick turf hanging over the top,
    // and the roots of the wood above holding it all up, down to the ground and out along it.
    stand('rootwall', ({ body, tips, foot }, w, h, seed) => {
        const top = TOP - h, a = w / 2, steps = Math.max(5, Math.round(-top / 26)), wob = (i, side) => (some(seed, i + side * 40) - .5) * 9;
        // Ragged sides, a little narrower under the turf and broad at the foot.
        const flank = (side, grow) => { const p = []; for (let i = 0; i <= steps; i++) { const q = i / steps, y = 5 + (top + 6) * q; p.push(side * (a + 3 + grow - 7 * Math.sin(q * Math.PI * .5) - (i % 2 ? 5 : 0)) + (i && i < steps ? wob(i, side) * .5 : 0), y); } return p; };
        const back = p => { const q = []; for (let i = p.length - 2; i >= 0; i -= 2) q.push(p[i], p[i + 1]); return q; }, bank = grow => run([...flank(-1, grow), ...back(flank(1, grow))], true);
        body.fill('#4A3226', bank(1.5)); const earth = bank(-2); body.fill(body.grad(-a, 0, a, 0, '#C98F5C', '#B27A4C', '#8A5A3C'), earth); body.within(earth);
        // Bands of soil, dark and rich under the grass, then clay with pebbles in it.
        const band = (y, thick, color, k0) => { const p = [], q = []; for (let i = 0; i <= 8; i++) { const x = -a - 6 + (w + 12) * i / 8; p.push(x, y + (some(k0, i) - .5) * 11); q.unshift(x, y + thick + (some(k0, i + 20) - .5) * 11); } const flip = []; for (let i = 0; i < q.length; i += 2) flip.push(q[i], q[i + 1]); body.fill(color, run([...p, ...flip], true)); };
        band(top - 8, 34, '#6B452F', seed); band(top * .52, -top * .13, '#DDAA72', seed + 3); band(top * .27, -top * .12, '#9A6643', seed + 5); band(-9, 18, '#6B452F', seed + 8);
        for (let i = 0; i < Math.round(w * -top / 1500); i++) { const x = (some(seed, i + 110) - .5) * w * .92, y = top * (.1 + .72 * some(seed, i + 140)), r = 3.6 + some(seed, i + 170) * 4.6; body.fill('#5E3E2C', oval(x + 1, y + 1.8, r, r * .74)); body.fill(i % 3 ? '#D9C6A2' : '#F1E2C0', oval(x, y, r * .9, r * .62)); }
        body.out();
        // Roots: each comes out from under the turf, wanders down the face and spreads its toes.
        const n = w < 95 ? 2 : Math.min(6, Math.round(w / 42)), ROOT = ['#F3CE98', '#C58F5E', '#6B4630'], limbs = [];
        for (let i = 0; i < n; i++) {
            const q = n === 1 ? 0 : i / (n - 1) * 2 - 1, x0 = q * a * .66 + (some(seed, i + 7) - .5) * 10, x3 = q * (a + 2) + (some(seed, i + 9) - .5) * 8, r = 6.2 + some(seed, i + 4) * 3.4 + Math.min(2, w / 120), sway = (some(seed, i + 13) > .5 ? 1 : -1) * (9 + some(seed, i + 15) * 9), pts = [];
            for (let k = 0; k <= 9; k++) { const t = k / 9; pts.push(x0 + (x3 - x0) * t * t + Math.sin(t * 5.2 + i) * sway * (1 - t * .5), top + 2 + (3 - top) * t); }
            limbs.push([pts, r]);
            const out = q < -.2 ? -1 : q > .2 ? 1 : i % 2 ? 1 : -1, ex = pts[18], ey = pts[19]; limbs.push([[pts[14], pts[15], ex + out * 3, ey - 9, ex + out * 14, ey - 1, ex + out * 25, ey + 3], r * .62], [[pts[14], pts[15], ex - out * 4, ey - 8, ex - out * 11, ey + 1, ex - out * 18, ey + 4], r * .55]);
            const f = 6 + (i % 2) * 2, side = q < -.3 ? 1 : q > .3 ? -1 : i % 2 ? 1 : -1; if (w > 95) limbs.push([[pts[f], pts[f + 1], pts[f] + side * 10, pts[f + 1] + 13, pts[f] + side * 15, pts[f + 1] + 30, pts[f] + side * 24, pts[f + 1] + 42], r * .46]);
        }
        const skin = (pts, r, grow, dx, dy) => { const l = [], q = [], m = pts.length / 2 - 1; for (let k = 0; k <= m; k++) { const i = k * 2, px = pts[Math.min(m, k + 1) * 2] - pts[Math.max(0, k - 1) * 2], py = pts[Math.min(m, k + 1) * 2 + 1] - pts[Math.max(0, k - 1) * 2 + 1], d = Math.hypot(px, py) || 1, half = r * (1 - k / m * .55) + grow; l.push(pts[i] - py / d * half + dx, pts[i + 1] + px / d * half + dy); q.push([pts[i] + py / d * half + dx, pts[i + 1] - px / d * half + dy]); } return run([...l, ...q.reverse().flat()], true); };
        limbs.sort((p, q) => p[1] - q[1]);
        for (const [pts, r] of limbs) body.fill(ROOT[2], skin(pts, r, 2.4, .8, .8)); for (const [pts, r] of limbs) { body.fill(ROOT[1], skin(pts, r, 0, 0, 0)); body.line(ROOT[0], r * .46, run(pts.map((v, i) => i % 2 ? v : v - r * .36), false)); }
        // The turf: a thick mat of grass that folds over the edge, longest at both ends.
        const over = a + 9, m = Math.max(6, Math.round(w / 15)), mat = (deep, lift, k0) => { const p = [-over, top + 7 + lift]; p.push(-over + 6, top - 3 + lift); for (let i = 0; i <= 6; i++) p.push(-a + w * i / 6, top - 5 + lift + (some(k0, i) - .5) * 5); p.push(over - 6, top - 3 + lift, over, top + 7 + lift); for (let i = m; i >= 0; i--) { const x = -over + 4 + (over * 2 - 8) * i / m, end = Math.abs(i / m * 2 - 1); p.push(x, top + 9 + lift + (i % 2 ? deep * (.6 + some(k0, i + 9) * .6 + end * .3) : 1)); } return soft(p); };
        body.fill('#3E6630', mat(24, 3, seed)); body.fill(LEAF[1], mat(19, 0, seed)); body.fill(LEAF[2], mat(8, -1, seed + 4)); body.line(LEAF[3], 2.6, bow(-a * .8, top - 2, 0, top - 5, a * .7, top - 3));
        // Blades, a flower or two and one toadstool stand on it, where paws may brush.
        for (let i = 0; i < Math.max(2, Math.round(w / 42)); i++) tuft(tips, -a * .78 + w * .78 * (i + some(seed, i + 60) * .6) / Math.max(2, Math.round(w / 42)), top - 1, 17 + 8 * some(seed, i + 65), [LEAF[1], LEAF[3], LEAF[2]], 5, (some(seed, i + 70) - .5) * 9);
        for (const [f, tone] of w > 95 ? [[-.34, '#FFF6E0'], [.12, '#F7B3BE'], [.42, '#FFF6E0']] : [[.22, '#FFF6E0']]) { const x = a * 2 * f, y = top - 15; tips.line(LEAF[0], 2, line(x, top, x, y)); for (let k = 0; k < 5; k++) tips.fill(tone, oval(x + Math.cos(k * 1.257) * 3.8, y + Math.sin(k * 1.257) * 3.8, 2.9)); tips.fill('#F2B84B', oval(x, y, 2.4)); }
        foot.fill(LEAF[0], soft([-a - 16, 8, -a - 6, -5, -a * .7, 1, -a * .5, 8])); foot.fill(LEAF[1], soft([a * .55, 8, a * .75, 0, a + 6, -5, a + 16, 8])); fern(foot, a + 5, 4, 27, 1); fern(foot, -a - 3, 4, 23, -1);
    });
    // A pyramid of cut logs, the stoutest at the bottom, with moss on their backs and toadstools
    // on the shoulders.
    stand('logpile', ({ body, tips, foot }, w, h, seed) => {
        const rows = h < 138 ? 3 : 4, size = k => 1.14 - k * .3 / (rows - 1), half = up => TrailArt.half(w, h, up);
        const ups = [size(0)]; for (let k = 1; k < rows; k++) ups.push(ups[k - 1] + (size(k - 1) + size(k)) * .85);
        const unit = h / (ups[rows - 1] + size(rows - 1)), moss = (x, y, r, k0) => {
            // It lies over the top of a log and hangs down in fingers.
            const over = [], n = 9, ring = (i, d) => { const a = Math.PI * (1.1 + .8 * i / n); return [x + Math.cos(a) * r * d, y + Math.sin(a) * r * d]; }, under = deep => { const p = []; for (let i = n; i >= 0; i--) p.push(...ring(i, i % 2 ? .84 - deep * (.5 + some(k0, i) * .5) : .9)); return p; };
            for (let i = 0; i <= n; i++) over.push(...ring(i, 1.07));
            body.fill(LEAF[0], soft([...over, ...under(.5)])); body.fill(LEAF[2], soft([...over, ...under(.24)])); body.line(LEAF[3], Math.max(2, r * .1), run(over.slice(4, 14).map((v, i) => i % 2 ? v + 2 : v), false));
        };
        // Deep shade between the logs.
        body.fill('#3A2820', run([-w / 2 + 14, 4, ...TrailArt.mound(w, h, -20), w / 2 - 14, 4], true));
        // More logs lie behind these, in the shade, and round off the shoulders of a wide one.
        const reach = (y, r, over) => Math.min(...[0, .5, .9, 1.25].map(a => half(y + r * Math.sin(a) - over) + 3 - r * Math.cos(a))), far = unit * .84;
        for (let y = h - far - 2, k = 0; y > far * .8; y -= far * 1.7, k++) { const most = Math.max(0, reach(y, far, 3)), n = Math.floor(most / far) + 1; for (let i = 0; i < n; i++) cut(body, n > 1 ? (i / (n - 1) * 2 - 1) * most : 0, -y, far, ['#7D5B40', '#64452F', '#3F2C24', '#A98458', '#7F5C3D'], i + k); }
        const shoulders = [];
        for (let k = rows - 1; k >= 0; k--) {
            const r = unit * size(k), y = unit * ups[k], most = Math.max(0, reach(y, r, 6)), n = Math.max(1, Math.floor(1.24 + most / r)), gap = n > 1 ? Math.min(2 * most / (n - 1), r * 2.12) : 0;
            for (let i = 0; i < n; i++) {
                const x = (i - (n - 1) / 2) * gap, big = r * (.98 + some(seed, i + k * 9) * .06); cut(body, x, -y, big, BARK[(i + k + seed) % 2], some(seed, i + k * 11) * TAU);
                if (k === rows - 1 || i === 0 || i === n - 1) shoulders.push([x, -y, big, k, i ? 1 : -1]);
            }
        }
        shoulders.forEach(([x, y, r, k, side], i) => { if (k === rows - 1 || (i + seed) % 3 !== 1) moss(x, y, r, seed + i * 7); });
        // Toadstools on a shoulder either side, a fern on the crown.
        for (const [i, [x, y, r, k, side]] of shoulders.entries()) if (k > 0 && k < rows - 1 && (i + seed) % 2) { const px = x + side * r * .35, py = y - r * .92; body.line('#F6E6C4', 5, line(px, py + 5, px, py - 6)); body.fill('#B9493B', soft([px - 13, py - 5, px - 10, py - 13, px, py - 17, px + 10, py - 13, px + 13, py - 5])); body.fill('#EE6F55', soft([px - 11, py - 6, px - 9, py - 13, px - 1, py - 16, px + 7, py - 12, px + 7, py - 7])); body.fill('#FFF3D8', oval(px - 3, py - 11, 2.4, 1.8)); body.fill('#FFF3D8', oval(px + 5, py - 8, 2, 1.5)); }
        tuft(tips, 2, -h + 5, 19, [LEAF[1], LEAF[3], LEAF[2]], 5, 2);
        foot.fill(LEAF[1], soft([-w / 2 - 16, 7, -w / 2 - 4, -7, -w * .4, -4, -w * .3, 7])); foot.fill(LEAF[1], soft([w * .3, 7, w * .4, -5, w / 2 + 5, -7, w / 2 + 16, 7])); tuft(foot, -w * .47, 3, 21, [LEAF[1], LEAF[3], LEAF[2]], 5); fern(foot, w * .47, 3, 27, 1); fern(foot, -w * .5, 4, 20, -1);
    });
    // One short log end, for running through.
    stand('log', ({ body, foot }, w, h, seed) => {
        const r = Math.min(w, h - 5) / 2 - 1, tone = BARK[seed % 2]; body.line(tone[2], r * 1.9, line(4, -r, 9, -r - 2)); cut(body, -2, -r, r, tone, 1 + seed % 3);
        body.fill(LEAF[0], soft([-r * .9, -r * 1.42, -r * .5, -r * 1.98, r * .3, -r * 2.1, r * .84, -r * 1.68, r * .5, -r * 1.5, r * .3, -r * 1.2, r * .02, -r * 1.58, -r * .3, -r * 1.26, -r * .5, -r * 1.5]));
        body.fill(LEAF[2], soft([-r * .84, -r * 1.5, -r * .5, -r * 1.98, r * .3, -r * 2.1, r * .74, -r * 1.76, r * .2, -r * 1.68, -r * .3, -r * 1.56]));
        body.line('#4E7A38', 2.6, bow(2, -h + 8, 3, -h + 2, 6, -h - 2)); body.fill(LEAF[3], oval(12, -h - 1, 7, 3.6, -.5)); body.fill(LEAF[2], oval(0, -h - 1, 6, 3.2, .5));
        foot.fill(LEAF[1], soft([-w / 2 - 6, 6, -w * .4, -7, -w * .16, -3, -w * .06, 6])); foot.fill(LEAF[1], soft([w * .1, 6, w * .26, -5, w / 2 + 4, 6]));
    });

    // ---- Ember Ridge ----------------------------------------------------------------------------
    // A six-sided crystal. Three faces show; warmth from the ground lights its foot.
    const GEMS = [['#FFE9FA', '#DDB1EE', '#8F6AC2', '#FFC48C'], ['#FFE3EC', '#F0A6C6', '#A9609F', '#FFB777'], ['#F1EBFF', '#BFB0F2', '#6F64B8', '#FFC48C']];
    const prism = (ink, x, lean, w, h, tone) => {
        const a = w / 2, neck = h - w * .92, X = x + lean * neck / h, tx = x + lean + a * .06, b = a * 1.02, up = (from, mid, to) => ink.grad(0, 2, 0, -h, from, mid, mid, to);
        ink.fill(up('#C46A6B', tone[1], tone[0]), poly(x - a * .82, 4, X - b, -neck, tx, -h, X - b * .3, -neck + a * .34, x - a * .26, 5));
        ink.fill(up(tone[3], tone[0], '#FFF7FF'), poly(x - a * .26, 5, X - b * .3, -neck + a * .34, tx, -h, X + b * .42, -neck + a * .28, x + a * .36, 5));
        ink.fill(up('#8E4A63', tone[2], tone[1]), poly(x + a * .36, 5, X + b * .42, -neck + a * .28, tx, -h, X + b, -neck, x + a * .82, 4));
        ink.fill(up(tone[3], tone[1], tone[1]), poly(x + a * .02, 5, X + b * .14, -neck * .74, X + b * .42, -neck + a * .3, x + a * .36, 5));
        ink.line('#FFFFFF', Math.max(1.4, w * .06), line(tx, -h + 3, X - b * .3, -neck + a * .34, x - a * .28, -h * .34)); ink.line(tone[0], 1.5, line(tx, -h + 1, X - b, -neck, x - a * .9, -h * .3));
    };
    // Glints are small four-pointed stars.
    const glint = (ctx, x, y, r, color = '#FFFFFF') => { if (r < .8) return; ctx.fillStyle = color; ctx.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; if (i) ctx.quadraticCurveTo(x, y, x + Math.sin(a) * r * .72, y - Math.cos(a) * r); else ctx.moveTo(x, y - r); } ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill(); };
    // Rises out of the ground: the height given already grows, so one drawing is stretched to it.
    TrailArt.kinds.crystal = (ctx, x, ground, w, h, o) => {
        const small = h < 100 && o.grown >= 1, full = small ? 70 : 180, seed = (o.seed || 0) % 6, t = calm(o), up = Math.max(0, Math.min(1, o.grown));
        const made = keep(ctx, 'crystal', w, full, seed, (made) => {
            const { body, foot } = made, inner = w - 40, widths = []; made.points = [];
            for (let at = 0, i = 0; at < inner - 9; i++) { const wide = Math.min(inner - at, 24 + some(seed, i + 100) * 19); widths.push([at + wide / 2 - inner / 2, wide]); at += wide; }
            const count = widths.length, back = [], front = [], best = Math.floor((.15 + some(seed, 2) * .7) * count);
            // Behind, a row that fills the gaps; then the tall ones; then short ones that lean out.
            for (let i = 0; i <= count; i++) back.push([-inner / 2 + inner * i / count, (i - count / 2) * 4, 24, full * (.68 + some(seed, i + 9) * .17), 2]);
            for (const [i, [px, wide]] of widths.entries()) { const high = i === best ? full : full * (.85 + some(seed, i) * .1), lean = (i - (count - 1) / 2) * 4 + (some(seed, i + 5) - .5) * 9; front.push([px, lean, wide * 1.2, high, Math.floor(some(seed, i + 60) * 2.99)]); made.points.push(px + lean, high / full); }
            front.sort((a, b) => a[3] - b[3]);
            made.best = best;
            for (const [px, lean, pw, ph, tone] of back) prism(body, px, lean, pw, ph, GEMS[tone]);
            for (const s of [-1, 1]) prism(body, s * (w / 2 - 21), s * 11, Math.min(24, w * .3), full * (.62 + some(seed, 30 + s) * .1), GEMS[s < 0 ? 0 : 2]);
            for (const [px, lean, pw, ph, tone] of front) prism(body, px, lean, pw, ph, GEMS[tone]);
            for (const s of [-1, 1]) prism(body, s * (w / 2 - 14), s * 9, Math.min(19, w * .26), full * (.33 + some(seed, 40 + s) * .1), GEMS[1]);
            // Broken ground round its foot, warm underneath.
            const stones = Math.max(4, Math.round(w / 19)); foot.fill('#F39A5E', oval(0, 2, w * .5, 6)); foot.fill('#FFD08A', oval(-2, 1, w * .36, 3.6));
            for (let i = 0; i < stones; i++) { const px = -w / 2 + w * (i + .5) / stones, s = 9 + some(seed, i + 50) * 7, y = 6 + some(seed, i + 60) * 3; foot.fill('#473B50', poly(px - s, y + 2, px - s * .7, y - s * .62, px + s * .2, y - s * .9, px + s, y - s * .2, px + s * .9, y + 3)); foot.fill('#8C788C', poly(px - s * .8, y - s * .1, px - s * .68, y - s * .6, px + s * .18, y - s * .86, px + s * .3, y - s * .4)); }
        });
        const rising = up > 0 && up < 1 ? Math.sin(o.time * 70) * (1 - up) * (o.quiet ? .6 : 2.4) : 0, shake = shiver(o);
        ctx.translate(x, ground); if (!o.knocked) shadow(ctx, w);
        ctx.save(); ctx.translate(rising + shake * 1.6, 0); ctx.scale(1, h / full); TrailArt.stamp(ctx, `crystal${w}x${full}s${seed}`, -w / 2 - 16, -full - 6, w + 32, full + 16, c => made.body.draw(c)); ctx.restore();
        if (o.knocked) return;
        ctx.save(); ctx.translate(-rising * .7, 0); TrailArt.stamp(ctx, `gemfoot${w}s${seed}`, -w / 2 - 20, -20, w + 40, 34, c => made.foot.draw(c)); ctx.restore();
        // A flash as it finishes growing, a ring when paws brush it, and now and then a twinkle.
        const done = up > .55 ? Math.sin((up - .55) / .45 * Math.PI) : 0, ring = o.ago < .6 ? Math.sin(o.ago / .6 * Math.PI) : 0;
        for (let i = 0; i < made.points.length; i += 2) {
            const main = i / 2 === made.best, idle = up >= 1 ? Math.max(0, Math.sin(t * 1.9 + i * 1.3 + seed) - .8) * 5 : 0, r = Math.max((main ? 24 : 0) * done, (main ? 22 : 14) * ring, idle * (small ? 7 : 10));
            glint(ctx, made.points[i], -h * made.points[i + 1] + (small ? 5 : 9), r);
        }
    };
    // A ball of cooling lava on the roll: dark crust, bright cracks, sparks left behind it.
    TrailArt.kinds.lavarock = (ctx, x, ground, w, h, o) => {
        const r = w / 2, R = 90, zoom = r / R, edge = (seed, k) => { const p = []; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, d = R * k * (.93 + .07 * some(seed, i)); p.push(Math.cos(a) * d, Math.sin(a) * d); } return poly(...p); };
        if (!o.knocked) TrailArt.shadow(ctx, x, ground, w);
        ctx.translate(x, ground - h / 2 + 1); ctx.scale(zoom, zoom);
        if (!o.quiet && !o.knocked) for (let i = 0; i < 6; i++) { const p = (o.time * 1.5 + i * .29) % 1; Art.ellipse(ctx, R * (.55 + p * .9), -R * .5 + R * 1.3 * some(4, i) - p * 44, 6 * (1 - p) + 1, 6 * (1 - p) + 1, i % 2 ? '#FFC277' : '#FF8A4C'); }
        ctx.rotate(o.rotation + (o.seed % 5));
        TrailArt.stamp(ctx, 'lavarock', -R - 4, -R - 4, R * 2 + 8, R * 2 + 8, c => {
            const p = paint(c), crust = edge(3, 1); p.fill('#FF8A4C', crust); p.within(crust);
            // Plates of crust with light showing between them.
            for (const [cx, cy, a, b, turn] of [[-46, -44, 44, 34, .5], [22, -62, 40, 26, -.2], [66, -14, 28, 40, .1], [44, 46, 40, 32, .7], [-18, 60, 38, 26, .2], [-68, 20, 26, 34, -.3], [-4, 2, 42, 34, .3]]) {
                const plate = (k, dx, dy) => { const q = []; for (let i = 0; i < 8; i++) { const t = i / 8 * TAU + turn, d = .82 + .24 * some(cx + 90, i); q.push(cx + dx + Math.cos(t) * a * k * d, cy + dy + Math.sin(t) * b * k * d); } return poly(...q); };
                p.fill('#D8553A', plate(1.1, 0, 0)); p.fill('#3A2B3C', plate(1, 0, 0)); p.fill('#5E4A5E', plate(.8, -3, -4)); p.fill('#85707F', plate(.42, -6, -8));
            }
            for (const [px, py, k] of [[16, -30, 6], [-32, 34, 5], [48, 14, 5], [-36, -8, 4]]) p.fill('#FFE2A6', oval(px, py, k, k * .8));
            p.out(); p.line('#FFC277', 3, edge(3, .985));
        }, zoom);
    };
    // A stone as big as a barn, cracked open, and the whole inside is crystal and light.
    TrailArt.kinds.geode = (ctx, x, ground, w, h, o) => TrailArt.giant(ctx, 'geode', x, ground, w, h, o, (c, even) => {
        const p = paint(c), { fill, line: rule, grad } = p, N = 17, CX = 6, CY = -96;
        // Points round the shell and round each layer inside it, sharing the same corners.
        const ring = (k, seed, rough) => { const q = []; for (let i = 0; i <= N; i++) { const v = i / N - .5, px = 207 * (Math.sin(v * Math.PI) * .55 + v * .9), y = dome(px), f = k + (some(seed, i) - .5) * rough; q.push([CX + (px - CX) * f, Math.min(4, CY + (y - CY) * f)]); } return q; };
        const flat = q => q.flat(), shell = ring(.995, 3, .025), mid = ring(.905, 5, .035), lip = ring(.81, 9, .06);
        fill('#3D3448', poly(-214, 8, ...flat(shell), 214, 8));
        // Rough facets, lit from the upper left.
        const face = (a, b, d, e, tone) => { const q = poly(...a, ...b, ...d, ...e); fill(tone, q); rule(tone, 1.6, q); };
        const lit = ['#8F7B90', '#9A859A', '#A590A2', '#BBA5B1', '#D0B9C0', '#E2CCCB', '#EFDCD4', '#F0DDD5', '#DEC9CB', '#C2ACB8', '#A892A4', '#907B91', '#7C6880', '#6B5871', '#5F4D66', '#5A4963', '#554560'], dim = ['#6F5D74', '#76637B', '#7D6A80', '#8C778B', '#9C8696', '#AB95A1', '#B7A1A9', '#B49EA8', '#A38D9D', '#8F7A8E', '#7E6A81', '#6E5B73', '#604E67', '#54445D', '#4B3C55', '#483952', '#45374F'];
        for (let i = 0; i < N; i++) { const up = some(12, i) > .5; face(shell[i], shell[i + 1], mid[i + 1], mid[i], lit[i]); if (up) face(shell[i], shell[i + 1], mid[i], mid[i], dim[i]); face(mid[i], mid[i + 1], lip[i + 1], lip[i], dim[i]); if (!up) face(mid[i], mid[i + 1], lip[i], lip[i], lit[i]); }
        rule('#FFF1E4', 4, line(...flat(shell.slice(3, 8))));
        // Inside: a golden heart, crystals growing from the wall toward it, then the bands of
        // colour round the opening, the way agate grows, which hide where the crystals start.
        const seat = (k, seed, rough) => { const q = ring(k, seed, rough); q[0][1] = q[N][1] = 6; return q; }, edge = seat(.8, 9, .05), hole = seat(.64, 17, .03);
        fill('#43304F', poly(...flat(seat(.82, 9, .05)))); p.within(poly(...flat(edge)));
        const glow = c.createRadialGradient(4, -120, 10, 4, -110, 200); glow.addColorStop(0, '#FFFFF0'); glow.addColorStop(.16, '#FFF0A8'); glow.addColorStop(.36, '#FFB866'); glow.addColorStop(.6, '#E8607C'); glow.addColorStop(.8, '#8E3A8E'); glow.addColorStop(1, '#5B2A78'); c.fillStyle = glow; c.fillRect(-220, -320, 440, 330);
        for (let i = 0; i < 15; i++) { const a = Math.PI * (1.01 + i * .07); fill(i % 2 ? '#FFE9A6' : '#FFD38A', poly(4 + Math.cos(a - .02) * 40, -112 + Math.sin(a - .02) * 40, 4 + Math.cos(a) * 150, -112 + Math.sin(a) * 140, 4 + Math.cos(a + .02) * 40, -112 + Math.sin(a + .02) * 40)); }
        const gem = (px, y, turn, pw, ph, tone) => { c.save(); c.translate(px, y); c.rotate(turn); prism(p, 0, 0, pw, ph, GEMS[tone]); c.restore(); };
        for (let i = 1; i < N; i++) { const [px, y] = edge[i], a = Math.atan2(-90 - y, 4 - px) + Math.PI / 2 + (some(21, i) - .5) * .5; if (y < -36) gem(CX + (px - CX) * .96, CY + (y - CY) * .96, a, 25 + 13 * some(22, i), 62 + 40 * some(23, i), i % 3); }
        p.out();
        const band = (from, to, tone) => { const path = poly(...flat(from)); path.addPath(poly(...flat(to))); c.fillStyle = tone; c.fill(path, 'evenodd'); }, at = k => edge.map((q, i) => { const g = hole[i]; return [q[0] + (g[0] - q[0]) * k, Math.min(6, q[1] + (g[1] - q[1]) * k)]; });
        band(edge, at(.26), grad(-150, -240, 150, 0, '#FFF9E8', '#FCE4CA', '#E9B99E')); band(at(.24), at(.56), grad(-150, -240, 150, 0, '#FFC98A', '#F59A5A', '#D86E4E')); band(at(.54), at(.74), grad(-150, -240, 150, 0, '#FFF0D2', '#FBD9B4', '#E0A088')); band(at(.72), hole, grad(0, -230, 0, 0, '#D9628A', '#9C3F96'));
        // The great ones stand up from the floor.
        for (const [px, lean, pw, ph, tone] of [[-128, -22, 27, 84, 2], [126, 24, 27, 80, 1], [-94, -15, 35, 118, 0], [96, 15, 33, 112, 2], [-42, -8, 40, 146, 2], [54, 9, 39, 136, 1], [6, 2, 50, 178, 0], [-68, -18, 28, 78, 1], [79, 16, 26, 72, 0], [-18, -7, 25, 66, 1], [33, 8, 23, 60, 2]]) prism(p, px, lean, pw, ph, GEMS[tone]);
        // Broken pieces of the lid, warm underneath, and a few points that came through the top.
        fill('#F39A5E', oval(0, 5, 176, 9)); fill('#FFD08A', oval(-4, 3, 120, 5));
        const stone = (px, y, k, seed) => { const q = []; for (let i = 0; i < 7; i++) { const a = -2.9 + i * TAU / 7, d = k * (.86 + some(seed, i) * .3); q.push(px + Math.cos(a) * d, y + Math.sin(a) * d * .74); } fill('#473B50', poly(...q)); fill('#8C788C', poly(q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7], px + k * .1, y - k * .1)); fill('#C9B0BA', poly(q[2], q[3], q[4], q[5], px - k * .06, y - k * .3)); };
        stone(-196, -8, 29, 2); stone(-160, 3, 19, 5); stone(-122, 7, 13, 8); stone(194, -9, 31, 3); stone(156, 4, 20, 6); stone(118, 7, 13, 9); stone(-60, 9, 9, 4); stone(66, 9, 10, 7);
        for (const [px, y, turn, pw, ph, tone] of [[-34, -296, -.42, 13, 32, 1], [-16, -302, -.12, 17, 48, 0], [6, -303, .16, 14, 36, 2], [118, -208, .72, 13, 30, 1], [130, -190, 1.0, 11, 22, 0]]) gem(px, y, turn, pw, ph, tone);
        for (const [px, y, k] of [[-30, -300, 15], [12, -302, 13], [122, -198, 13]]) { fill('#5F4D66', poly(px - k, y + 9, px - k * .5, y - 4, px + k * .6, y - 3, px + k, y + 9)); fill('#D9C1C7', poly(px - k * .8, y + 5, px - k * .46, y - 4, px + k * .4, y - 3, px + k * .2, y + 4)); }
        tuft(p, -178, 4, 24, ['#E9896B', '#FFC39A', '#C9729A'], 6, -4); tuft(p, 176, 5, 20, ['#E9896B', '#FFC39A', '#C9729A'], 5, 4);
    }, (c, even, shake) => {
        // Points of light wink all over it, one after another, and sparks drift up and out.
        const t = calm(o), wake = Math.abs(shake);
        for (let i = 0; i < 9; i++) { const [px, y, r] = [[8, -178, 36], [-50, -148, 25], [63, -138, 25], [-109, -120, 20], [111, -114, 20], [-20, -326, 20], [-70, -218, 17], [80, -212, 17], [4, -236, 24]][i], wink = o.quiet ? (i % 3 ? .35 : .8) : Math.max(0, Math.sin(t * 2.3 + i * 1.9)) ** 3; even(px, y, () => glint(c, 0, 0, r * Math.min(1, wink + wake))); }
        if (!o.quiet) for (let i = 0; i < 6; i++) { const q = (t * .2 + i * .17) % 1; even(Math.sin(i * 2.4) * 80 + Math.sin(t * 1.4 + i) * 9, -120 - q * 190, () => glint(c, 0, 0, 9 * Math.sin(q * Math.PI), '#FFE7A0')); }
    });
    // A clump of basalt columns with ridge flowers on top.
    stand('basalt', ({ side, body, tips, foot }, w, h, seed) => {
        const top = TOP - h, count = Math.max(3, Math.round(w / 29)), gap = w / count;
        const hex = (x, y, pw, tones, ink = body) => {
            const a = pw / 2, d = pw * .17; ink.fill(ink.grad(0, y, 0, 0, tones[1], tones[1], '#6E5C72'), poly(x - a * .46, y + d, x + a * .5, y + d, x + a * .5, 5, x - a * .46, 5));
            ink.fill(ink.grad(0, y, 0, 0, tones[0], '#B49AA8', '#86707F'), poly(x - a, y, x - a * .46, y + d, x - a * .46, 5, x - a, 3)); ink.fill(ink.grad(0, y, 0, 0, '#6C5B73', tones[2], STONE.deep), poly(x + a * .5, y + d, x + a, y, x + a, 3, x + a * .5, 5));
            ink.fill(tones[3], poly(x - a, y, x - a * .46, y - d, x + a * .5, y - d, x + a, y, x + a * .5, y + d, x - a * .46, y + d)); ink.line('#FFF1E4', 1.8, line(x + a * .4, y - d, x - a * .46, y - d, x - a, y, x - a * .46, y + d));
            for (let k = 0; k < 2; k++) { const yy = y * (.72 - k * .34) + some(seed, x + k) * 12; ink.line('#4B3F55', 1.7, line(x - a, yy - d, x - a * .46, yy, x + a * .5, yy, x + a, yy - d)); }
        };
        const tone = [STONE.lit, '#A08A9E', STONE.dark, '#F2DAD2'];
        // Broken ones step down to the ground on both sides.
        for (const s of [-1, 1]) { const y1 = -Math.min(h * .3, 56) - some(seed, s + 3) * 9, y2 = -Math.min(h * .14, 24) - some(seed, s + 5) * 7; hex(s * (w / 2 + 8), y1, 25, tone, side); hex(s * (w / 2 + 30), y2, 23, ['#DCC2C9', '#AE97A8', '#66556F', '#FFE7DC'], side); }
        for (let i = 0; i < count; i++) hex(-w / 2 + gap * (i + .5), top + (Math.abs(i - (count - 1) / 2) < 1 ? 5 : 6 + some(seed, i) * 9), gap * 1.05, tone);
        if (w > 96) { const near = Math.max(2, count - 2), g = (w - gap * 1.1) / near; for (let i = 0; i < near; i++) hex(-w / 2 + gap * .55 + g * (i + .5), top * (.3 + some(seed, i + 40) * .26), Math.min(g * .92, 38), ['#DCC2C9', '#AE97A8', '#66556F', '#FFE7DC']); }
        // Warmth in the cracks at the foot.
        for (let i = 1; i < count; i += 2) { const x = -w / 2 + gap * i; body.line('#FFB36F', 2.6, line(x, 2, x - 1, -18 - some(seed, i) * 20)); }
        // Heather and dry grass in the hollows on top.
        const clumps = w > 130 ? [-.3, .1, .37] : [-.2, .28];
        for (const [i, f] of clumps.entries()) {
            const x = w * f + (some(seed, i + 9) - .5) * 10, tall = 26 - i * 4; tips.fill('#7A5A78', soft([x - 19, top + 9, x - 12, top - 3, x, top - 6, x + 13, top - 3, x + 20, top + 9]));
            tuft(tips, x - 3, top + 3, tall, ['#E9D6A2', '#C9A877', '#F4E8C0'], 6, 5);
            for (let k = 0; k < 7; k++) { const px = x - 15 + k * 5, py = top - 3 - some(seed, k + i * 9 + 20) * 11; tips.fill(k % 2 ? '#F0B7D2' : '#D584AE', oval(px, py, 3.6, 3)); }
        }
        foot.fill('#574A60', soft([-w / 2 - 56, 8, -w / 2 - 46, -6, -w / 2 - 20, -2, -w * .3, -5, -w * .1, 4, w * .14, -5, w * .34, -2, w / 2 + 20, -5, w / 2 + 48, -4, w / 2 + 57, 8])); foot.fill('#8E7A8B', soft([-w / 2 - 50, 2, -w / 2 - 42, -6, -w / 2 - 18, -4, -w / 2 - 10, 1])); foot.fill('#8E7A8B', soft([w * .04, 2, w * .14, -4, w * .24, 1]));
    }, null, 62);
    // A mound of dark rock, still warm inside: the light shows through every crack, brightest low
    // down. The rocks fit together like a dry-stone wall, large ones at the foot.
    stand('cinders', ({ body, foot }, w, h, seed) => {
        const roof = [-w / 2 - 5, 7]; for (let i = 1; i < 14; i++) { const a = Math.sin((i / 14 - .5) * Math.PI), out = some(seed, i) * 7 - 1; roof.push(a * (w / 2 + out), -(h + (i === 7 ? 1 : out)) * (1 - a * a)); } roof.push(w / 2 + 5, 7);
        body.fill(body.grad(0, -h, 0, 4, '#E8643F', '#FF9A46', '#FFC95E', '#FFE79A'), run(roof.map((v, i) => i % 2 ? Math.min(7, v + 2) : v * .985), true));
        // One heart for each rock, in loose courses; a rock is everything nearer its own heart than any other.
        const hearts = [], rows = h < 138 ? 3 : 4;
        for (let k = 0; k < rows; k++) { const up = h * [[.13, .45, .8], [.1, .34, .6, .86]][rows - 3][k], tall = h / rows, wide = TrailArt.half(w, h, up), n = Math.max(1, Math.round(wide * 2 / (tall * (1.28 - k * .06)))); for (let i = 0; i < n; i++) hearts.push([(n > 1 ? (i + .5) / n * 2 - 1 : (some(seed, k) - .5) * .3) * wide + (some(seed + k, i) - .5) * tall * .62, -up + (some(seed + k, i + 30) - .5) * tall * .56, tall]); }
        hearts.forEach(([hx, hy, tall], i) => {
            let rock = []; for (let k = 0; k < roof.length; k += 2) rock.push([roof[k], roof[k + 1]]);
            hearts.forEach(([ox, oy], j) => { if (j === i) return; const nx = ox - hx, ny = oy - hy, mid = (ox * ox + oy * oy - hx * hx - hy * hy) / 2, side = q => q[0] * nx + q[1] * ny - mid, next = [];
                rock.forEach((q, k) => { const r = rock[(k + 1) % rock.length], a = side(q), b = side(r); if (a <= 0) next.push(q); if (a * b < 0) { const t = a / (a - b); next.push([q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t]); } }); rock = next; });
            if (rock.length < 3) return;
            const cx = rock.reduce((v, q) => v + q[0], 0) / rock.length, cy = rock.reduce((v, q) => v + q[1], 0) / rock.length, crack = 4.2 + 2 * Math.max(0, 1 + cy / h), stone = (inset, dx, dy, color) => { const path = run(at(inset + 3, dx, dy).flat(), true); body.fill(color, path); body.line(color, 6, path); return path; };
            const at = (inset, dx = 0, dy = 0) => rock.map(([x, y]) => { const l = Math.hypot(x - cx, y - cy) || 1, k = Math.max(.2, 1 - inset / l); return [cx + (x - cx) * k + dx, cy + (y - cy) * k + dy]; }), tone = [['#5A4652', '#806571', '#CBA5A3'], ['#645059', '#8D707A', '#DCB6AC'], ['#523F4C', '#765C69', '#BE9998']][Math.floor(some(seed, i + 50) * 3)];
            stone(crack - 1, 0, 0, '#33262F'); const front = stone(crack + 2, -.8, -1.4, tone[0]);
            // The upper left of each rock has the light.
            const face = at(crack + 6, -1, -2), lit = face.filter(([x, y]) => (x - cx) * .5 + (y - cy) < 1); if (lit.length < 2) return;
            body.within(front); body.fill(tone[1], run([...face.map(([x, y]) => [x - tall * .1, y - tall * .17]).flat()], true)); body.out();
            lit.sort((p, q) => p[0] - q[0]); body.line(tone[2], Math.max(2.2, tall * .06), run(lit.slice(0, Math.max(2, Math.ceil(lit.length * .7))).map(([x, y]) => [cx + (x - cx) * .86, cy + (y - cy) * .86]).flat(), false));
            // Here and there a crack runs on into the rock.
            const inner = at(0).filter(([x, y]) => y < 0 && Math.abs(x) < TrailArt.half(w, h, -y) - 5); if (inner.length && some(seed, i + 70) > .55) { const [x, y] = inner[Math.floor(some(seed, i + 80) * inner.length)], split = line(x, y, x + (cx - x) * .42 + 3, y + (cy - y) * .3, x + (cx - x) * .6 - 2, y + (cy - y) * .72); body.line('#FF8E42', 4.4, split); body.line('#FFE08C', 2, split); }
        });
        for (const [s, x, r] of [[-1, 6, 11], [-1, 24, 7], [1, 8, 9], [1, 23, 12]]) { const px = s * (w / 2 + x - 4); foot.fill('#33262F', poly(px - r, 7, px - r * .7, 7 - r, px + r * .3, 7 - r * 1.25, px + r, 7 - r * .4, px + r * .9, 8)); foot.fill('#866A75', poly(px - r * .7, 4, px - r * .5, 7 - r * .95, px + r * .25, 7 - r * 1.15, px + r * .3, 4)); }
        foot.line('#FFB35F', 3, line(-w * .3, 8, -w * .12, 9.5)); foot.line('#FFB35F', 3, line(w * .1, 9.5, w * .27, 8));
    });
    const cinders = TrailArt.kinds.cinders;
    TrailArt.kinds.cinders = (ctx, x, ground, w, h, o) => {
        cinders(ctx, x, ground, w, h, o); if (o.quiet || o.knocked) return;
        for (let i = 0; i < 3; i++) { const p = (o.time * .34 + i * .37) % 1; Art.ellipse(ctx, w * (i * .16 - .16) + Math.sin(o.time * 2 + i * 2) * 5, 8 - h * (i === 1 ? 1 : .9) - p * 40, 2.6 * (1 - p) + .4, 2.6 * (1 - p) + .4, '#FFC277'); }
    };

    // One puff of warm air: a soft cloud bent like a bow, coral below and golden where it is lit.
    const puff = c => {
        const cloud = (color, lobes, dx, dy, k) => { c.fillStyle = color; c.beginPath(); for (const [x, y, r] of lobes) { c.moveTo(x + dx + r * k, y + dy); c.arc(x + dx, y + dy, r * k, 0, TAU); } c.fill(); }, whole = [[-31, 11, 13], [31, 11, 13], [-16, 13, 13], [16, 13, 13], [-19, -1, 18], [19, -1, 18], [0, 8, 17], [0, -10, 23]];
        cloud('#E06A50', whole, 0, 3.4, 1); cloud('#FF9E62', whole, 0, 0, .96); cloud('#FFC07A', whole.slice(4), -1, -4, .84); cloud('#FFE2A6', whole.slice(7), -4, -4, .7);
    };
    // A round stone mouth that breathes warm air and lifts the dog.
    TrailArt.vent = (ctx, x, ground, w, o) => {
        const t = calm(o), kick = o.rebound || 0;
        const made = keep(ctx, 'vent', w, 0, 0, ({ body, tips, foot }) => {
            // A low cone built up by the warm air itself, in pale mineral steps.
            const a = w / 2, step = (y, rx, drip, top, light, dark) => { const p = [-rx, y]; for (let i = 0; i <= 12; i++) p.push(-rx + rx * 2 * i / 12, y + drip * (i % 2 ? 1 : .35) * (.7 + some(4, i + rx) * .5) + 8 * Math.sin(Math.PI * i / 12)); p.push(rx, y); foot.fill(foot.grad(-rx, 0, rx, 0, top, light, dark), soft(p)); };
            body.fill('#5F4D62', oval(0, -28, a * .62, 11.5)); body.fill('#F6DCC6', oval(-1, -29, a * .6, 10.5));
            tips.fill('#7C3F58', oval(0, -27.6, a * .5, 8)); tips.fill('#DE858C', oval(0, -26, a * .43, 6)); tips.fill('#FFD8B4', oval(0, -24.8, a * .32, 4)); // rosy, so it isn't taken for a fissure
            foot.fill(foot.grad(-a, 0, a, 0, '#A08A9A', '#7E6A80', '#54465C'), soft([-a - 3, 6, -a * .98, -5, -a * .78, -14, -a * .64, -28, -a * .4, -21, 0, -17.6, a * .4, -21, a * .64, -28, a * .78, -14, a * .98, -5, a + 3, 6, 0, 13]));
            step(-9, a * .84, 9, '#EBC9B4', '#D3A79A', '#9C7480'); step(-20, a * .69, 8, '#FBE3CB', '#EFC2A6', '#B88583');
            foot.line('#FFF6E6', 4.4, bow(-a * .6, -27, 0, -9.5, a * .6, -27)); foot.line('#EFA59A', 2, bow(-a * .5, -27, 0, -13.6, a * .5, -27));
            for (const [f, y, r] of [[-1, 4, 8], [-.84, 7, 6], [.95, 4, 8], [.78, 8, 6]]) { foot.fill('#43374C', oval(a * f + 1, y + 1.4, r, r * .7)); foot.fill('#A58D9B', oval(a * f, y, r * .86, r * .54)); }
            tuft(foot, -a * .9, 3, 17, ['#E9896B', '#FFC39A', '#C9729A'], 5, -3); tuft(foot, a * .9, 3, 13, ['#E9896B', '#FFC39A'], 4, 3);
        });
        ctx.save(); ctx.translate(x, ground); Art.ellipse(ctx, 4, 7, w * .56, 8, 'rgba(35,31,34,0.18)');
        ctx.scale(1 - kick * .04, 1 + kick * .12); made.body.draw(ctx); made.tips.draw(ctx);
        // Its breath: plump puffs, each bent like an arrow head, that swell out of the mouth, go up
        // one behind the other and shrink to nothing. Solid all through, so the picture behind stays
        // clear, and always pointing up. Just after it has lifted the dog, one great gust.
        const reach = o.ready ? 178 : 60 + kick * 230, puffs = 3;
        for (let i = 0; i < puffs; i++) {
            const p = o.quiet ? (.12 + i * .3) : (t * (.52 + kick * .5) + i / puffs) % 1, size = w / 150 * (.66 + .5 * p) * Math.min(1, p * 7) * Math.min(1, (1 - p) * 2.6); if (size < .06) continue;
            ctx.save(); ctx.translate(Math.sin(p * 5 + i * 1.7) * (o.quiet ? 0 : 5), -26 - p * reach); ctx.scale(size, size * (1 + kick * .2)); TrailArt.stamp(ctx, 'puff', -58, -36, 116, 76, puff, 1.1); ctx.restore();
        }
        // A few sparks ride up on the sides.
        for (let i = 0; i < (o.quiet ? 3 : 7); i++) {
            const p = o.quiet ? .3 + i * .2 : (t * (.62 + kick * .3) + i * .147) % 1, side = i % 2 ? 1 : -1, px = side * w * (.2 + .13 * some(3, i) + p * .08) + Math.sin(t * 3 + i * 2) * 3;
            glint(ctx, px, -30 - p * (reach + 30), (5 + 4 * some(5, i)) * Math.min(1, p * 6, (1 - p) * 2.6), i % 3 ? '#FFD66E' : '#FFF6DC');
        }
        made.foot.draw(ctx); ctx.restore();
    };

    // A big red cap on a fat stem. It bobs a little by itself, sinks under paws and springs back.
    TrailArt.mushroom = (ctx, x, ground, w, o) => {
        const t = calm(o), kick = o.rebound || 0, sink = o.press || 0, a = w / 2;
        const made = keep(ctx, 'mushroom', w, 0, 0, ({ body, tips, foot }) => {
            body.fill(body.grad(-26, 0, 26, 0, '#FFF3D8', '#EBD3A8', '#B99A70'), soft([-19, 6, -25, -4, -17, -16, -15, -40, 15, -40, 17, -16, 26, -4, 20, 6]));
            body.line('#CDB285', 2.2, bow(-5, -34, -8, -18, -7, -4)); body.line('#CDB285', 2.2, bow(7, -34, 8, -20, 10, -6));
            // Gills, seen from a little below.
            tips.fill('#E9C9A0', soft([-a * .9, -27, -a * .5, -20, 0, -17, a * .5, -20, a * .9, -27, a * .4, -36, -a * .4, -36]));
            for (let i = -5; i <= 5; i++) tips.line('#C79B73', 2, line(i * a * .145, -29, i * a * .115, -20.5 + Math.abs(i) * .7));
            const cap = new Path2D(); cap.moveTo(-a, -27); cap.bezierCurveTo(-a * 1.03, -48, -a * .62, -74, 0, -74); cap.bezierCurveTo(a * .62, -74, a * 1.03, -48, a, -27); cap.bezierCurveTo(a * .74, -19, a * .5, -32, 0, -31); cap.bezierCurveTo(-a * .5, -32, -a * .74, -19, -a, -27); cap.closePath();
            tips.fill(tips.grad(-a * .7, -74, a * .8, -20, '#FF8A66', '#E8503F', '#A92E3A'), cap);
            tips.within(cap); tips.line('#FFB08C', 5, bow(-a * .86, -38, -a * .52, -71, a * .1, -72));
            for (const [px, py, rx, ry] of [[-.62, -44, 11, 9], [-.24, -62, 13, 8], [.2, -48, 15, 10], [.58, -58, 9, 7], [.78, -37, 9, 8], [-.3, -36, 8, 5]]) { tips.fill('#D9A98C', oval(a * px + 1.6, py + 2, rx, ry)); tips.fill('#FFF6E3', oval(a * px, py, rx, ry)); }
            tips.out();
            tuft(foot, -30, 5, 20, ['#6FA04A', '#9CC463', '#4F7F3E'], 5, -3); tuft(foot, 31, 5, 16, ['#6FA04A', '#9CC463'], 4, 3);
            foot.fill('#B9A07A', oval(41, 1, 4, 5)); foot.fill('#E8503F', soft([31, -3, 35, -12, 41, -14, 47, -12, 51, -3, 41, -1])); foot.fill('#FFF6E3', oval(39, -9, 2.4, 2));
        });
        const press = Math.max(-.16, Math.min(.42, sink * .34 - kick * .16 * Math.cos(t * 26)));
        ctx.save(); ctx.translate(x, ground); Art.ellipse(ctx, 4, 6, w * .5, 7, 'rgba(35,31,34,0.18)');
        made.body.draw(ctx); ctx.save(); ctx.translate(0, press * 34); ctx.scale(1 + press * .16, 1 - press + (o.ready ? Math.sin(t * 3.2) * .018 : 0)); made.tips.draw(ctx); ctx.restore();
        made.foot.draw(ctx); ctx.restore();
    };

    // ---- Pieces ---------------------------------------------------------------------------------
    // What these trails break into when a dog with Super Paws comes through (TrailArt.breaks).
    const bit = (name, make) => { TrailArt.bits[name] = c => make(paint(c), c); };
    bit('pile', p => { p.fill(POSTS[0][1], box(-26, -9, 47, 19, 4)); p.fill(p.grad(0, -9, 0, 10, POSTS[2][0], POSTS[0][1], POSTS[0][2]), box(-26, -9, 47, 19, 4)); p.line(POSTS[0][2], 1.6, line(-20, 2, 8, 3)); p.fill(POSTS[0][2], oval(21, .5, 5.6, 9.6)); p.fill(POSTS[2][3], oval(20.4, 0, 4.4, 8)); p.line('#94714A', 5, line(-8, -10, -7, 11)); p.line('#F1DDAE', 3, line(-8, -10, -7, 11)); });
    bit('float', p => { p.line('#94714A', 3, line(0, -14, 2, -25)); p.fill('#A9432F', oval(0, 0, 17)); p.fill('#EB7A55', oval(-1.4, -1.4, 14.6)); p.fill('#FFC9A0', oval(-6, -7, 5, 3.4, -.6)); });
    bit('rope', p => { const q = new Path2D(); q.moveTo(-24, 6); q.bezierCurveTo(-16, -22, 14, -20, 10, 2); q.bezierCurveTo(7, 17, -10, 12, -3, 0); q.bezierCurveTo(4, -9, 18, 4, 25, 12); p.line('#94714A', 8, q); p.line('#F1DDAE', 5, q); });
    bit('drift', p => { bole(p, -21, 4, 21, -4, 10, DRIFT[0], 2); p.fill(DRIFT[0][2], oval(-22, 4, 6, 10)); p.fill(DRIFT[0][3], oval(-22.6, 4, 4.4, 8)); });
    bit('disc', p => cut(p, 0, 0, 22, DRIFT[2], 1)); bit('horn', p => { bough(p, -23, 12, 0, 4, 21, -14, 4.6, DRIFT[2]); bough(p, -2, 5, 8, 10, 22, 8, 3.2, DRIFT[2]); bough(p, 2, 2, 0, -8, 5, -20, 3, DRIFT[2]); });
    bit('star', p => starfish(p, 0, 0, 20, '#B9502F', '#F08A5B')); bit('kelp', p => { p.fill('#4F7142', soft([-25, 3, -12, -8, 4, 2, 25, -9, 22, 2, 4, 12, -12, 3])); p.line('#9DBE62', 2.4, bow(-20, 1, -4, -2, 20, -5)); });
    bit('bark', p => { // a torn slab: ridged outside, pale along the edge where it came away
        p.fill('#E6C08C', poly(-27, 4, -20, 13, -12, 9, 0, 14, 11, 10, 20, 14, 27, 5, 20, 2, -20, 2)); p.fill(p.grad(0, -13, 0, 9, BARK[0][0], BARK[0][1], BARK[0][2]), poly(-27, 4, -21, -2, -25, -8, -15, -12, 2, -14, 17, -12, 26, -7, 21, -1, 27, 5, 14, 8, 0, 9, -14, 7));
        for (const [x0, y0, x1, y1] of [[-18, -5, 4, -7], [-13, 2, 12, 2], [6, -3, 20, -4]]) p.line('#4B3226', 2.6, bow(x0, y0, (x0 + x1) / 2, y0 - 2.4, x1, y1)); p.line('#E0B27E', 2.2, bow(-12, -10.4, 2, -12.4, 15, -10));
    });
    bit('round', p => cut(p, 0, 0, 23, BARK[0], 2)); bit('spike', p => { p.fill(BARK[0][4], poly(-25, 5, 21, -10, 25, 0, -5, 9)); p.fill(BARK[0][3], poly(-25, 4, 20, -9, 21, -4)); });
    bit('moss', p => { p.fill(LEAF[0], soft([-22, 5, -16, -10, 3, -14, 20, -7, 24, 6, 13, 9, 8, 18, 1, 9, -8, 16, -13, 8])); p.fill(LEAF[2], soft([-19, 2, -13, -10, 3, -13, 17, -7, 19, 1, 8, 4, -6, 6])); p.line(LEAF[3], 2.6, bow(-12, -6, 0, -12, 11, -8)); });
    bit('toadstool', p => { p.line('#C9AE84', 11, line(0, 20, 0, -2)); p.line('#FFF1D6', 7.6, line(-1, 20, -1, -2)); p.fill('#8F2F2F', soft([-22, 2, -18, -15, 0, -24, 19, -15, 23, 2, 0, 6])); p.fill('#E8503F', soft([-20, 0, -16, -14, -1, -23, 15, -13, 18, -1, 0, 2])); for (const [x, y, k] of [[-9, -9, 4], [4, -16, 3.6], [10, -6, 3.2]]) p.fill('#FFF6E3', oval(x, y, k, k * .8)); });
    bit('leaf', p => { p.fill('#4E7A38', soft([-23, 7, -8, -13, 14, -14, 24, -8, 12, 9, -8, 13])); p.fill('#A9C95F', soft([-20, 5, -7, -12, 13, -13, 21, -8, 5, 1])); p.line('#6F9A41', 2, line(-20, 6, 20, -8)); });
    bit('clod', p => { p.fill('#4A3327', poly(-23, 5, -19, -9, -9, -16, 6, -15, 20, -9, 23, 4, 13, 14, -4, 17, -16, 13)); p.fill('#93684A', poly(-20, 2, -17, -9, -8, -15, 6, -14, 17, -8, 12, 2, -2, 6, -13, 8)); p.fill('#B98A62', poly(-15, -8, -8, -13, 5, -12, -2, -6)); p.fill('#E0D0AA', oval(7, 2, 4, 3)); p.line('#7DA04A', 3, line(-12, -14, -15, -23)); p.line('#A9C95F', 3, line(-8, -15, -8, -25)); p.line('#7DA04A', 3, line(-4, -15, 0, -22)); });
    bit('root', p => { bough(p, -24, 8, -4, -12, 8, 2, 4.4, ['#F6D6A0', '#BB875A', '#5B3E2D']); bough(p, 8, 2, 14, 8, 25, 0, 3, ['#F6D6A0', '#BB875A', '#5B3E2D']); });
    for (const [i, name] of ['shard0', 'shard1', 'shard2'].entries()) bit(name, (p, c) => { c.translate(0, 25); prism(p, 0, 0, 23 - i * 2, 52 - i * 5, GEMS[i]); });
    bit('column', p => { const a = 12; p.fill('#B49AA8', poly(-a, -15, -a * .46, -10, -a * .46, 22, -a, 18)); p.fill('#8E7990', poly(-a * .46, -10, a * .5, -10, a * .5, 22, -a * .46, 22)); p.fill('#5C4D66', poly(a * .5, -10, a, -15, a, 18, a * .5, 22)); p.fill('#FFE7DC', poly(-a, -15, -a * .46, -20, a * .5, -20, a, -15, a * .5, -10, -a * .46, -10)); });
    bit('heather', p => { tuft(p, 0, 16, 30, ['#E9D6A2', '#C9A877', '#F4E8C0'], 5, 2); for (let i = 0; i < 7; i++) p.fill(i % 2 ? '#F0B7D2' : '#D584AE', oval(-14 + i * 4.6, -9 - some(3, i) * 10, 4.6, 4)); });
    bit('rock', p => { p.fill('#473B50', poly(-23, 8, -18, -12, 3, -19, 22, -8, 19, 12, -6, 17)); p.fill('#8C788C', poly(-20, 4, -16, -12, 3, -18, 9, -3, -4, 8)); p.fill('#D9C1C7', poly(-16, -12, 3, -18, 9, -8, -6, -5)); });
    bit('ember', p => { p.fill('#43313F', poly(-20, 7, -16, -11, 4, -16, 20, -6, 17, 11, -5, 15)); p.fill('#A37F86', poly(-17, 1, -14, -10, 3, -14, 10, -5, -4, 3)); p.line('#FFB35F', 3.4, line(-8, 9, 0, 3, 6, 8, 14, 1)); });
    bit('sand', p => { p.fill(SAND.shade, poly(-20, 7, -17, -8, -4, -14, 10, -11, 17, 2, 10, 14, -8, 15)); p.fill(SAND.light, poly(-18, 4, -15, -8, -4, -13, 9, -10, 13, 0, 3, 7, -10, 7)); p.fill('#FFF3CC', poly(-14, -5, -4, -11, 5, -9, -4, -4)); for (const [x, y, d] of [[21, -11, 4.6], [25, 4, 3.4], [-24, -10, 3.6], [19, 17, 3.8], [-20, 17, 3], [4, -22, 3.4]]) { p.fill(SAND.shade, oval(x + 1, y + 1.2, d)); p.fill('#FFE1A0', oval(x, y, d * .9)); } });
    bit('turret', p => { p.fill(p.grad(-18, 0, 18, 0, SAND.lit, SAND.light, SAND.shade), poly(-18, 25, -15, -12, 15, -12, 18, 25, 4, 19)); for (const x of [-17, -5.4, 6.4]) p.fill(x > 4 ? SAND.mid : SAND.lit, box(x, -22, 10.6, 15, 2)); p.fill(p.grad(-18, 0, 18, 0, SAND.lit, SAND.light, SAND.shade), box(-17, -13, 34, 9, 3)); p.fill(SAND.dark, soft([-4.6, 14, -4.6, 2, 0, -2, 4.6, 2, 4.6, 14])); });
    bit('scallop', p => scallop(p, 0, 2, 20, 0, SHELLS[0])); bit('bucket', p => { p.fill('#2F6FA8', poly(-18, -14, 18, -14, 12, 21, -12, 21)); p.fill('#5BB4E8', poly(-16, -14, 6, -14, 3, 21, -11, 21)); p.fill('#1F4F7F', oval(0, -14, 18, 5.4)); p.fill('#FFD66E', oval(0, 3, 5.6, 5.6)); });
    bit('gull', (p, c) => { c.translate(-20, 24); c.scale(.8, .8); TrailArt.banner(c, 48, 0, true, ['#1F7F8E', '#46C0C4', '#A6EBE0']); });

    // A crab thrown out of the heap lands on its feet, none the worse, and scuttles off.
    const tumble = (ctx, x, floor, k, age, i, quiet, crown) => {
        const p = some(17, i), up = TrailArt.thrown(330 + 300 * p, age, 20 + 60 * p), y = floor - up; ctx.save(); ctx.translate(x + (p - .4) * 250 * age, y); ctx.scale(k, k);
        if (up > 0 && !quiet) { ctx.translate(0, -24); ctx.rotate(Math.sin(age * 9 + i) * .5); ctx.translate(0, 24); } onecrab(ctx, i % 3, age + i, up > 0 ? 0 : 1, up > 0 && i % 2 === 0, i); if (crown) crowned(ctx); ctx.restore();
    };
    const crowned = c => { c.fillStyle = '#D98A1E'; c.beginPath(); c.moveTo(-13, -56); c.lineTo(-16, -78); c.lineTo(-7, -68); c.lineTo(0, -82); c.lineTo(7, -68); c.lineTo(16, -78); c.lineTo(13, -56); c.fill(); c.fillStyle = '#FFD84E'; c.beginPath(); c.moveTo(-12, -58); c.lineTo(-14, -74); c.lineTo(-6.5, -66); c.lineTo(0, -78); c.lineTo(5, -67); c.lineTo(8, -58); c.fill(); };
    // The owl of the old oak, wide awake now and on its way up out of there.
    const flown = (ctx, x, y, k, age, quiet) => {
        const beat = quiet ? -.3 : Math.sin(age * 26); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(.12);
        for (const s of [-1, 1]) { ctx.save(); ctx.scale(s, 1); ctx.translate(20, -2); ctx.rotate(beat * .7 - .25); ctx.fillStyle = '#6B422C'; ctx.beginPath(); ctx.moveTo(0, -11); ctx.quadraticCurveTo(34, -30, 62, -14); ctx.lineTo(53, -3); ctx.lineTo(49, 5); ctx.lineTo(39, 9); ctx.lineTo(31, 15); ctx.quadraticCurveTo(12, 17, 0, 11); ctx.fill(); ctx.fillStyle = '#C08A58'; ctx.beginPath(); ctx.moveTo(0, -9); ctx.quadraticCurveTo(32, -26, 56, -13); ctx.quadraticCurveTo(30, -4, 0, 5); ctx.fill(); ctx.restore(); }
        TrailArt.stamp(ctx, 'owl', -34, -54, 68, 96, c => {
            const p = paint(c); p.fill('#8A5A3C', soft([-25, 26, -30, -8, -24, -30, 0, -37, 25, -30, 31, -8, 26, 26, 0, 37])); p.fill('#C08A58', soft([-23, 24, -28, -8, -22, -29, -2, -35, 20, -28, 24, -8, 20, 24, 0, 33])); p.fill('#F6E3BE', soft([-16, 26, -17, 6, 0, 0, 17, 6, 16, 26, 0, 32])); for (const [px, y] of [[-8, 10], [1, 9], [9, 10], [-4, 18], [5, 18]]) p.line('#C08A58', 2.6, line(px - 3, y, px, y + 3.6, px + 3, y));
            for (const e of [-1, 1]) { p.fill('#8A5A3C', oval(e * 12, -14, 15.6)); p.fill('#FFF1D2', oval(e * 11.7, -14.6, 13.6)); p.fill('#FFC94A', oval(e * 11.4, -14.6, 8.6)); p.fill('#2C1C1A', oval(e * 11.4, -14.6, 5.4)); p.fill('#FFFFFF', oval(e * 11.4 - 2, -16.8, 1.9)); } p.fill('#C96F2C', poly(-5, -10, 5, -10, 0, 0)); p.fill('#F6A84B', poly(-4, -10.6, 2.6, -10.6, -1, -3));
            p.fill('#5F3E29', soft([-23, -29, -20, -43, 0, -51, 22, -43, 24, -29, 0, -25])); p.fill('#9A6B40', soft([-21, -31, -18, -43, 0, -50, 17, -43, 19, -31, 0, -28]));
        }, k / 1.4); ctx.restore();
    };
    Object.assign(TrailArt.breaks, {
        groyne: { many: ['pile', 'rope', 'pile', 'spike', 'pile', 'sand'], once: ['float', 'gull'], size: 1.25 },
        driftpile: { many: ['drift', 'disc', 'horn', 'disc', 'drift', 'kelp'], once: ['star'], size: 1.2 },
        driftwood: { many: ['drift', 'disc', 'horn'], once: [], size: .9 },
        stump: { many: ['bark', 'spike', 'bark', 'moss', 'bark', 'spike', 'leaf'], once: ['round', 'toadstool'], size: 1.25 },
        logpile: { many: ['round', 'round', 'bark', 'round', 'moss'], once: ['toadstool', 'leaf'], size: 1.3 },
        log: { many: ['bark', 'spike', 'leaf'], once: ['round'], size: .85 },
        rootwall: { many: ['clod', 'root', 'clod', 'leaf', 'clod'], once: [], size: 1.2 },
        crystal: { many: ['shard0', 'shard1', 'shard2', 'rock'], once: [], size: 1.2 },
        basalt: { many: ['column', 'rock', 'column', 'heather'], once: ['heather'], size: 1.25 },
        cinders: { many: ['ember', 'rock', 'ember'], once: [], size: 1.3 }, lavarock: { many: ['ember', 'rock', 'ember', 'ember'], once: [], size: 1.25 },
        crabs: { many: ['sand'], once: [], size: .8, more: (ctx, k, quiet, drive) => heap(Math.round(k.width), Math.round(k.height)).forEach(([px, up, size], i) => { if (i < 9) tumble(ctx, k.x + px + drive * .9, k.floor, size, k.age, i, quiet); }) },
        sandcastle: { many: ['sand', 'turret', 'sand', 'scallop', 'sand', 'turret'], once: ['bucket', 'gull', 'star', 'banner'], size: 2, more: (ctx, k, quiet, drive) => tumble(ctx, k.x - 20 + drive, k.floor, k.height / 300, k.age, 6, quiet, true) },
        oldoak: { many: ['bark', 'moss', 'bark', 'spike', 'leaf', 'bark'], once: ['toadstool', 'round', 'toadstool'], size: 2, more: (ctx, k, quiet, drive) => flown(ctx, k.x + drive * 1.05 + 30 * k.age, k.floor - k.height * .62 - 330 * k.age, k.height / 300, k.age, quiet) },
        geode: { many: ['rock', 'shard0', 'shard1', 'rock', 'shard2'], once: ['shard0', 'shard1'], size: 2.1 }
    });
    // Crystal leaves its sparkle in the air.
    for (const kind of ['crystal', 'geode']) TrailArt.breaks[kind].more = (ctx, k, quiet, drive) => { for (let i = 0; i < (quiet ? 3 : 8); i++) { const p = some(k.seed + 9, i), life = Math.max(0, 1 - k.age * (.9 + .5 * p)); glint(ctx, k.x + drive * (.7 + .5 * p) + (some(31, i) - .5) * k.width * (1.2 + k.age * 1.6), k.floor - k.height * (.3 + .8 * some(37, i)) - 90 * k.age, (kind === 'geode' ? 34 : 22) * life * (.6 + .4 * Math.sin(k.age * 18 + i)), i % 2 ? '#FFFFFF' : '#FFE7A0'); } };
    // Bumped without Super Paws, the crabs hop off by themselves, waving.
    TrailArt.breaks.crabs.fling = (ctx, i, x, y, k, turn) => { if (i > 7) return; ctx.save(); ctx.translate(x, y); ctx.rotate(turn * .3); ctx.scale(k, k); onecrab(ctx, i % 3, i, 1, true, i); ctx.restore(); };

    // ---- Run under ----------------------------------------------------------------------------------
    // Each is a doorway: legs on the far side of the trail, a heavy top right across it, and
    // something soft that hangs exactly to the height a running dog clears.
    const over = (kind, make, bits, live) => {
        TrailArt.overs[kind] = (ctx, x, ground, w, clear, o) => {
            const made = keep(ctx, kind, w, clear, 0, make), t = calm(o), front = o.layer === 'front', shake = shiver(o), sway = Math.sin(t * 1.3 + (o.seed || 0)) * .012 + shake * .06;
            ctx.translate(x, ground);
            if (!front) { Art.ellipse(ctx, w * .1, 3, w * .95, 7, 'rgba(35,31,34,0.12)'); made.body.draw(ctx); }
            // What hangs swings from the top edge of the doorway.
            ctx.save(); ctx.translate(shake * 2, -clear - 44); ctx.transform(1, 0, front ? sway * 1.5 : sway, 1, 0, 0); ctx.translate(0, clear + 44); (front ? made.foot : made.tips).draw(ctx); live?.(ctx, w, clear, o, t); ctx.restore();
            if (front && o.ago < 1.3) for (let i = 0; i < (o.quiet ? 3 : 8); i++) { // shaken loose
                const p = o.ago, px = (some(3, i) - .5) * w * 1.1 + Math.sin(p * 5 + i) * 12, y = -clear - 6 + p * (70 + some(5, i) * 90) + p * p * 46; if (y > -4) continue;
                ctx.fillStyle = bits[i % bits.length]; ctx.beginPath(); ctx.ellipse(px, y, 5.4, 2.8, p * 5 + i, 0, TAU); ctx.fill();
            }
        };
    };
    // Great curved trunks, bleached by the sea, hung with kelp, shells and floats.
    over('driftarch', ({ body, tips, foot }, w, c) => {
        const far = [['#D8CDB2', '#B3A588', '#7F735E'], ['#CBBFA3', '#A5977B', '#746955']], foot0 = w / 2 + 78;
        // The legs stand back from the trail, in quieter colours.
        bough(body, foot0 - 20, -10, foot0 - 6, -c * .8, w * .08, -c - 112, 11, far[1]); bough(body, 22 - foot0, -10, 8 - foot0, -c * .8, -w * .06, -c - 108, 11, far[1]);
        bough(body, -foot0, -16, -foot0 - 26, -c - 16, w * .1, -c - 146, 19, far[0]); bough(body, foot0 + 4, -16, foot0 + 34, -c - 10, -w * .06, -c - 158, 20, far[0]);
        bough(body, w * .1, -c - 118, w * .24, -c - 150, w * .3, -c - 196, 7, far[0]); bough(body, w * .22, -c - 144, w * .36, -c - 152, w * .46, -c - 176, 4.5, far[0]); bough(body, -w * .12, -c - 122, -w * .3, -c - 150, -w * .3, -c - 188, 6.5, far[0]);
        bough(body, -w * .26, -c - 144, -w * .4, -c - 146, -w * .5, -c - 166, 4.5, far[0]);
        for (const s of [-1, 1]) { body.fill('#D9BE88', soft([s * (foot0 - 52), 6, s * (foot0 - 30), -4, s * foot0, -9, s * (foot0 + 24), -4, s * (foot0 + 44), 6])); body.line('#F7E8C0', 2.6, bow(s * (foot0 - 26), -3, s * foot0, -9, s * (foot0 + 20), -3)); }
        // The heavy top crosses over the dog.
        bole(body, -w * .58, -c - 94, w * .6, -c - 106, 17, DRIFT[1], 3); bole(body, -foot0 + 10, -c - 62, foot0 - 8, -c - 56, 26, DRIFT[0], 3);
        cut(body, -foot0 + 9, -c - 62, 25, DRIFT[0], 1); bole(body, foot0 - 26, -c - 70, foot0 - 8, -c - 100, 7, DRIFT[1], 0); body.fill('#A08663', oval(w * .4, -c - 57, 11, 8)); body.fill('#7B6650', oval(w * .4, -c - 57, 6, 4)); starfish(body, w * .06, -c - 65, 15, '#B9502F', '#F08A5B');
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) body.line('#7F735E', 2, bow(s * (foot0 + 6 - i * 5), -26 - i * 34, s * (foot0 + 11 - i * 4), -c * .32 - i * 20, s * (foot0 + 8 - i * 5), -c * .5 - i * 18));
        for (const px of [-w * .44, w * .54]) for (const dx of [-5, 8]) { const loop = bow(px + dx, -c - 87, px + dx + 13, -c - 60, px + dx + 2, -c - 33); body.line('#94714A', 10, loop); body.line('#F1DDAE', 6.6, loop); }
        // Kelp blades hang in a fringe to the height a running dog clears.
        const kelp = (ink, x, drop, wide, dark, light) => { const y = -c - drop, m = (-c - 38 + y) / 2; ink.fill(dark, soft([x - wide * .4, -c - 42, x - wide, m, x - wide * .7, y - 6, x + 2, y + 1, x + wide * .9, y - 8, x + wide, m, x + wide * .4, -c - 42])); ink.line(light, 2, bow(x - 1, -c - 36, x - wide * .4, m, x + 1, y - 5)); };
        const count = Math.round(w * 1.26 / 11); for (let i = 0; i < count; i++) kelp(tips, -w * .63 + i * 11, some(7, i) * 13, 5.4, ['#4F7142', '#5F8347', '#6F9A4C'][i % 3], '#9DBE62');
        const near = Math.round(w / 32); for (let i = 0; i < near; i++) {
            const x = -w * .5 + i * w * 1.06 / near, y = -c - 1 - i % 2 * 5;
            if (i % 2) { kelp(foot, x, 4, 7.5, '#7FA350', '#C6DC78'); continue; }
            foot.line('#94714A', 2.6, line(x, -c - 44, x, y - 13));
            if (i % 4) { foot.fill('#A9432F', oval(x, y - 9, 10)); foot.fill('#EE7E58', oval(x - .8, y - 9.8, 8.4)); foot.fill('#FFD3AE', oval(x - 3.4, y - 12.8, 2.8, 2)); }
            else { foot.fill('#B97765', soft([x - 12, y - 13, x, y - 21, x + 12, y - 13, x + 6, y + 1, x - 6, y + 1])); foot.fill('#FFEBD8', soft([x - 10, y - 13, x, y - 18.6, x + 10, y - 13, x + 4.6, y - 2, x - 5, y - 2])); for (const d of [-4.5, 0, 4.5]) foot.line('#E8B49E', 1.5, line(x + d, y - 14, x + d * .3, y - 3)); }
        }
    }, ['#8FAF57', '#F1DDAE', '#6F9A4C']);
    // A cloud of leaves: dark behind, sunny on the upper left.
    const leaves = (ink, x, y, rx, ry, seed, [dark, mid, lit]) => {
        const ring = (scale, dx, dy, bumps) => { const path = new Path2D(); for (let i = 0; i < bumps; i++) { const a = i * TAU / bumps + seed, r = .3 + some(seed, i) * .1; const cx = x + dx + Math.cos(a) * rx * scale * .66, cy = y + dy + Math.sin(a) * ry * scale * .6; path.moveTo(cx + rx * scale * r * 1.3, cy); path.ellipse(x + dx + Math.cos(a) * rx * scale * .66, y + dy + Math.sin(a) * ry * scale * .6, rx * scale * r * 1.3, ry * scale * r * 1.4, 0, 0, TAU); } path.moveTo(x + dx + rx * scale * .78, y + dy); path.ellipse(x + dx, y + dy, rx * scale * .78, ry * scale * .74, 0, 0, TAU); return path; };
        ink.fill(dark, ring(1, 0, 0, 9)); ink.fill(mid, ring(.8, -rx * .1, -ry * .13, 8)); ink.fill(lit, ring(.42, -rx * .3, -ry * .36, 6));
    };
    // Two old trees that have grown together overhead, hung with moss. Both stand well behind
    // the trail, slim and cool like the wood beyond, so there is a doorway and nothing to leap.
    over('bough', ({ body, tips, foot }, w, c) => {
        const limb = -c - 62, GREEN = [['#486F37', '#668F40', '#8DB24F'], ['#527B3A', '#769F45', '#A6C659']], far = FAR, foot0 = w / 2 + 66, sill = -15;
        for (const s of [-1, 1]) {
            bough(body, s * (foot0 - 21), sill + 1, s * (foot0 - 23), -c * .72, s * (w * .5 - 8), limb - 26, 7, far[1]);
            bough(body, s * (foot0 + 3), sill, s * (foot0 + 1), -c * .6, s * (foot0 - 24), limb - 34, 13.5, far[0]);
            for (let i = 0; i < 3; i++) body.line('#5F694D', 2, bow(s * (foot0 + 6 - i * 4), sill - 14 - i * 26, s * (foot0 + 6 - i * 4), -c * .36 - i * 18, s * (foot0 + 2 - i * 5), -c * .52 - i * 18));
            verge(body, s * (foot0 - 4), -1); // bushes on the far side hide where they are rooted
        }
        leaves(body, w * .22, limb - 158, w * .5 + 34, 78, 1, GREEN[0]); leaves(body, -w * .3, limb - 122, w * .42 + 34, 66, 2, GREEN[0]);
        leaves(body, w * .52, limb - 96, w * .36 + 24, 58, 6, GREEN[0]);
        const arm = (d, wide, color) => { const path = new Path2D(); path.moveTo(foot0 - 4, limb - 26 + d); path.bezierCurveTo(w * .36, limb + 1 + d, -w * .3, limb + 2 + d, 4 - foot0, limb - 24 + d); body.line(color, wide, path); };
        arm(0, 44, '#4B3428'); arm(-3, 36, '#7E5A3E'); arm(-11, 12, '#B0835A');
        leaves(body, -w * .5 - 26, limb - 50, w * .28 + 34, 47, 3, GREEN[1]); leaves(body, w * .04, limb - 72, w * .36 + 24, 50, 4, GREEN[1]); leaves(body, w * .5 + 28, limb - 53, w * .28 + 34, 47, 5, GREEN[1]);
        for (const [f, s] of [[.02, 34], [-.3, 26], [.42, 28]]) body.fill('#A9C95F', soft([w * f - s, limb - 14, w * f - s * .4, limb - 27, w * f + s * .5, limb - 27, w * f + s, limb - 14, w * f + s * .3, limb - 8, w * f - s * .5, limb - 7]));
        // The curtain: a green hem at just the height a running dog clears.
        const curtain = (ink, from, to, gap, colors, spare) => { const n = Math.round((to - from) / gap), hem = [from - 4, limb + 6]; for (let i = 0; i <= n; i++) hem.push(from + (to - from) * i / n, limb + (i % n ? 0 : 6)); hem.push(to + 4, limb + 6); for (let i = n * 2; i >= 0; i--) hem.push(from + (to - from) * i / n / 2, i % 2 ? -c - 17 - some(9, i) * 24 : -c + 4 - spare - (i % 6 ? some(11, i) * 19 : 0)); ink.fill(ink.grad(0, limb, 0, -c, ...colors), soft(hem)); for (let i = 0; i < n * 2; i++) { const x = from + (to - from) * (i + .5) / n / 2; ink.line(colors[i % 2 ? 0 : 2], 1.8, line(x, limb + 14, x + 1, -c - 16 - some(13, i) * 12)); } };
        curtain(tips, -w * .66, w * .6, 17, ['#55773A', '#7A9C46', '#B7CF6B'], 0);
        curtain(foot, -w * .6, -w * .26, 14, ['#6B8F40', '#94B753', '#D3E486'], 2); curtain(foot, w * .16, w * .5, 14, ['#6B8F40', '#94B753', '#D3E486'], 2);
        for (const [f, dy, s, turn] of [[-.52, -2, 15, -.6], [-.4, 6, 13, .4], [-.62, 9, 12, 1], [.24, 0, 14, -.5], [.36, 7, 13, .5], [.46, -3, 12, -.9]]) { foot.fill('#527B3A', oval(w * f + 1, limb + dy + 2, s, s * .5, turn)); foot.fill('#B4D062', oval(w * f, limb + dy, s * .92, s * .42, turn)); foot.line('#6F9A41', 1.5, line(w * f - Math.cos(turn) * s * .7, limb + dy - Math.sin(turn) * s * .7, w * f + Math.cos(turn) * s * .7, limb + dy + Math.sin(turn) * s * .7)); }
    }, ['#B4D062', '#8DB24F', '#D3E486']);
    // A natural arch of ridge stone, with small warm crystals under its brow.
    over('stonearch', ({ body, tips, foot }, w, c) => {
        // Worked round from foot to foot: an outer edge, an inner edge, and the ridge between
        // them that parts the faces in the light from the faces in the shade.
        const I = w / 2 + 58, O = I + 54, ring = [[-O - 10, 0, -I - 4, 0], [-O + 4, -c * .36, -I - 12, -c * .34], [-O - 8, -c * .78, -I + 2, -c * .72], [-O + 18, -c - 46, 30 - I, -c - 6], [-w * .36, -c - 102, -w * .32, -c - 18], [w * .1, -c - 116, w * .04, -c - 21], [w * .5, -c - 94, w * .36, -c - 16], [O - 18, -c - 42, I - 30, -c - 5], [O + 8, -c * .74, I - 2, -c * .7], [O - 5, -c * .35, I + 12, -c * .32], [O + 12, 0, I + 3, 0]];
        const outer = ['#8D788C', '#A8919F', '#CDB4BC', '#EAD5D2', '#F0DCD6', '#D9C1C7', '#A48F9F', '#76637B', '#65536C', '#5A4A62'], inner = ['#5C4C64', '#66556D', '#705E75', '#837085', '#8D798C', '#867286', '#79667D', '#8B778B', '#806C81', '#705E74'];
        const ridge = i => { const [a, b, d, e] = ring[i], f = .4 + some(5, i) * .14; return [a + (d - a) * f, b + (e - b) * f]; };
        for (let i = 0; i < ring.length - 1; i++) { const a = ring[i], b = ring[i + 1], m = ridge(i), n = ridge(i + 1), out = poly(a[0], a[1], b[0], b[1], n[0], n[1], m[0], m[1]), into = poly(m[0], m[1], n[0], n[1], b[2], b[3], a[2], a[3]); body.fill(outer[i], out); body.line(outer[i], 1.4, out); body.fill(inner[i], into); body.line(inner[i], 1.4, into); }
        for (const i of [2, 4, 5, 7, 9]) { const a = ring[i], m = ridge(i); body.line('#4B3F55', 2.4, line(a[0] + (m[0] - a[0]) * .1, a[1] + (m[1] - a[1]) * .1, m[0], m[1], a[2] + (m[0] - a[2]) * .2, a[3] + (m[1] - a[3]) * .2)); }
        body.line('#FFF1E4', 3, line(-O + 18, -c - 45, -w * .36, -c - 101, w * .1, -c - 115, w * .48, -c - 94)); body.line('#FFB074', 4, line(32 - I, -c - 7, -w * .32, -c - 19, w * .04, -c - 22, w * .36, -c - 17, I - 32, -c - 6));
        for (const s of [-1, 1]) body.fill('#574A60', soft([s * (I - 8), 3, s * (I + 4), -12, s * (O - 10), -7, s * (O + 6), -13, s * (O + 24), 3]));
        const gem = (ink, x, y, pw, ph, tone, lean) => { ink.move(x, y); prism(ink, 0, lean, pw, ph, tone); ink.move(-x, -y); };
        for (const [f, dy, pw, ph, tone, lean] of [[-.34, -100, 14, 28, 2, -9], [-.23, -111, 18, 44, 0, -2], [-.13, -112, 13, 25, 1, 8], [.6, -92, 13, 26, 1, 8], [.5, -98, 15, 36, 2, 1]]) gem(body, w * f, -c + dy, pw, ph, GEMS[tone], lean);
        tuft(body, w * .14, -c - 114, 17, ['#E9896B', '#FFC39A', '#C9729A'], 5); tuft(body, -w * .72, -c - 72, 15, ['#E9896B', '#FFC39A'], 4, -4);
        // Points of stone and crystal hang to the height a running dog clears.
        const drop = (ink, x, wide, long, a, b) => { const y = -c - 1 - long, neck = -c - 22; ink.fill(a, poly(x - wide, neck, x - wide * .3, neck - 11, x + wide * .7, neck - 10, x + wide, neck, x + wide * .1, y)); ink.fill(b, poly(x - wide, neck, x - wide * .3, neck - 11, x + wide * .1, neck + 1, x + wide * .1, y)); };
        const count = Math.round(w / 17); for (let i = 0; i < count; i++) drop(tips, -w * .52 + (i + .5) * w * 1.04 / count, 6 + some(17, i) * 4, some(19, i) * 10, '#8A7489', '#C6AEB8');
        for (const f of [-.36, .02, .38]) { drop(foot, w * f - 9, 5.5, 7, '#6F64B8', '#EDE6FF'); drop(foot, w * f, 7.6, 0, '#B0609C', '#FFD6E4'); drop(foot, w * f + 10, 5.5, 9, '#8F6AC2', '#F3DDFB'); }
    }, ['#F3CDB8', '#B59CA8', '#FFB36F']);
})();
