// Dog shells: everything that makes one dog look different from another, drawn
// over the shared skeleton in js/dog-rig.js. A shell is plain data: build (how
// thick the body and legs are along the bones), coat colours and markings, fur,
// face, ears and tail. The rig never reads a shell except for `material`, which
// says how soft the ears and tail are.
//
// The format is meant to be filled in by hand today and, later, from a photo of a
// player's dog: every value is a number, a colour or a short list of points in
// body space, with no code per dog.
//
// Body space: t runs along the spine from the hip joint (0) to the shoulder joint
// (1), past both ends for the rump and chest. v runs from the belly line (-1) to
// the topline (+1). Head space: origin at the head joint, x toward the nose.

const DOG_SHELL_SCHEMA_VERSION = 1;

const DOG_SHELLS = Object.freeze({
    // Buddy: a shaggy grizzled-black and tan dog. Sturdier: deeper body, a thicker
    // neck and heavier legs, drop ears and a long whip tail.
    buddy: {
        schemaVersion: 1, id: 'buddy', name: 'Buddy',
        build: {
            torso: [[-.5, 4, 4], [-.44, 24, 28], [-.34, 40, 42], [-.16, 47, 46], [.06, 46, 38], [.32, 43, 33], [.58, 45, 40], [.82, 53, 52], [1, 56, 56], [1.18, 48, 50], [1.32, 30, 34], [1.42, 6, 8]],
            neck: [62, 46], hind: [64, 32, 19, 15], fore: [42, 26, 18, 15], paw: [26, 13]
        },
        coat: { base: '#3A3836', shade: '#262524', light: '#76706A', underside: '#5A524B', lower: '#C9A177', lowerLight: '#E0C29C',
            chest: '#C9A177', muzzle: '#D2B38E', nose: '#191514', eye: '#2B1B12', tongue: '#D9646E', mouth: '#3A2220', ear: '#33302E', earInner: '#6D5D50', tail: '#2E2C2B', nail: '#4A3A30' },
        markings: {
            legLower: .52,   // where the tan of the legs begins, as a fraction down the leg
            torso: [
                { color: 'chest', alpha: .95, poly: [[.96, -1.1], [1.48, -1.1], [1.48, .1], [1.2, .25], [1.02, -.2]] },
                { color: 'lower', alpha: .55, poly: [[.15, -1.1], [.92, -1.1], [.9, -.72], [.2, -.8]] },
                { color: 'light', alpha: .25, poly: [[-.3, .3], [1.2, .3], [1.2, 1.2], [-.3, 1.2]] }
            ]
        },
        fur: { seed: 7, shag: 4.5, strokes: 230, length: 11, width: 1.7, contrast: .5 },
        head: {
            skull: { x: -2, y: -4, rx: 33, ry: 29 },
            muzzle: [[14, -16], [44, -12], [60, -6], [66, 3], [62, 13], [40, 18], [16, 20]],
            nose: { x: 63, y: 0, rx: 7, ry: 6 }, eye: { x: 26, y: -11, r: 4.6 }, brow: { x: 23, y: -19, r: 4 },
            jaw: { pivot: [18, 15], tip: [56, 17], depth: 8, open: .42 }, beard: 7, scale: 1
        },
        ears: { type: 'drop', anchor: { x: -12, y: -24 }, length: 64, width: 30, rest: .35, far: { x: 10, y: -27, show: .45 } },
        tail: { segments: 7, width: [13, 3], feather: 3 },
        material: { ear: { stiffness: 150, damping: 9, inertia: .0026, limit: [-.7, 1.25] },
            tail: { rest: [16, 6, 2, -2, -4, 2, 10], stiffness: 170, damping: 10, inertia: .0014, wag: .26, runSway: .14 } }
    },
    // Neet: a smooth fawn dog, same height, leaner. Narrower body with a tucked
    // waist, fine legs, big upright ears, a short tail carried up.
    neet: {
        schemaVersion: 1, id: 'neet', name: 'Neet',
        build: {
            torso: [[-.5, 4, 4], [-.44, 20, 22], [-.34, 34, 34], [-.16, 39, 36], [.06, 38, 27], [.32, 34, 19], [.58, 36, 28], [.82, 45, 46], [1, 48, 50], [1.18, 42, 44], [1.32, 26, 28], [1.42, 5, 6]],
            neck: [50, 38], hind: [52, 25, 14, 12], fore: [34, 19, 13, 12], paw: [22, 11]
        },
        coat: { base: '#D69B4E', shade: '#B67C33', light: '#EDC07A', underside: '#F0D7A8', lower: '#E5BE85', lowerLight: '#F3DCB2',
            chest: '#F4E0B8', muzzle: '#E8C48A', nose: '#2A1D17', eye: '#25160E', tongue: '#DD6E77', mouth: '#4A2A22', ear: '#D69B4E', earInner: '#EBA48C', tail: '#C98D42', nail: '#3C2B22' },
        markings: {
            legLower: .7,
            torso: [
                { color: 'chest', alpha: .9, poly: [[.98, -1.1], [1.48, -1.1], [1.48, .2], [1.18, .15], [1.02, -.35]] },
                { color: 'underside', alpha: .7, poly: [[.1, -1.1], [.95, -1.1], [.92, -.6], [.2, -.7]] },
                { color: 'light', alpha: .35, poly: [[-.3, .45], [1.25, .45], [1.25, 1.2], [-.3, 1.2]] }
            ]
        },
        fur: { seed: 3, shag: .6, strokes: 120, length: 6, width: 1.1, contrast: .28 },
        head: {
            skull: { x: -2, y: -12, rx: 30, ry: 29 },
            muzzle: [[16, -14], [34, -6], [46, 0], [50, 7], [46, 13], [30, 16], [12, 14]],
            nose: { x: 47, y: 3, rx: 5, ry: 4.6 }, eye: { x: 20, y: -11, r: 6 }, brow: null,
            jaw: { pivot: [14, 12], tip: [44, 14], depth: 6, open: .38 }, beard: 0, scale: 1
        },
        ears: { type: 'prick', anchor: { x: -14, y: -32 }, length: 64, width: 34, rest: -.42, far: { x: 4, y: -38, show: .85 } },
        tail: { segments: 4, width: [11, 4], feather: 0 },
        material: { ear: { stiffness: 420, damping: 16, inertia: .0007, limit: [-.35, .35] },
            tail: { rest: [38, 16, 14, 12, 0, 0, 0], stiffness: 280, damping: 14, inertia: .0008, wag: .3, runSway: .1 } }
    }
});

