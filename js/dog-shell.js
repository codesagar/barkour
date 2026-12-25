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
        if (shell.parts.head.sew) this.joinNeck(parts.head, shell.parts.head, shell.head.joint, shell.parts.body);
        for (const name of ['fore', 'hind']) if (shell.parts[name].skin) this.joinSkin(parts[name], { ...shell.parts[name], slot: name }, parts.body, shell.parts.body);
        if (shell.jaw) this.hangJaw(parts.head, shell.jaw.hinge);
        for (const slot of ['hairBehind', 'hairOver']) parts[slot] = this.lockMesh(shell.hair, slot === 'hairOver');
        const index = [], ranges = {}; let count = 0;
        for (const slot of this.order) {
            const part = parts[this.partFor(slot, shell)]; ranges[slot] = count;
            for (const i of part.index) index.push(i + count);
            count += part.points.length;
        }
        ready = { parts, ranges, count, frame: this.frameOf(shell.parts.body), index: new Uint16Array(index), vertices: new Float32Array(count * 5) };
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
            const across = ((-ox * dy + oy * dx) / l + (part.above || 0)) * (girth - 1); ox -= dy / l * across; oy += dx / l * across;
        }
        // Long hair is loose at the outline and still over the body.
        const b = bones[bone], out = Math.abs(ox * b.y - oy * b.x), t = part.fur ? Math.max(0, Math.min(1, (out - part.fur[0]) / (part.fur[1] - part.fur[0]))) : 0;
        const point = { u: x, v: y, x: ox, y: oy, bone, weight, fur: t * t * (3 - 2 * t) };
        // With the trunk tipped down and the head held up, the muscle over the shoulders bunches
        // and fills the angle between back and neck, so the topline does not sink there. The
        // belly is drawn up at the same time instead of hanging out below the ribs.
        const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
        if (part.nape) {
            const [lift, behind, ahead, deep] = part.nape, [nx, ny] = J[bones.length - 1], run = x - nx;
            point.rise = lift * ease(1 + (run < 0 ? run / behind : -run / ahead)) * ease((ny - y) / deep);
        }
        if (part.belly) { const [lift, at, wide, from, deep] = part.belly; point.rise = (point.rise || 0) + lift * ease(1 - Math.abs(x - at) / wide) * ease((y - from) / deep); }
        // As the hind legs reach forward the pelvis tucks and the muscle behind the hip is drawn
        // flat over it, most of all at the seat.
        if (part.seat) { const [pull, wide, above, deep] = part.seat, [hx, hy] = J[0]; point.seat = pull * ease((hx - x) / wide) * ease((y - hy + above) / deep); }
        return point;
    },
    // The lower part of the head is the same skin as the neck: held by the neck at `sew[0]` and
    // carried by the head from `sew[1]` on, so throat and nape stay one line however it nods.
    joinNeck(head, part, joint, body) {
        const frame = this.frameOf(body), [nx, ny] = body.joints[body.joints.length - 1], [[ax, ay], [bx, by]] = part.sew, l = (bx - ax) ** 2 + (by - ay) ** 2;
        for (const p of head.points) {
            const t = Math.max(0, Math.min(1, ((p.u - ax) * (bx - ax) + (p.v - ay) * (by - ay)) / l)); p.grip = t * t * (3 - 2 * t);
            if (p.grip < 1) p.base = this.hang(body, frame, p.u - joint[0] + nx, p.v - joint[1] + ny);
            // How far behind the collar, the line from the corner of the throat to the nape: from there on it is neck, painted on the head.
            if (part.collar) { const [[cx, cy], [dx, dy], soft] = part.collar; p.neck = ((p.u - cx) * (dy - cy) - (p.v - cy) * (dx - cx)) / Math.hypot(dx - cx, dy - cy) / soft; }
        }
    },
    // The top of a leg is the same skin as the body around it. Each of its points also knows
    // where it lies on the body, and `grip` is how far it has let go of the ribs and follows
    // the leg: none at `skin[0]`, wholly from `skin[1]` on. So the line of the breast runs on
    // into the leg in every pose, with no edge between the two.
    joinSkin(leg, part, trunk, body) {
        const frame = this.frameOf(body), own = this.frameOf(part), at = p => [p.box[0] - p.cut.at[0] * p.cut.zoom, p.box[1] - p.cut.at[1] * p.cut.zoom];
        const [lx, ly] = at(part), [bx, by] = at(body), [[ax, ay], [ex, ey]] = part.skin, dx = ex - ax, dy = ey - ay, l = dx * dx + dy * dy;
        const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, grip = (u, v) => ease(((u - ax) * dx + (v - ay) * dy) / l);
        const onBody = (u, v) => this.hang(body, frame, u - lx + bx, v - ly + by), webs = leg.webs = (part.webs || []).map(web => this.webOf(web, onBody, (u, v) => this.hang(part, own, u, v)));
        const sew = (p, u, v) => { p.grip = grip(u, v); p.webs = this.onWebs(webs, u, v); p.base = p.grip < 1 || p.webs ? onBody(u, v) : null; return p; };
        for (const p of leg.points) sew(p, p.u, p.v);
        // The trunk under it gives way in the same way, by `follow[2]` on the leg's side of the
        // body and not at all past `follow[1]`, so neither rump nor breastbone shows behind a leg.
        const [from, to, share] = part.follow, [hip, , hock] = part.joints;
        leg.reach = Math.atan2(hock[1] - hip[1], hock[0] - hip[0]);
        for (const p of trunk.points) {
            const u = p.u - bx + lx, v = p.v - by + ly, side = 1 - ease((u - from) / (to - from)); if (side < .001) continue;
            const hung = sew(this.hang(part, own, u, v), u, v); hung.webs = hung.webs?.filter(({ web }) => !web.fold); const w = side * Math.max(share, ...(hung.webs || []).map(web => web.w));
            if (hung.grip > .001 || hung.webs) p.led = { slot: part.slot, share: w, hung };
        }
    },
    // Skin and muscle also stretch from the body to the lower leg, past the joints between:
    // from the seat bone down to the hock, and from the breast to the forearm. `line` is that
    // stretch of the outline as painted, a cubic curve: it leaves the body the way the body
    // runs there and meets the leg the way the leg runs there, in any pose. Coat near it rides
    // on it instead of on the bones, so a folded leg is filled behind the thigh and below the
    // breast, as on a dog, and a stretched one is one long line.
    webOf(web, onBody, onLeg) {
        const [a, b, c, d] = web.line;
        return { ...web, chord: Math.hypot(d[0] - a[0], d[1] - a[1]), a: onBody(...a), out: onBody(...b), b: onLeg(...d), back: [c[0] - d[0], c[1] - d[1]] };
    },
    curve(out, t, a, b, c, d) { const s = 1 - t; for (const i of [0, 1]) out[i] = s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]; },
    // How firmly one point rides on each line: wholly at the outline and beyond it, less and
    // less over `deep` px into the limb. It leaves the body over the first of `ends` and
    // passes to the leg's own bones over the last.
    onWebs(webs, u, v) {
        const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, held = [], at = [0, 0];
        for (const web of webs) {
            const [a, b, c, d] = web.line; let t = 0, near = Infinity;
            for (let step = 1 / 16, from = 0, to = 1; step > 1e-4; from = Math.max(0, t - step), to = Math.min(1, t + step), step /= 8) for (let k = from; k <= to + 1e-9; k += step) {
                this.curve(at, k, a, b, c, d); const far = Math.hypot(u - at[0], v - at[1]); if (far < near) { near = far; t = k; }
            }
            this.curve(at, t, a, b, c, d); const m = 1 - t, dx = m * m * (b[0] - a[0]) + 2 * m * t * (c[0] - b[0]) + t * t * (d[0] - c[0]), dy = m * m * (b[1] - a[1]) + 2 * m * t * (c[1] - b[1]) + t * t * (d[1] - c[1]);
            const out = ((v - at[1]) * dx - (u - at[0]) * dy) / Math.hypot(dx, dy) * web.side, w = t <= 0 || t >= 1 ? 0 : ease((1 - t) / web.ends[1]) * ease(1 + out / web.deep);
            if (w > .001) held.push({ web, t, out, w, on: ease(t / web.ends[0]), run: [at[0] - a[0], at[1] - a[1]] });
        }
        return held.length ? held : null;
    },
    // Where the webs of one leg run in this pose. They shorten and stretch with it: slack, they
    // gather and fill out by `full`, drawn tight they thin a little.
    stretchWebs(leg, body, scale) {
        if (!leg.webs) return leg;
        const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, spot = this.spot, turned = (p, { turn }) => p.weight < 1 ? turn[p.bone - 1] * (1 - p.weight) + turn[p.bone] * p.weight : turn[p.bone];
        const hang = (x, y, [ox, oy], angle, k) => { const c = Math.cos(angle) * scale * k, s = Math.sin(angle) * scale * k; return [x + ox * c - oy * s, y + ox * s + oy * c]; };
        // The same for the whole leg, from hip to hock: that line never shrinks to a point.
        const [hip, , hock] = leg.target, swung = Math.sin(Math.atan2(hock.y - hip.y, hock.x - hip.x) - leg.reach - body.pull.turn[0]);
        leg.lines = new Map(leg.webs.map(web => {
            this.put(web.a, body.bones, body.pull, body.target, scale, null, 0, 0); const a = [spot.x, spot.y], turn = turned(web.a, body.pull), [p, , , q] = web.line;
            this.put(web.out, body.bones, body.pull, body.target, scale, null, 0, 0); const o = [spot.x - a[0], spot.y - a[1]];
            this.put(web.b, leg.bones, leg.pull, leg.target, scale, null, 0, 0); const d = [spot.x, spot.y], X = d[0] - a[0], Y = d[1] - a[1], k = Math.hypot(X, Y) / (web.chord * scale);
            // How far the leg has swung back on the body: the muscle behind the hip swells with it.
            const back = Math.max(0, Math.sin(Math.atan2(Y, X) - Math.atan2(q[1] - p[1], q[0] - p[0]) - turn));
            return [web, { a, b: [a[0] + o[0] * k, a[1] + o[1] * k], short: [Math.cos(turn) * scale * (k - 1), Math.sin(turn) * scale * (k - 1)], c: hang(...d, web.back, turned(web.b, leg.pull), k), d,
                thick: k < 1 ? k : 1 / Math.sqrt(k), size: web.side * scale, full: web.side * scale * (web.full * Math.max(0, 1 - k) + (web.swell || 0) * back * ease((k - .75) / .35)), hold: web.fold ? ease((swung - web.fold[0]) / (web.fold[1] - web.fold[0])) : 1 }];
        }));
        return leg;
    },
    // One point of a leg, or of the trunk under it, into `spot`: from the ribs by way of the
    // webs to the leg's own bones.
    sewn(p, leg, body, scale, flow, dx = 0, dy = 0) {
        const spot = this.spot; let x, y, bx = 0, by = 0;
        if (p.base) { this.put(p.base, body.bones, body.pull, body.target, scale, flow, 0, 0); bx = spot.x; by = spot.y; }
        this.put(p, leg.bones, leg.pull, leg.target, scale, flow, dx, dy); x = spot.x; y = spot.y;
        if (p.grip < 1) { const grip = p.grip + (1 - p.grip) * (leg.free || 0); x = bx + (x - bx) * grip; y = by + (y - by) * grip; }
        if (p.webs) for (const { web, t, out, w, on, run } of p.webs) {
            const { a, b, c, d, thick, size, short, full, hold } = leg.lines.get(web); if (!hold) continue; const m = 1 - t, A = m * m, B = 2 * m * t, C = t * t;
            const dx = A * (b[0] - a[0]) + B * (c[0] - b[0]) + C * (d[0] - c[0]), dy = A * (b[1] - a[1]) + B * (c[1] - b[1]) + C * (d[1] - c[1]), l = Math.hypot(dx, dy) || 1, off = (out * size * (1 + (thick - 1) * on) + full * 16 * C * A) / l;
            const X = m * A * a[0] + 1.5 * B * m * b[0] + 1.5 * B * t * c[0] + t * C * d[0] - dy * off, Y = m * A * a[1] + 1.5 * B * m * b[1] + 1.5 * B * t * c[1] + t * C * d[1] + dx * off;
            // Where the line leaves the body, the body's own skin gathers or stretches with it.
            const ox = bx + run[0] * short[0] - run[1] * short[1], oy = by + run[0] * short[1] + run[1] * short[0];
            x += (ox + (X - ox) * on - x) * w * hold; y += (oy + (Y - oy) * on - y) * w * hold;
        }
        spot.x = x; spot.y = y;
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
            part.locks.push({ t, side: top ? -1 : 1, length, width: hair.width * (.8 + .5 * chance(n + 30)), lay: over ? .45 : 1, turn: (chance(n + 40) - .5) * .45, beat: chance(n + 60) * 6.3, light: .55 + .6 * chance(n + 80), close: ease(.6, 1, t), shade: over ? 1 : .25 + .75 * chance(n + 70) });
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
            const line = here + bend * Math.abs(f - .5), s = Math.min(swing.length - 1.001, lock.t * (swing.length - 1)), k = Math.floor(s);
            // Hair blown against its lie bends over and stays a fringe: each lock gives by its own
            // amount, and none stands straight up from the tail.
            const blown = hair.give * Math.tanh((swing[k] + (swing[k + 1] - swing[k]) * (s - k)) / hair.give) * lock.light;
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
        const faces = shell.faces || {};
        if (pose.mouth > .3 && faces.lick) { const { box } = shell.parts.head, { at } = faces.lick; return { du: at[0] - box[0], dv: at[1] - box[1], jaw: -shell.mouth.open * (1 - pose.mouth) * Math.PI / 180 }; } // lips parted for the tongue
        const panting = faces.pant && pose.running > .45, blink = pose.blink > .5;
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
    pour(out, at, part, target, scale, shade, face = null, flow = null, body = null, leg = null) {
        const pull = body && target === body.target ? body.pull : this.pull(part.bones, target, scale), spot = this.spot;
        for (const p of part.points) {
            let u = p.u, v = p.v, dx = 0, dy = 0;
            if (face) {
                u += face.du; v += face.dv;
                if (face.jaw && p.jaw) { const jc = Math.cos(face.jaw * p.jaw) - 1, js = Math.sin(face.jaw * p.jaw); dx = p.jx * jc - p.jy * js; dy = p.jx * js + p.jy * jc; }
            }
            if (leg) this.sewn(p, leg, body, scale, flow, dx, dy); else this.put(p, part.bones, pull, target, scale, flow, dx, dy);
            let x = spot.x, y = spot.y;
            if (body && p.led) { // the mean of the near and the far leg
                let lx = 0, ly = 0; for (const leg of body.legs[p.led.slot]) { this.sewn(p.led.hung, leg, body, scale, flow); lx += spot.x / 2; ly += spot.y / 2; }
                x += (lx - x) * p.led.share; y += (ly - y) * p.led.share;
            }
            out[at++] = x; out[at++] = y; out[at++] = u; out[at++] = v; out[at++] = leg && p.neck > leg.bare ? 1 + Math.min(1, p.neck - leg.bare) : shade;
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
    put(p, bones, { turn, stretch, gather = 0 }, target, scale, flow, dx, dy) {
        const b = bones[p.bone], k = (p.x * b.x + p.y * b.y) * (stretch[p.bone] - 1);
        let x = p.x + b.x * k + dx, y = p.y + b.y * k + dy, a = turn[p.bone];
        if (p.weight < 1) {
            const i = p.bone - 1, q = bones[i], m = (p.x * q.x + p.y * q.y) * (stretch[i] - 1), w = p.weight;
            x = (p.x + q.x * m) * (1 - w) + x * w; y = (p.y + q.y * m) * (1 - w) + y * w; a = turn[i] * (1 - w) + a * w;
        }
        if (p.rise) y -= p.rise * Math.max(0, Math.sin(turn[turn.length - 2]));
        if (p.seat) x += p.seat * gather;
        const c = Math.cos(a) * scale, s = Math.sin(a) * scale, o = target[p.bone], sway = this.sway(p, flow);
        this.spot.x = o.x + x * c - y * s + sway.x; this.spot.y = o.y + x * s + y * c + sway.y;
    },
    spot: { x: 0, y: 0 },

    // The trunk in this pose: its bones, and how far the legs are gathered under it.
    trunk(mesh, pose, scale) {
        const bones = mesh.parts.body.bones, target = [pose.hip, pose.spineMid, pose.neckBase, pose.head], flex = Math.max(0, Math.min(1, pose.flex));
        return { bones, target, pull: { ...this.pull(bones, target, scale), gather: flex * flex * (3 - 2 * flex) }, legs: {} };
    },

    // The line the painted tail follows. Its root is part of the rump and moves with that skin.
    // A stub may be drawn smaller and sit elsewhere on the rump than a long tail's first bone.
    tail(shell, mesh, pose, body) {
        const scale = shell.scale, part = shell.parts.body, size = shell.tail.size || 1, [ox, oy] = shell.tail.shift || [0, 0], c = Math.cos(pose.bodyAngle), s = Math.sin(pose.bodyAngle);
        const [root] = pose.tail, x = root.x - pose.hip.x, y = root.y - pose.hip.y, [hx, hy] = part.joints[0];
        this.put(this.hang(part, mesh.frame, hx + (x * c + y * s + ox) / scale, hy + (y * c - x * s + oy) / scale), body.bones, body.pull, body.target, scale, null, 0, 0);
        const dx = this.spot.x - root.x, dy = this.spot.y - root.y;
        return this.along(pose.tail.slice(0, shell.tail.points).map(p => ({ x: p.x + dx, y: p.y + dy })), mesh.parts.tail.bones, scale * size);
    },

    // Every vertex of the dog for this pose, in skeleton units.
    vertices(shell, pose) {
        const mesh = this.mesh(shell), out = mesh.vertices, scale = shell.scale; let at = 0;
        const legs = Object.fromEntries(pose.legs.map(leg => [leg.id, leg.joints]));
        const flow = shell.coat ? { amount: shell.coat * Math.min(1.5, pose.wind), beat: pose.time * 8 } : null;
        const head = pose.head, joint = shell.head.joint, c = Math.cos(head.angle), s = Math.sin(head.angle);
        const onHead = p => { const x = (p[0] - joint[0]) * scale, y = (p[1] - joint[1]) * scale; return { x: head.x + x * c - y * s, y: head.y + x * s + y * c }; };
        // A part with two joints is carried whole: its root sits at `root`, turned by `angle`.
        const carried = (part, root, angle) => { const b = part.bones[0], l = b.length * scale; return [root, { x: root.x + Math.cos(b.angle + angle) * l, y: root.y + Math.sin(b.angle + angle) * l }]; };
        const body = this.trunk(mesh, pose, scale), trunk = body.target, core = this.tail(shell, mesh, pose, body);
        for (const name of ['fore', 'hind']) body.legs[name] = ['Near', 'Far'].map(side => this.stretchWebs({ bones: mesh.parts[name].bones, webs: mesh.parts[name].webs, reach: mesh.parts[name].reach, target: legs[name + side], pull: this.pull(mesh.parts[name].bones, legs[name + side], scale) }, body, scale));
        for (const slot of this.order) {
            const part = mesh.parts[this.partFor(slot)]; let target, shade = 1, leg = null;
            if (slot.startsWith('hair')) { if (part.locks.length) at = this.comb(out, at, part, shell.hair, core, pose.tailHair, scale, pose); continue; }
            if (slot === 'body') target = trunk;
            else if (slot === 'head') { target = carried(part, onHead(joint), head.angle); if (shell.parts.head.sew) leg = { bones: part.bones, target, pull: this.pull(part.bones, target, scale), free: pose.open, bare: pose.bare }; }
            else if (slot === 'earNear' || slot === 'earFar') {
                const near = slot === 'earNear', turn = head.angle + (near ? shell.ears.near : shell.ears.far) * Math.PI / 180;
                at = this.flop(out, at, part, onHead(shell.head[slot]), turn, pose.ears[near ? 0 : 1], scale * shell.ears.size, near ? 1 : .6, flow); continue;
            } else if (slot === 'tail') target = core;
            else { const far = slot.endsWith('Far'); target = legs[slot]; leg = body.legs[this.partFor(slot)][far ? 1 : 0]; if (far) shade = 0; }
            const from = at;
            at = this.pour(out, at, part, target, slot === 'tail' ? scale * (shell.tail.size || 1) : scale, shade, slot === 'head' ? this.face(shell, pose) : null, flow, body, leg);
            if (pose.mould?.length && slot !== 'tail') this.press(out, from, at, pose.mould.filter(p => !p.part || (p.part === 'head') === (slot === 'head')), pose.floor);
        }
        return mesh;
    },
    // Flesh the bones don't know about, for a pose that asks for it: each push moves what lies around (x, y) by (dx, dy),
    // less and less with the distance over `r`. Trunk, legs and head are moved by the same rule for the same place, so none
    // come apart; ears and tail hang free. What lies on the ground is pressed flat on it (`floor`: how low, and how much).
    press(out, from, end, pushes, floor) {
        for (let i = from; i < end; i += 5) {
            const x = out[i], y = out[i + 1];
            for (const p of pushes) {
                const u = (x - p.x) / p.r, v = (y - p.y) / p.r, d = u * u + v * v; if (d > 9) continue;
                const w = Math.exp(-d); out[i] += p.dx * w; out[i + 1] += p.dy * w;
            }
            if (floor && out[i + 1] > floor.y) out[i + 1] -= (out[i + 1] - floor.y) * floor.flat;
        }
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
                    // Above 1 the light counts how far a part has faded out over the one under it.
                    colour = vec4(c.rgb * mix(far, vec3(1.), min(shade, 1.)), c.a) * (1. - clamp(shade - 1., 0., 1.)); }`));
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
