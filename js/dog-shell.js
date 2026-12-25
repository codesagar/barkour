// Draws a painted dog over the shared skeleton in js/dog-rig.js. The art is one sheet of
// separate parts per dog (js/dog-shell-data.js says where the joints fall on it). Every
// part is a small mesh that folds at that dog's own joints, so the coat follows the bones
// exactly: every dog moves by the same rules, and no pose is ever painted twice.
//
// Rendering uses one small WebGL2 canvas that is then drawn into the game's 2D canvas.
// Without WebGL2 `draw` returns false and the caller keeps the older sprite frames.

const DogShell = {
    order: ['hairBehind', 'tail', 'hairOver', 'foreFar', 'hindFar', 'body', 'hindNear', 'foreNear', 'earFar', 'head', 'earNear'],
    // Area around the paw root that a dog can cover in any pose, in skeleton units.
    frame: { x: -360, y: -440, w: 710, h: 540 },
    meshes: new Map(), textures: new Map(), images: new Map(), gl: null, failed: false,

    // ---- Mesh: where each point of the art hangs on the bones ---------------------
    mesh(shell) {
        let ready = this.meshes.get(shell); if (ready) return ready;
        const parts = {};
        for (const [name, part] of Object.entries(shell.parts)) parts[name] = this.partMesh(part, { body: 20, fore: 6, hind: 8 }[name] || 11);
        for (const name of ['fore', 'hind']) if (shell.parts[name].skin) this.joinSkin(parts[name], { ...shell.parts[name], slot: name }, parts.body, shell.parts.body);
        if (shell.jaw) this.hangJaw(parts.head, shell.jaw.hinge);
        for (const slot of ['hairBehind', 'hairOver']) parts[slot] = this.lockMesh(shell.hair, slot === 'hairOver');
        const index = [], ranges = {}; let count = 0;
        for (const slot of this.order) {
            const part = parts[this.partFor(slot, shell)]; ranges[slot] = count;
            for (const i of part.index) index.push(i + count);
            count += part.points.length;
        }
        ready = { parts, ranges, count, index: new Uint16Array(index), vertices: new Float32Array(count * 5) };
        this.meshes.set(shell, ready);
        return ready;
    },
    partFor(slot) { return slot.startsWith('fore') ? 'fore' : slot.startsWith('hind') ? 'hind' : slot; },

    partMesh(part, cell) {
        const [bx, by, bw, bh] = part.box, nx = Math.max(2, Math.ceil(bw / cell)), ny = Math.max(2, Math.ceil(bh / cell));
        const { J, bones, folds } = this.frameOf(part);
        const points = [], index = [];
        for (let r = 0; r <= ny; r++) for (let c = 0; c <= nx; c++) {
            const x = bx + bw * c / nx, y = by + bh * r / ny;
            points.push(this.hang(part, { J, bones, folds }, x, y));
        }
        for (let r = 0; r < ny; r++) for (let c = 0; c < nx; c++) { const i = r * (nx + 1) + c; index.push(i, i + 1, i + nx + 1, i + 1, i + nx + 2, i + nx + 1); }
        const ready = { points, index, bones };
        if (part.base) { // an ear: every point by how far down the flap it is, and how far across
            const [[ax, ay], [bx, by]] = part.base, mx = (ax + bx) / 2, my = (ay + by) / 2, dx = part.tip[0] - mx, dy = part.tip[1] - my, ex = bx - ax, ey = by - ay, det = dx * ey - dy * ex;
            for (const p of points) { const X = J[p.bone][0] + p.x - mx, Y = J[p.bone][1] + p.y - my; p.down = (X * ey - Y * ex) / det; p.across = (dx * Y - dy * X) / det; }
            ready.flap = { dx, dy, ex, ey, ox: mx - J[0][0], oy: my - J[0][1] };
        }
        return ready;
    },

    // The bones of a part as painted, and the line each joint folds along.
    frameOf(part) {
        const J = part.joints, bones = J.slice(1).map((b, i) => {
            const dx = b[0] - J[i][0], dy = b[1] - J[i][1], length = Math.hypot(dx, dy);
            return { x: dx / length, y: dy / length, length, angle: Math.atan2(dy, dx) };
        });
        const folds = J.slice(1, -1).map((j, i) => {
            const a = bones[i], b = bones[i + 1], x = a.x + b.x, y = a.y + b.y, l = Math.hypot(x, y) || 1;
            return { x: x / l, y: y / l, radius: part.bend[i] };
        });
        return { J, bones, folds };
    },
    // Where one point of the art hangs: on which bone, how far over a fold, how loose its hair.
    hang(part, { J, bones, folds }, x, y) {
        // Walk outward along the limb until this point is inside a fold or on a bone.
        let bone = 0, weight = 1;
        for (let k = 0; k < folds.length; k++) {
            const f = folds[k], s = ((x - J[k + 1][0]) * f.x + (y - J[k + 1][1]) * f.y) / f.radius;
            if (s <= -1) break;
            bone = k + 1; const t = Math.min(1, (s + 1) / 2); weight = t * t * (3 - 2 * t);
            if (weight < 1) break;
        }
        // The lower chest belongs to the ribs: a turning neck leaves it where it is.
        if (part.chest && bone === bones.length - 1) { const t = Math.max(0, Math.min(1, (y - J[bone][1] - part.chest[0]) / (part.chest[1] - part.chest[0]))); weight *= 1 - t * t * (3 - 2 * t); }
        let ox = x - J[bone][0], oy = y - J[bone][1];
        if (part.girth) { // across the bone (blended over a fold), before any posing
            const run = ox * bones[bone].x + oy * bones[bone].y, last = bones[Math.max(0, bone - 1)];
            const at = Math.max(0, Math.min(bones.length, bone + (run >= 0 || !bone ? run / bones[bone].length : (ox * last.x + oy * last.y) / last.length)));
            const g = Array.isArray(part.girth) ? part.girth : [part.girth, part.girth], along = at / bones.length * (g.length - 1), k = Math.min(g.length - 2, Math.floor(along)), girth = g[k] + (g[k + 1] - g[k]) * (along - k);
            const p = bones[Math.max(0, bone - 1)], n = bones[bone], w = bone ? weight : 1, dx = p.x * (1 - w) + n.x * w, dy = p.y * (1 - w) + n.y * w, l = Math.hypot(dx, dy) || 1;
            const across = (-ox * dy + oy * dx) / l * (girth - 1); ox -= dy / l * across; oy += dx / l * across;
        }
        // Long hair is loose at the outline and still over the body.
        const b = bones[bone], out = Math.abs(ox * b.y - oy * b.x), t = part.fur ? Math.max(0, Math.min(1, (out - part.fur[0]) / (part.fur[1] - part.fur[0]))) : 0;
        return { u: x, v: y, x: ox, y: oy, bone, weight, fur: t * t * (3 - 2 * t) };
    },
    // The top of a leg is the same skin as the body around it. Each of its points also knows
    // where it lies on the body, and `grip` is how far it has let go of the ribs and follows
    // the leg: none at `skin[0]`, wholly from `skin[1]` on. So the line of the breast runs on
    // into the leg in every pose, with no edge between the two.
    joinSkin(leg, part, trunk, body) {
        const frame = this.frameOf(body), own = this.frameOf(part), at = p => [p.box[0] - p.cut.at[0] * p.cut.zoom, p.box[1] - p.cut.at[1] * p.cut.zoom];
        const [lx, ly] = at(part), [bx, by] = at(body), [[ax, ay], [ex, ey]] = part.skin, dx = ex - ax, dy = ey - ay, l = dx * dx + dy * dy;
        const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, grip = (u, v) => ease(((u - ax) * dx + (v - ay) * dy) / l);
        for (const p of leg.points) { p.grip = grip(p.u, p.v); p.base = p.grip < 1 ? this.hang(body, frame, p.u - lx + bx, p.v - ly + by) : null; }
        // The trunk under it gives way too, by `follow[2]` on the leg's side of the body and
        // not at all past `follow[1]`, so neither rump nor breastbone shows behind a leg.
        const [from, to, share] = part.follow;
        for (const p of trunk.points) {
            const u = p.u - bx + lx, v = p.v - by + ly, w = grip(u, v) * (1 - ease((u - from) / (to - from))) * share;
            if (w > .001) { p.led = { slot: part.slot, share: w, hung: this.hang(part, own, u, v) }; }
        }
    },

    // An ear is a flap on a wide base. The whole base edge stays on the head and gives a
    // little with the ear; from there it follows the links of js/dog-rig.js in one smooth
    // curve, so no single point acts as a hinge. `root` is where the ear sits on the head,
    // `turn` how it sits, and `ear` how far each link has turned.
    flop(out, at, part, root, turn, ear, size, shade, flow) {
        const F = part.flap, rows = 14, line = [], bend = s => this.earTurn(ear, s);
        let x = 0, y = 0;
        for (let i = 0; i <= rows; i++) {
            line.push({ x, y, a: bend(i / rows) });
            const a = bend((i + .5) / rows), c = Math.cos(a) / rows, s = Math.sin(a) / rows; x += F.dx * c - F.dy * s; y += F.dx * s + F.dy * c;
        }
        const tc = Math.cos(turn) * size, ts = Math.sin(turn) * size;
        for (const p of part.points) {
            const s = Math.max(0, Math.min(1, p.down)), i = Math.min(rows - 1, Math.floor(s * rows)), f = s * rows - i, u = line[i], v = line[i + 1], a = u.a + (v.a - u.a) * f, over = p.down - s;
            const c = Math.cos(a), n = Math.sin(a), ax = F.ex * p.across + F.dx * over, ay = F.ey * p.across + F.dy * over;
            const X = F.ox + u.x + (v.x - u.x) * f + ax * c - ay * n, Y = F.oy + u.y + (v.y - u.y) * f + ax * n + ay * c, sway = this.sway(p, flow);
            out[at++] = root.x + X * tc - Y * ts + sway.x; out[at++] = root.y + X * ts + Y * tc + sway.y; out[at++] = p.u; out[at++] = p.v; out[at++] = shade;
        }
        return at;
    },
    // How far the ear has turned at `s` along it (0 base, 1 tip): a smooth curve through its
    // links, already giving a little at the base and running out straight at the tip.
    earTurn(links, s, give = .3) {
        const n = links.length, at = i => i < 0 ? (2 * give - 1) * links[0] : links[Math.min(n - 1, i)];
        const u = Math.max(0, Math.min(1, s)) * n, i = Math.floor(u), f = u - i, g = 1 - f, b = at(i);
        return g * g * (at(i - 1) + b) / 2 + 2 * f * g * b + f * f * (b + at(i + 1)) / 2;
    },
    // One slow swell along the outline of a long coat, never a ripple.
    sway(p, flow) {
        if (!flow || !p.fur) return this.still;
        const wave = p.u * .014 + p.v * .008 + flow.beat, k = flow.amount * p.fur;
        return { x: -k * (.8 + .4 * Math.sin(wave)), y: k * .45 * Math.sin(wave + 1.2) };
    },
    still: Object.freeze({ x: 0, y: 0 }),

    // Loose hair: locks rooted along the tail's core, each a thin strip of the hair art.
    // They are laid out once, evenly but never regularly. `t` runs from tail root to tip.
    lockMesh(hair, over) {
        const part = { points: [], index: [], locks: [] }; if (!hair) return part;
        const chance = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
        const ease = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
        for (let n = 0; n < hair.locks; n++) {
            if ((n % 4 === 3) !== over) continue;
            const t = hair.from + (1 - hair.from) * ((n + .8 * chance(n)) / hair.locks) ** 1.12, top = chance(n + 50) < hair.above;
            const box = hair.boxes[over ? hair.boxes.length - 1 : Math.floor(chance(n + 90) * (hair.boxes.length - 1))], at = part.points.length;
            // Fullest at the base, thinning all the way to a point at the end.
            const length = (hair.length[0] + (hair.length[1] - hair.length[0]) * t) * (.72 + .4 * chance(n + 20)) * (top ? .55 : 1) * (over ? .75 : 1);
            part.locks.push({ t, side: top ? -1 : 1, length, width: hair.width * (.8 + .5 * chance(n + 30)), lay: over ? .45 : 1, turn: (chance(n + 40) - .5) * .45, beat: chance(n + 60) * 6.3, close: ease(.6, 1, t), shade: over ? 1 : .25 + .75 * chance(n + 70) });
            for (let s = 0; s <= hair.steps; s++) for (const edge of [0, 1]) part.points.push({ u: box[0] + 1 + (box[2] - 2) * s / hair.steps, v: box[1] + box[3] * edge });
            for (let s = 0; s < hair.steps; s++) { const i = at + s * 2; part.index.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); }
        }
        return part;
    },
    // Comb the locks over this pose. `core` is the line of the tail, `swing` how far the
    // hair along it has blown or fallen from where it lies at rest (js/dog-rig.js).
    comb(out, at, part, hair, core, swing, scale, pose) {
        const turn = i => Math.atan2(core[i + 1].y - core[i].y, core[i + 1].x - core[i].x), bones = core.length - 1, gust = Math.min(1.4, pose.wind); let n = 0;
        for (const lock of part.locks) {
            const along = lock.t * bones, i = Math.min(bones - 1, Math.floor(along)), f = along - i, a = core[i], b = core[i + 1];
            // The core's direction, eased across its joints, always turning the short way.
            const j = Math.max(0, Math.min(bones - 1, f < .5 ? i - 1 : i + 1)), here = turn(i); let bend = turn(j) - here; bend = Math.atan2(Math.sin(bend), Math.cos(bend));
            const line = here + bend * Math.abs(f - .5), s = Math.min(swing.length - 1.001, lock.t * (swing.length - 1)), k = Math.floor(s), blown = swing[k] + (swing[k + 1] - swing[k]) * (s - k);
            const lay = hair.lay * Math.PI / 180 * (1 - .9 * lock.close) * lock.lay, step = lock.length * scale / hair.steps;
            let angle = line - lock.side * lay + lock.turn * (1 - .5 * lock.close) + blown * (lock.side > 0 ? 1 : .6) * (1 - .7 * lock.close), x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f;
            for (let q = 0; q <= hair.steps; q++) {
                const u = q / hair.steps, w = lock.width * scale * (1 - .3 * u) / 2, nx = -Math.sin(angle) * w, ny = Math.cos(angle) * w;
                for (const edge of [-1, 1]) { const p = part.points[n++]; out[at++] = x + nx * edge; out[at++] = y + ny * edge; out[at++] = p.u; out[at++] = p.v; out[at++] = lock.shade; }
                x += Math.cos(angle) * step; y += Math.sin(angle) * step;
                // Each lock curves back along the tail, and a slow wave runs out to its tip.
                angle += lock.side * lay * .5 / hair.steps + (hair.wave * (.25 + gust) * Math.sin(pose.time * hair.beat - u * 2.6 - lock.t * 4 + lock.beat * .35) * u + blown * .35 * (1 - .5 * lock.close)) / hair.steps;
            }
        }
        return at;
    },

    // How much each point of the head swings with the lower jaw: none above the lips or
    // behind the throat, all of it at the chin.
    hangJaw(head, hinge) {
        const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
        for (const p of head.points) {
            const a = Math.atan2(p.v - hinge[1], p.u - hinge[0]) * 180 / Math.PI;
            p.jaw = a < 0 ? 0 : ease((a - 2) / 26) * ease((130 - a) / 70); p.jx = p.u - hinge[0]; p.jy = p.v - hinge[1];
        }
    },
    // The face for this pose, and how far the jaw is swung up from its painted position.
    // At a gallop a dog takes one breath per stride, so the jaw follows the stride.
    face(shell, pose) {
        const faces = shell.faces || {}, panting = faces.pant && pose.running > .45, blink = pose.blink > .5;
        const face = panting ? (blink && faces.pantBlink) || faces.pant : blink ? faces.blink : null, box = shell.parts.head.box;
        const settle = Math.min(1, (pose.running - .45) / .55), breath = .5 + .5 * Math.cos(2 * Math.PI * (pose.phase - .8));
        return { du: face ? face.at[0] - box[0] : 0, dv: face ? face.at[1] - box[1] : 0,
            jaw: panting ? -(shell.jaw.shut * (1 - settle) + shell.jaw.breath * breath * settle) * Math.PI / 180 : 0 };
    },

    // Bend one part so its joints land on `target`. Around a fold the turn is shared
    // smoothly between the two bones about the joint itself, which keeps the limb's
    // thickness; along a bone the art stretches by the few percent the pose asks for.
    // `girth` slims or fills a part across the bone without moving any joint.
    // `flow` stirs a long coat: `amount` in skeleton units, `beat` in radians.
    pour(out, at, part, target, scale, shade, face = null, flow = null, body = null) {
        const pull = this.pull(part.bones, target, scale), spot = this.spot;
        for (const p of part.points) {
            let u = p.u, v = p.v, dx = 0, dy = 0;
            if (face) {
                u += face.du; v += face.dv;
                if (face.jaw && p.jaw) { const jc = Math.cos(face.jaw * p.jaw) - 1, js = Math.sin(face.jaw * p.jaw); dx = p.jx * jc - p.jy * js; dy = p.jx * js + p.jy * jc; }
            }
            this.put(p, part.bones, pull, target, scale, flow, dx, dy); let x = spot.x, y = spot.y;
            if (body && p.led) { // the mean of the near and the far leg
                let lx = 0, ly = 0; for (const leg of body.legs[p.led.slot]) { this.put(p.led.hung, leg.bones, leg.pull, leg.target, scale, flow, 0, 0); lx += spot.x / 2; ly += spot.y / 2; }
                x += (lx - x) * p.led.share; y += (ly - y) * p.led.share;
            }
            if (body && p.base) { const g = p.grip; this.put(p.base, body.bones, body.pull, body.target, scale, flow, 0, 0); x = spot.x + (x - spot.x) * g; y = spot.y + (y - spot.y) * g; }
            out[at++] = x; out[at++] = y; out[at++] = u; out[at++] = v; out[at++] = shade;
        }
        return at;
    },
    // How far each bone has turned and stretched from the way it was painted.
    pull(bones, target, scale) {
        const turn = [], stretch = [];
        bones.forEach((bone, i) => {
            const dx = target[i + 1].x - target[i].x, dy = target[i + 1].y - target[i].y;
            let a = Math.atan2(dy, dx) - bone.angle; const near = i ? turn[i - 1] : 0;
            while (a - near > Math.PI) a -= 2 * Math.PI; while (a - near < -Math.PI) a += 2 * Math.PI;
            turn.push(a); stretch.push(Math.hypot(dx, dy) / (bone.length * scale));
        });
        return { turn, stretch };
    },
    // One point on its bones, into `spot`. (dx, dy) shifts it first.
    put(p, bones, { turn, stretch }, target, scale, flow, dx, dy) {
        const b = bones[p.bone], k = (p.x * b.x + p.y * b.y) * (stretch[p.bone] - 1);
        let x = p.x + b.x * k + dx, y = p.y + b.y * k + dy, a = turn[p.bone];
        if (p.weight < 1) {
            const i = p.bone - 1, q = bones[i], m = (p.x * q.x + p.y * q.y) * (stretch[i] - 1), w = p.weight;
            x = (p.x + q.x * m) * (1 - w) + x * w; y = (p.y + q.y * m) * (1 - w) + y * w; a = turn[i] * (1 - w) + a * w;
        }
        const c = Math.cos(a) * scale, s = Math.sin(a) * scale, o = target[p.bone], sway = this.sway(p, flow);
        this.spot.x = o.x + x * c - y * s + sway.x; this.spot.y = o.y + x * s + y * c + sway.y;
    },
    spot: { x: 0, y: 0 },

    // Every vertex of the dog for this pose, in skeleton units.
    vertices(shell, pose) {
        const mesh = this.mesh(shell), out = mesh.vertices, scale = shell.scale; let at = 0;
        const legs = Object.fromEntries(pose.legs.map(leg => [leg.id, leg.joints]));
        const flow = shell.coat ? { amount: shell.coat * Math.min(1.5, pose.wind), beat: pose.time * 8 } : null;
        const head = pose.head, joint = shell.head.joint, c = Math.cos(head.angle), s = Math.sin(head.angle);
        const onHead = p => { const x = (p[0] - joint[0]) * scale, y = (p[1] - joint[1]) * scale; return { x: head.x + x * c - y * s, y: head.y + x * s + y * c }; };
        // A part with two joints is carried whole: its root sits at `root`, turned by `angle`.
        const carried = (part, root, angle) => { const b = part.bones[0], l = b.length * scale; return [root, { x: root.x + Math.cos(b.angle + angle) * l, y: root.y + Math.sin(b.angle + angle) * l }]; };
        const core = this.along(pose.tail.slice(0, shell.tail.points), mesh.parts.tail.bones, scale);
        const trunk = [pose.hip, pose.spineMid, pose.neckBase, head], body = { bones: mesh.parts.body.bones, target: trunk, pull: this.pull(mesh.parts.body.bones, trunk, scale), legs: {} };
        for (const name of ['fore', 'hind']) body.legs[name] = ['Near', 'Far'].map(side => ({ bones: mesh.parts[name].bones, target: legs[name + side], pull: this.pull(mesh.parts[name].bones, legs[name + side], scale) }));
        for (const slot of this.order) {
            const part = mesh.parts[this.partFor(slot)]; let target, shade = 1;
            if (slot.startsWith('hair')) { if (part.locks.length) at = this.comb(out, at, part, shell.hair, core, pose.tailHair, scale, pose); continue; }
            if (slot === 'body') target = trunk;
            else if (slot === 'head') target = carried(part, onHead(joint), head.angle);
            else if (slot === 'earNear' || slot === 'earFar') {
                const near = slot === 'earNear', turn = head.angle + (near ? shell.ears.near : shell.ears.far) * Math.PI / 180;
                at = this.flop(out, at, part, onHead(shell.head[slot]), turn, pose.ears[near ? 0 : 1], scale * shell.ears.size, near ? 1 : .6, flow); continue;
            } else if (slot === 'tail') target = core;
            else { target = legs[slot]; if (slot.endsWith('Far')) shade = 0; }
            at = this.pour(out, at, part, target, scale, shade, slot === 'head' ? this.face(shell, pose) : null, flow, body);
        }
        return mesh;
    },

    // Lay a chain of bones (their painted lengths) along the tail's curve.
    along(curve, bones, scale) {
        const points = [curve[0]]; let i = 0, x = curve[0].x, y = curve[0].y, angle = 0;
        for (const bone of bones) {
            let left = bone.length * scale;
            while (i < curve.length - 1) {
                const dx = curve[i + 1].x - x, dy = curve[i + 1].y - y, d = Math.hypot(dx, dy); if (d > 1e-6) angle = Math.atan2(dy, dx);
                if (d >= left) break;
                left -= d; i++; x = curve[i].x; y = curve[i].y;
            }
            x += Math.cos(angle) * left; y += Math.sin(angle) * left; points.push({ x, y });
        }
        return points;
    },

    // ---- Drawing ------------------------------------------------------------------
    context() {
        if (this.gl || this.failed || typeof document === 'undefined') return this.gl;
        try {
            const canvas = document.createElement('canvas'); canvas.width = canvas.height = 16;
            const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
            if (!gl) throw new Error('WebGL2 is not available');
            canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); this.gl = null; this.textures.clear(); this.failed = true; });
            canvas.addEventListener('webglcontextrestored', () => { this.failed = false; });
            const compile = (type, source) => { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
            const program = gl.createProgram();
            gl.attachShader(program, compile(gl.VERTEX_SHADER, `#version 300 es
                in vec2 at; in vec2 art; in float light; uniform vec4 view; uniform vec2 sheet; out vec2 uv; out float shade;
                void main() { uv = art / sheet; shade = light; gl_Position = vec4((at - view.xy) * view.zw * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); }`));
            gl.attachShader(program, compile(gl.FRAGMENT_SHADER, `#version 300 es
                precision mediump float; in vec2 uv; in float shade; uniform sampler2D coat; uniform vec3 far; out vec4 colour;
                void main() { vec4 c = texture(coat, uv, -.6);
                    // A far leg starts behind the body: where its melted top shows past the rump it is
                    // cut to a clean edge, never seen through.
                    if (shade < .01) { float a = clamp((c.a - .5) * 2.4 + .5, 0., 1.); c *= a / max(c.a, .001); }
                    colour = vec4(c.rgb * mix(far, vec3(1.), shade), c.a); }`));
            gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
            gl.useProgram(program);
            gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
            for (const [name, size, offset] of [['at', 2, 0], ['art', 2, 8], ['light', 1, 16]]) { const i = gl.getAttribLocation(program, name); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, size, gl.FLOAT, false, 20, offset); }
            gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
            this.view = gl.getUniformLocation(program, 'view'); this.sheet = gl.getUniformLocation(program, 'sheet'); this.far = gl.getUniformLocation(program, 'far');
            this.gl = gl;
        } catch (error) { this.failed = true; console.warn('Painted rig unavailable, using sprite frames:', error.message); }
        return this.gl;
    },
    texture(shell) {
        let t = this.textures.get(shell); if (t) return t;
        const image = this.images.get(shell.id), gl = this.gl; if (!image) return null;
        t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        this.textures.set(shell, t);
        return t;
    },
    ready(shell) { return Boolean(shell && this.images.get(shell.id) && this.context()); },

    // Draw `pose` with its paw root at (x, y); `size` is the drawn size of the 512 frame.
    // `lift` moves the dog up from the pose's own height (render interpolation).
    draw(ctx, shell, pose, x, y, size) {
        if (!pose || !this.ready(shell)) return false;
        const gl = this.gl, F = this.frame, unit = size / 512, m = ctx.getTransform?.(), zoom = m ? Math.hypot(m.a, m.b) : 1;
        const density = Math.min(2.4, Math.max(.25, unit * zoom)), w = Math.ceil(F.w * density), h = Math.ceil(F.h * density);
        const canvas = gl.canvas, texture = this.texture(shell); if (!texture || gl.isContextLost()) return false;
        if (canvas.width < w || canvas.height < h) { canvas.width = Math.max(canvas.width, w); canvas.height = Math.max(canvas.height, h); }
        const mesh = this.vertices(shell, pose);
        gl.viewport(0, canvas.height - h, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform4f(this.view, pose.rootX + F.x, pose.rootY + F.y, 1 / (w / density), 1 / (h / density)); gl.uniform2f(this.sheet, ...shell.textureSize); gl.uniform3f(this.far, ...shell.farTint);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.DYNAMIC_DRAW); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.index, gl.STATIC_DRAW);
        gl.drawElements(gl.TRIANGLES, mesh.index.length, gl.UNSIGNED_SHORT, 0);
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(canvas, 0, 0, w, h, x + F.x * unit, y + F.y * unit, w / density * unit, h / density * unit);
        return true;
    },

    // The bare skeleton, for the lab and for review sheets.
    bones(ctx, shell, pose, x, y, size, options = {}) {
        const k = size / 512, at = p => [x + (p.x - pose.rootX) * k, y + (p.y - pose.rootY) * k];
        const line = (points, colour, width) => { ctx.strokeStyle = colour; ctx.lineWidth = width * k; ctx.beginPath(); points.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...at(p))); ctx.stroke(); };
        ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; if (options.alpha) ctx.globalAlpha = options.alpha;
        for (const leg of pose.legs) if (leg.side === 'far') line(leg.joints, '#8FB0D6', 6);
        if (shell.tail.bones) line(pose.tail.slice(0, shell.tail.bones + 1), '#8a8a8a', 4); line([pose.hip, pose.spineMid, pose.neckBase, pose.head], '#26302f', 8);
        ctx.fillStyle = '#26302f'; ctx.beginPath(); ctx.arc(...at(pose.head), 15 * k, 0, 7); ctx.fill();
        line([pose.head, { x: pose.head.x + Math.cos(pose.head.angle) * 44, y: pose.head.y + 6 + Math.sin(pose.head.angle) * 44 }], '#26302f', 9);
        for (const leg of pose.legs) if (leg.side === 'near') line(leg.joints, leg.girdle === 'hind' ? '#C2571A' : '#1D5FA8', 7);
        for (const leg of pose.legs) if (leg.planted) { const [px, py] = at(leg.plant); ctx.fillStyle = '#D2261C'; ctx.beginPath(); ctx.arc(px, py, 6.5 * k, 0, 7); ctx.fill(); }
        ctx.restore();
    }
};

if (typeof module !== 'undefined') module.exports = { DogShell };