// A plain, neutral shell for any dog without one yet.
DOG_SHELLS.neutral = { ...DOG_SHELLS.buddy, id: 'neutral', name: 'Dog',
    coat: { ...DOG_SHELLS.neet.coat, base: '#8C7A66', shade: '#6E5F50', light: '#A8977F', lower: '#A8977F', chest: '#C8B9A2', underside: '#B8A890', muzzle: '#A8977F', ear: '#7A6A58', tail: '#7A6A58' },
    fur: { ...DOG_SHELLS.buddy.fur, shag: 1.5, strokes: 140, contrast: .3 } };

const ShellMath = {
    seeded(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
    hex(c) { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; },
    shade(c, f) { const [r, g, b] = ShellMath.hex(c); const k = v => Math.round(Math.max(0, Math.min(255, v * f))).toString(16).padStart(2, '0'); return '#' + k(r) + k(g) + k(b); },
    rgba(c, a) { const [r, g, b] = ShellMath.hex(c); return `rgba(${r},${g},${b},${a})`; },
    // Catmull-Rom through profile keys [t, top, bottom].
    profile(keys, t, index) {
        if (t <= keys[0][0]) return keys[0][index];
        for (let i = 0; i < keys.length - 1; i++) {
            const a = keys[i], b = keys[i + 1];
            if (t > b[0]) continue;
            const p0 = keys[Math.max(0, i - 1)][index], p1 = a[index], p2 = b[index], p3 = keys[Math.min(keys.length - 1, i + 2)][index];
            const u = (t - a[0]) / (b[0] - a[0]);
            return .5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
        }
        return keys[keys.length - 1][index];
    },
    // Smooth closed or open path through points (midpoint quadratic curves).
    path(ctx, pts, closed = true) {
        const n = pts.length;
        if (closed) {
            ctx.moveTo((pts[n - 1].x + pts[0].x) / 2, (pts[n - 1].y + pts[0].y) / 2);
            for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; ctx.quadraticCurveTo(p.x, p.y, (p.x + q.x) / 2, (p.y + q.y) / 2); }
            ctx.closePath();
        } else {
            ctx.moveTo(pts[0].x, pts[0].y);
            for (let i = 1; i < n - 1; i++) { const p = pts[i], q = pts[i + 1]; ctx.quadraticCurveTo(p.x, p.y, (p.x + q.x) / 2, (p.y + q.y) / 2); }
            ctx.lineTo(pts[n - 1].x, pts[n - 1].y);
        }
    }
};

// Per-shell data that never changes between frames: fur strokes and silhouette
// jitter, generated once from the shell's seed so the fur moves with the body.
const DogShellCache = new Map();
function dogShellPrepared(shell) {
    let prep = DogShellCache.get(shell);
    if (prep) return prep;
    const rand = ShellMath.seeded(shell.fur.seed || 1);
    const strokes = [];
    for (let i = 0; i < shell.fur.strokes; i++) {
        const t = -.38 + rand() * 1.78, v = rand() * 2 - 1;
        strokes.push({ t, v, len: shell.fur.length * (.6 + rand() * .8), tone: rand() < .5 ? -1 : 1, tilt: .15 + rand() * .45, w: shell.fur.width * (.7 + rand() * .6) });
    }
    const jitter = Array.from({ length: 64 }, () => (rand() - .5) * 2);
    const far = {};
    for (const [k, v] of Object.entries(shell.coat)) far[k] = ShellMath.shade(v, .74);
    prep = { strokes, jitter, farCoat: far };
    DogShellCache.set(shell, prep);
    return prep;
}

const DogShellRenderer = {
    // Draw `pose` (from DogRig.step) with `shell`, in world source pixels. The
    // caller sets the canvas transform.
    draw(ctx, shell, pose, options = {}) {
        const prep = dogShellPrepared(shell), coat = shell.coat;
        const spine = this.spine(pose);
        ctx.save();
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        this.tail(ctx, shell, pose, coat);
        for (const leg of pose.legs) if (leg.side === 'far') this.leg(ctx, shell, leg, prep.farCoat, true);
        this.torso(ctx, shell, pose, spine, prep, coat);
        this.neck(ctx, shell, pose, spine, coat);
        for (const leg of pose.legs) if (leg.side === 'near' && leg.girdle === 'hind') this.leg(ctx, shell, leg, coat, false);
        for (const leg of pose.legs) if (leg.side === 'near' && leg.girdle === 'fore') this.leg(ctx, shell, leg, coat, false);
        this.head(ctx, shell, pose, coat, prep);
        if (options.skeleton) this.skeleton(ctx, pose);
        ctx.restore();
    },

    spine(pose) {
        const H = pose.hip, S = pose.shoulder, M = pose.spineMid;
        const C = { x: 2 * M.x - (H.x + S.x) / 2, y: 2 * M.y - (H.y + S.y) / 2 };
        const at = t => {
            const tc = Math.max(0, Math.min(1, t)), u = 1 - tc;
            const p = { x: u * u * H.x + 2 * u * tc * C.x + tc * tc * S.x, y: u * u * H.y + 2 * u * tc * C.y + tc * tc * S.y };
            let dx = 2 * u * (C.x - H.x) + 2 * tc * (S.x - C.x), dy = 2 * u * (C.y - H.y) + 2 * tc * (S.y - C.y);
            const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
            const extra = (t - tc) * Math.hypot(S.x - H.x, S.y - H.y);
            return { x: p.x + dx * extra, y: p.y + dy * extra, tx: dx, ty: dy, nx: dy, ny: -dx };
        };
        return { at };
    },

    bodyPoint(shell, spine, t, v) {
        const p = spine.at(t), keys = shell.build.torso;
        const h = v >= 0 ? ShellMath.profile(keys, t, 1) * v : ShellMath.profile(keys, t, 2) * v;
        return { x: p.x + p.nx * h, y: p.y + p.ny * h };
    },

    torsoOutline(shell, spine, prep) {
        const keys = shell.build.torso, t0 = keys[0][0], t1 = keys[keys.length - 1][0], n = 30, shag = shell.fur.shag;
        const top = [], bottom = [];
        for (let i = 0; i <= n; i++) {
            const t = t0 + (t1 - t0) * i / n, p = spine.at(t);
            const jt = shag * prep.jitter[i % 64], jb = shag * prep.jitter[(i + 31) % 64];
            const a = ShellMath.profile(keys, t, 1) + jt, b = ShellMath.profile(keys, t, 2) + jb * 1.2;
            top.push({ x: p.x + p.nx * a, y: p.y + p.ny * a });
            bottom.push({ x: p.x - p.nx * b, y: p.y - p.ny * b });
        }
        return [...top, ...bottom.reverse()];
    },

    torso(ctx, shell, pose, spine, prep, coat) {
        const outline = this.torsoOutline(shell, spine, prep);
        const mid = spine.at(.45), keys = shell.build.torso;
        const top = ShellMath.profile(keys, .45, 1), bottom = ShellMath.profile(keys, .45, 2);
        const g = ctx.createLinearGradient(mid.x + mid.nx * top, mid.y + mid.ny * top, mid.x - mid.nx * bottom, mid.y - mid.ny * bottom);
        g.addColorStop(0, coat.shade); g.addColorStop(.35, coat.base); g.addColorStop(.85, coat.base); g.addColorStop(1, coat.underside);
        ctx.beginPath(); ShellMath.path(ctx, outline); ctx.fillStyle = g; ctx.fill();
        ctx.save(); ctx.clip();
        for (const mark of shell.markings.torso) {
            ctx.beginPath(); ShellMath.path(ctx, mark.poly.map(([t, v]) => this.bodyPoint(shell, spine, t, v)));
            ctx.fillStyle = ShellMath.rgba(coat[mark.color] || mark.color, mark.alpha); ctx.fill();
        }
        this.furStrokes(ctx, shell, spine, prep, coat);
        // Soft rim shading along the belly and the back of the thigh gives volume.
        const rim = ctx.createLinearGradient(mid.x - mid.nx * bottom * .3, mid.y - mid.ny * bottom * .3, mid.x - mid.nx * bottom, mid.y - mid.ny * bottom);
        rim.addColorStop(0, 'rgba(0,0,0,0)'); rim.addColorStop(1, 'rgba(0,0,0,.16)');
        ctx.fillStyle = rim; ctx.fillRect(mid.x - 400, mid.y - 400, 800, 800);
        ctx.restore();
    },

    furStrokes(ctx, shell, spine, prep, coat) {
        const c = shell.fur.contrast;
        for (const s of prep.strokes) {
            const p = this.bodyPoint(shell, spine, s.t, s.v), d = spine.at(s.t);
            // Fur lies back along the body and a little down.
            const ax = -d.tx * Math.cos(s.tilt) - d.nx * Math.sin(s.tilt), ay = -d.ty * Math.cos(s.tilt) - d.ny * Math.sin(s.tilt);
            ctx.strokeStyle = s.tone > 0 ? ShellMath.rgba(coat.light, .35 * c + .1) : ShellMath.rgba(coat.shade, .45 * c + .1);
            ctx.lineWidth = s.w;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(p.x + ax * s.len * .6, p.y + ay * s.len * .6 - 1, p.x + ax * s.len, p.y + ay * s.len + 1.5); ctx.stroke();
        }
    },

    // A leg is a tapered limb through its four joints, then a paw.
    leg(ctx, shell, leg, coat, far) {
        const w = shell.build[leg.girdle], [A, B, C, D] = leg.joints;
        const ext = { x: A.x + (A.x - B.x) * .25, y: A.y + (A.y - B.y) * .25 - 6 };
        const pts = [ext, A, B, C, D], widths = [w[0] * .9, w[0], w[1], w[2], w[3]];
        const left = [], right = [];
        for (let i = 0; i < pts.length; i++) {
            const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
            let dx = b.x - a.x, dy = b.y - a.y; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
            // The hind thigh is fuller in front; the forearm's back edge is straight.
            const front = leg.girdle === 'hind' && i <= 2 ? 1.15 : 1, back = leg.girdle === 'hind' && i <= 2 ? .85 : 1;
            left.push({ x: p.x - dy * widths[i] / 2 * front, y: p.y + dx * widths[i] / 2 * front });
            right.push({ x: p.x + dy * widths[i] / 2 * back, y: p.y - dx * widths[i] / 2 * back });
        }
        const outline = [...left, ...right.reverse()];
        const g = ctx.createLinearGradient(A.x, A.y, D.x, D.y), split = shell.markings.legLower;
        g.addColorStop(0, coat.base); g.addColorStop(Math.max(0, split - .12), coat.base); g.addColorStop(Math.min(1, split + .06), coat.lower); g.addColorStop(1, coat.lowerLight);
        ctx.beginPath(); ShellMath.path(ctx, outline); ctx.fillStyle = g; ctx.fill();
        if (shell.fur.shag > 2) { // feathering at the back of the legs
            ctx.strokeStyle = ShellMath.rgba(coat.shade, .5); ctx.lineWidth = 1.4;
            for (let i = 1; i < 3; i++) { const p = right[right.length - 1 - i]; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 5, p.y + 4); ctx.stroke(); }
        }
        // Paw: toes forward, lying flat when planted.
        const [len, h] = shell.build.paw, a = leg.toeAngle;
        ctx.save(); ctx.translate(D.x, D.y); ctx.rotate(a);
        ctx.beginPath(); ctx.ellipse(len * .28, -h * .45, len * .58, h * .62, 0, 0, Math.PI * 2);
        ctx.fillStyle = coat.lowerLight; ctx.fill();
        ctx.strokeStyle = ShellMath.rgba(coat.shade, .55); ctx.lineWidth = 1.1;
        for (const tx of [.35, .6]) { ctx.beginPath(); ctx.moveTo(len * tx, -h * .95); ctx.lineTo(len * tx + 1, -h * .2); ctx.stroke(); }
        ctx.fillStyle = coat.nail; ctx.beginPath(); ctx.ellipse(len * .84, -h * .2, 2.4, 1.6, .3, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    },

    neck(ctx, shell, pose, spine, coat) {
        const [wb, wh] = shell.build.neck, base = pose.neckBase, head = pose.head;
        let dx = head.x - base.x, dy = head.y - base.y; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
        const nx = dy, ny = -dx; // up-normal
        const back = { x: base.x - dx * 14, y: base.y - dy * 14 };
        const pts = [
            { x: back.x + nx * wb * .45, y: back.y + ny * wb * .45 }, { x: head.x + nx * wh * .5 - dx * 6, y: head.y + ny * wh * .5 - dy * 6 },
            { x: head.x + dx * 8, y: head.y + dy * 8 },
            { x: head.x - nx * wh * .5 + dx * 4, y: head.y - ny * wh * .5 + dy * 4 }, { x: back.x - nx * wb * .75 + dx * 22, y: back.y - ny * wb * .75 + dy * 22 },
            { x: back.x - nx * wb * .6, y: back.y - ny * wb * .6 }
        ];
        const g = ctx.createLinearGradient(base.x + nx * wb * .5, base.y + ny * wb * .5, base.x - nx * wb * .6, base.y - ny * wb * .6);
        g.addColorStop(0, coat.shade); g.addColorStop(.45, coat.base); g.addColorStop(.8, coat.chest); g.addColorStop(1, coat.chest);
        ctx.beginPath(); ShellMath.path(ctx, pts); ctx.fillStyle = g; ctx.fill();
    },

    head(ctx, shell, pose, coat, prep) {
        const H = shell.head, E = shell.ears, h = pose.head;
        ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.angle); ctx.scale(H.scale, H.scale);
        const ear = (anchor, swing, far) => {
            const c = far ? prep.farCoat : coat;
            ctx.save(); ctx.translate(anchor.x, anchor.y);
            if (E.type === 'drop') {
                ctx.rotate(E.rest - swing);
                ctx.beginPath();
                ctx.moveTo(-E.width * .35, 0); ctx.quadraticCurveTo(-E.width * .7, E.length * .55, -E.width * .15, E.length);
                ctx.quadraticCurveTo(E.width * .35, E.length * 1.02, E.width * .45, E.length * .55); ctx.quadraticCurveTo(E.width * .4, 0, -E.width * .35, 0);
                const g = ctx.createLinearGradient(0, 0, 0, E.length); g.addColorStop(0, c.earInner); g.addColorStop(.3, c.ear); g.addColorStop(1, c.shade);
                ctx.fillStyle = g; ctx.fill();
                if (shell.fur.shag > 2) { ctx.strokeStyle = ShellMath.rgba(c.light, .35); ctx.lineWidth = 1.2; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-6 + i * 5, E.length * .3); ctx.lineTo(-8 + i * 5, E.length * .85); ctx.stroke(); } }
            } else {
                ctx.rotate(E.rest + swing * .5);
                ctx.beginPath(); ctx.moveTo(-E.width / 2, 4); ctx.quadraticCurveTo(-E.width * .42, -E.length * .55, -2, -E.length);
                ctx.quadraticCurveTo(E.width * .5, -E.length * .5, E.width / 2, 6); ctx.closePath();
                ctx.fillStyle = c.ear; ctx.fill();
                ctx.beginPath(); ctx.moveTo(-E.width * .28, 0); ctx.quadraticCurveTo(-E.width * .22, -E.length * .5, -2, -E.length * .86);
                ctx.quadraticCurveTo(E.width * .3, -E.length * .45, E.width * .3, 2); ctx.closePath();
                ctx.fillStyle = far ? ShellMath.shade(coat.earInner, .7) : coat.earInner; ctx.fill();
            }
            ctx.restore();
        };
        if (E.far) ear(E.far, pose.ears[1], true);
        // Skull and muzzle are one silhouette.
        const sk = H.skull;
        ctx.beginPath(); ctx.ellipse(sk.x, sk.y, sk.rx, sk.ry, 0, 0, Math.PI * 2);
        const g = ctx.createLinearGradient(0, sk.y - sk.ry, 0, sk.y + sk.ry);
        g.addColorStop(0, coat.shade); g.addColorStop(.45, coat.base); g.addColorStop(1, coat.chest);
        ctx.fillStyle = g; ctx.fill();
        // Jaw, opening with the run; tongue behind the lower lip.
        const jw = H.jaw, open = Math.max(0, Math.min(1, pose.mouth)) * jw.open;
        ctx.save(); ctx.translate(jw.pivot[0], jw.pivot[1]); ctx.rotate(open);
        if (pose.mouth > .25) {
            ctx.beginPath(); ctx.ellipse((jw.tip[0] - jw.pivot[0]) * .55, 2, (jw.tip[0] - jw.pivot[0]) * .38, 5 + 6 * open, .15, 0, Math.PI * 2);
            ctx.fillStyle = coat.tongue; ctx.fill();
        }
        ctx.beginPath(); ctx.moveTo(-4, -2); ctx.lineTo(jw.tip[0] - jw.pivot[0], jw.tip[1] - jw.pivot[1] - 1);
        ctx.quadraticCurveTo(jw.tip[0] - jw.pivot[0] + 2, jw.depth * .6, jw.tip[0] - jw.pivot[0] - 8, jw.depth);
        ctx.lineTo(-2, jw.depth * .9); ctx.closePath(); ctx.fillStyle = coat.muzzle; ctx.fill();
        ctx.restore();
        if (open > .05) { // mouth interior visible between the jaws
            ctx.beginPath(); ctx.moveTo(jw.pivot[0], jw.pivot[1]); ctx.lineTo(jw.tip[0] - 4, jw.tip[1] - 2);
            ctx.lineTo(jw.pivot[0] + Math.cos(open) * (jw.tip[0] - jw.pivot[0]) * .9, jw.pivot[1] + Math.sin(open) * (jw.tip[0] - jw.pivot[0]) * .9);
            ctx.closePath(); ctx.fillStyle = coat.mouth; ctx.fill();
        }
        ctx.beginPath(); ShellMath.path(ctx, H.muzzle.map(([x, y]) => ({ x, y })));
        ctx.fillStyle = coat.muzzle; ctx.fill();
        if (H.beard) {
            ctx.strokeStyle = ShellMath.rgba(coat.lowerLight, .7); ctx.lineWidth = 1.3;
            for (let i = 0; i < 6; i++) { const x = 26 + i * 6; ctx.beginPath(); ctx.moveTo(x, 12); ctx.lineTo(x - 3, 12 + H.beard * (.6 + (i % 2) * .4)); ctx.stroke(); }
        }
        ctx.beginPath(); ctx.ellipse(H.nose.x, H.nose.y, H.nose.rx, H.nose.ry, .2, 0, Math.PI * 2); ctx.fillStyle = coat.nose; ctx.fill();
        ctx.beginPath(); ctx.ellipse(H.nose.x - 1, H.nose.y - 2, H.nose.rx * .35, H.nose.ry * .25, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
        if (H.brow) { ctx.beginPath(); ctx.ellipse(H.brow.x, H.brow.y, H.brow.r * 1.3, H.brow.r * .8, -.2, 0, Math.PI * 2); ctx.fillStyle = coat.muzzle; ctx.fill(); }
        const ey = H.eye;
        if (pose.blink) { ctx.strokeStyle = coat.eye; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(ey.x - ey.r, ey.y); ctx.quadraticCurveTo(ey.x, ey.y + ey.r * .5, ey.x + ey.r, ey.y); ctx.stroke(); }
        else {
            ctx.beginPath(); ctx.ellipse(ey.x, ey.y, ey.r, ey.r * .9, 0, 0, Math.PI * 2); ctx.fillStyle = coat.eye; ctx.fill();
            ctx.beginPath(); ctx.arc(ey.x + ey.r * .3, ey.y - ey.r * .35, ey.r * .32, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fill();
        }
        ear(E.anchor, pose.ears[0], false);
        ctx.restore();
    },

    tail(ctx, shell, pose, coat) {
        const T = shell.tail, pts = pose.tail.slice(0, T.segments + 1);
        if (pts.length < 2) return;
        const left = [], right = [];
        for (let i = 0; i < pts.length; i++) {
            const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
            let dx = b.x - a.x, dy = b.y - a.y; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
            const w = (T.width[0] + (T.width[1] - T.width[0]) * i / (pts.length - 1)) / 2 + (T.feather && i > 0 ? T.feather * Math.sin(i * 1.7) * .5 : 0);
            left.push({ x: pts[i].x - dy * w, y: pts[i].y + dx * w }); right.push({ x: pts[i].x + dy * w, y: pts[i].y - dx * w });
        }
        const tip = pts[pts.length - 1];
        ctx.beginPath(); ShellMath.path(ctx, [...left, tip, ...right.reverse()]);
        ctx.fillStyle = coat.tail; ctx.fill();
    },

    skeleton(ctx, pose) {
        ctx.save(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(20,120,200,.9)'; ctx.fillStyle = 'rgba(20,120,200,.9)';
        const line = pts => { ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (const p of pts.slice(1)) ctx.lineTo(p.x, p.y); ctx.stroke(); };
        line([pose.hip, pose.spineMid, pose.shoulder, pose.neckBase, pose.head]);
        line(pose.tail);
        for (const leg of pose.legs) {
            ctx.strokeStyle = leg.side === 'near' ? 'rgba(20,120,200,.9)' : 'rgba(20,120,200,.45)'; line(leg.joints);
            if (leg.planted) { ctx.fillStyle = 'rgba(220,60,40,.9)'; ctx.beginPath(); ctx.arc(leg.plant.x, leg.plant.y, 4, 0, Math.PI * 2); ctx.fill(); }
        }
        ctx.restore();
    }
};

if (typeof module !== 'undefined') module.exports = { DOG_SHELLS, DOG_SHELL_SCHEMA_VERSION, DogShellRenderer, ShellMath };
