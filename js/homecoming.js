// What happens around a run on the fitted trails: the other dog waiting past the gate, the
// tape, the trot home and the confetti, and the dog slowing to a stand when a run stops early.
//
// The time, the record and the photo belong to the line and are settled before any of this
// begins (Game.finish). Nothing here is read back by the rules; it only moves the picture.

// The dog who isn't running: stands about, tail going, and now and then bows to play.
class WaitingDog {
    // A play bow, against standing: the back sinks, chest and elbows come down to the ground and the forearms lie flat
    // on it in one line with the paws, well ahead of the chest. The neck reaches out of the shoulders on the line of the
    // back, longer than it stands because its curve straightens, and carries the head low over the arms, level, looking
    // at the other dog. The hind legs stay up. Heights and lengths as in js/dog-rig.js, angles in degrees; `stretch` is
    // the neck's length against standing. Buddy's arms are thick with hair, so his bones lie a little higher.
    static bow(id) { return { hip: 197, flex: -.7, lean: -8, reach: 109, look: -4, stretch: 1.3, ...(id === 'buddy' ? { withers: 111, blade: 50, pastern: 70, neck: 96 } : { withers: 99, blade: 50, pastern: 80, neck: 91 }) }; }
    constructor(asset) {
        this.asset = asset; this.bowing = false; this.low = this.sinking = this.out = this.reaching = 0; this.wag = true;
        this.coming = 0; this.come = this.closing = 0; this.met = false; this.mood = null; // coming over to the winner, see Thanks
        if (typeof DogRig === 'undefined' || typeof DogStage === 'undefined' || !DogStage.shellFor(asset)) return; // drawn from sprites instead
        this.shell = DOG_SHELL_DATA[asset.assetId];
        const rig = this.rig = new DogRig(this.shell.material, DogBody.of(asset.assetId)), aims = rig.aims.bind(rig), deg = Math.PI / 180, B = this.bow = WaitingDog.bow(asset.assetId);
        const own = rig.skeleton, ankle = { ...own.standAnkle }, move = rig.moveLeg.bind(rig); rig.skeleton = { ...own, standAnkle: ankle };
        this.shape = low => { ankle.fore = own.standAnkle.fore + (B.pastern - own.standAnkle.fore) * low; rig.skeleton.standBlade = own.standBlade + (B.blade - own.standBlade) * low; rig.skeleton.neck = own.neck * (1 + (B.stretch - 1) * low); };
        // The forepaws step out for it in one low arc, the near one a little behind the other, and back again after.
        rig.moveLeg = (dt, leg, goal, ground) => {
            if (rig.mode !== 'idle') return move(dt, leg, goal, ground);
            if (leg.girdle === 'hind') return this.come > .001 ? this.followOn(dt, leg, own, ground) : move(dt, leg, goal, ground);
            // The paw keeps carrying the dog all the way, so its leg is worked out like one that stands.
            const out = Math.max(0, Math.min(1, leg.side === 'far' ? this.out : this.out * (.7 + .3 * this.out))), x = own.stand[leg.id] + Math.max(0, B.reach * out - this.at), rest = { ankle: ankle.fore * deg, blade: rig.skeleton.standBlade * deg };
            leg.planted = true; leg.plant = { x: rig.x + x, y: ground(rig.x + x) }; leg.x.set(x); leg.h.set(15 * Math.sin(Math.PI * out)); leg.swing = 0;
            leg.ankle.follow(rest.ankle, dt, 24); leg.blade.follow(rest.blade, dt, 24); leg.curl.follow(0, dt, 24);
        };
        rig.aims = stride => {
            const a = aims(stride), low = this.low, to = (from, bow) => from + (bow - from) * low;
            if (rig.mode === 'idle' && this.mood) Thanks.sway(a, this.mood);
            if (rig.mode === 'idle' && low) { a.hip = to(a.hip, B.hip); a.withers = to(a.withers, B.withers); a.lean = to(a.lean, B.lean); a.flex = to(a.flex, B.flex); a.neck = to(a.neck, B.neck * deg); a.look = to(a.look, B.look * deg); }
            return a;
        };
        rig.reset(); for (let i = 0; i < 90; i++) rig.step(1 / 120, { x: 0, y: 0 }); // ears and tail settle out of sight
    }
    step(dt) {
        if (!this.rig) return;
        // Down with a will and up again, easing at both ends: the paws lead on the way down, the chest on the way up.
        const w = 11, v = this.bowing ? 15 : 9.5, to = this.bowing ? 1 : 0; this.sinking += (w * w * (to - this.low) - 2 * w * this.sinking) * dt; this.low += this.sinking * dt;
        // Coming over, he gets up forward: the forepaws stay where they reached out to and the body comes on over them.
        // The last bit waits until the winner stands still, so that they never run into each other.
        if (this.coming) { const u = this.gentle ? 3.5 : 7.5; this.closing += (u * u * ((this.met ? 1 : .66) - this.come) - 2 * u * this.closing) * dt; this.come += this.closing * dt; }
        else { this.reaching += (v * v * (to - this.out) - 2 * v * this.reaching) * dt; this.out += this.reaching * dt; }
        this.shape(this.low);
        if (this.wag && this.rig.reactionTime < .1) this.rig.react('finish');
        this.rig.step(dt, { x: this.at, y: 0 });
    }
    // Get up and go to the winner. Gently, he stands most of the way over from the start and only leans in.
    comeOver(far, gentle) { if (this.coming) return; this.coming = far; this.gentle = gentle; if (gentle) { this.come = .66; this.out = 1; } }
    // How far he has come over, on the skeleton, and one step of each hind paw to follow the body.
    get at() { return this.come * this.coming; }
    followOn(dt, leg, own, ground) {
        const far = leg.side === 'far', t = Math.max(0, Math.min(1, (this.come - (far ? .05 : .34)) / .31)), gone = t * t * (3 - 2 * t), rig = this.rig, x = own.stand[leg.id] + this.coming * gone - this.at;
        leg.planted = true; leg.plant = { x: rig.x + x, y: ground(rig.x + x) }; leg.x.set(x); leg.h.set(16 * Math.sin(Math.PI * gone)); leg.swing = 0;
        leg.ankle.follow(own.standAnkle.hind * Math.PI / 180, dt, 24); leg.blade.follow(own.standBlade * Math.PI / 180, dt, 24); leg.curl.follow(0, dt, 24);
    }
    draw(ctx, x, y, size, elapsed = 0) { // always facing the runner, that is to the left
        x -= this.at * size / 512;
        const long = Character.drawnLength(this.asset);
        ctx.fillStyle = 'rgba(35,38,25,.2)'; ctx.beginPath(); ctx.ellipse(x - (4 + 20 * this.low * size / 224), y + 3, (57 * long + 16 * this.low) * size / 224, 7 * size / 224, 0, 0, Math.PI * 2); ctx.fill(); // it reaches out with the paws
        ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1);
        if (!this.rig || !this.drawBow(ctx, y, size)) Character.drawIdle(ctx, this.asset, elapsed, 0, y, size);
        ctx.restore();
    }
    // Head up on a neck reaching forward, in the bow and at the winner's chin, is further than the two ever turn on a
    // run (about 55 degrees), and the seam between them (`sew` in js/dog-shell.js) is made for that. So past it the skin
    // behind the jaw lets go of the head more and more and lies on along the neck, up to under the ear: throat and nape
    // stay one coat, with no edge and no gap.
    drawBow(ctx, y, size) {
        const { pose } = this.rig, draw = () => DogShell.draw(ctx, this.shell, pose, 0, y, size), t = Math.max(0, Math.min(1, ((pose.neckAngle - pose.head.angle) * 180 / Math.PI - 58) / 40)), far = t * t * (3 - 2 * t); if (!far || !DogShell.ready(this.shell)) return draw();
        const skin = DogShell.mesh(this.shell).parts.head.points, own = skin.map(p => [p.grip, p.base]), bent = this.skin ||= WaitingDog.neckSkin(this.shell, skin);
        skin.forEach((p, i) => { p.grip += (bent[i].grip - p.grip) * far; p.base = bent[i].base; });
        try { return draw(); } finally { skin.forEach((p, i) => { [p.grip, p.base] = own[i]; }); } // the dog who runs shares this mesh
    }
    static neckSkin(shell, skin) {
        const { head, body } = shell.parts, frame = DogShell.frameOf(body), [nx, ny] = body.joints.at(-1), [jx, jy] = shell.head.joint, [[ax, ay], [bx, by]] = head.sew, l = (bx - ax) ** 2 + (by - ay) ** 2;
        return skin.map(p => {
            const along = ((p.u - ax) * (bx - ax) + (p.v - ay) * (by - ay)) / l, t = Math.max(0, Math.min(1, (along + .3) / 1.9)); // the seam itself runs from 0 to 1
            return { grip: t * t * (3 - 2 * t), base: DogShell.hang(body, frame, p.u - jx + nx, p.v - jy + ny) };
        });
    }
}

// Licks for the winner. The one who waited puts his nose up under the winner's chin and licks the side of the mouth, a
// few laps at a time; the winner shuts his eyes, lifts his chin into it and is rocked a little by every lap. In between
// they look at each other. It goes on for as long as they stand there, less and less often.
class Thanks {
    // How each holds head and shoulders, while licking and in between, against standing: degrees for neck and look,
    // skeleton units for the rest. The one who licks gets a little under the other, as a dog does who means well.
    static get LICKER() { return [{ neck: 37, look: -30, lean: 6, sink: -13 }, { neck: 31, look: -25, lean: -5, sink: -16 }]; }
    static get WINNER() { return [{ neck: -5, look: -13, lean: -2, sink: 0 }, { neck: -5, look: -4, lean: -5, sink: 0 }]; }
    // Laps in a row, and the rest after them in seconds. The last pair goes on.
    static get ROUNDS() { return [[4, .75], [3, 1.1], [4, 1.7], [3, 2.6]]; }
    static get LAP() { return .4; }
    // On each head as painted: where the tongue comes out between the lips, and the side of the mouth it is meant for.
    static mouth(id) { return id === 'buddy' ? { lip: [1028, 283], cheek: [990, 270], tongue: 6 } : { lip: [966, 279], cheek: [930, 268], tongue: 5.2 }; }

    static sway(aims, mood) { const deg = Math.PI / 180; aims.neck += mood.neck * deg; aims.look += mood.look * deg; aims.lean += mood.lean; aims.withers += mood.sink; }

    constructor(dog, mate, quiet) {
        this.dog = dog; this.mate = mate; this.quiet = quiet; this.time = 0; this.close = this.closing = 0; this.round = 0; this.lap = -1; this.first = null; this.wait = quiet ? .5 : .12; this.laps = 0;
        mate.mood = { neck: 0, look: 0, lean: 0, sink: 0 }; const rig = dog.runner.rig, aims = Object.getPrototypeOf(rig).aims; this.mood = { neck: 0, look: 0, lean: 0, sink: 0 };
        rig.aims = stride => { const a = aims.call(rig, stride); if (rig.mode === 'idle') Thanks.sway(a, this.mood); return a; };
    }
    // The next run starts with a dog that has nobody at his chin.
    static over(dog) { if (dog?.runner) delete dog.runner.rig.aims; }

    get speed() { return this.quiet ? .45 : 1; }
    // `still`: the winner stands. The first lap comes when the other is right up to him.
    step(dt, still, at) {
        if (still) this.time += dt; const met = still && this.mate.come > .93, [laps, rest] = Thanks.ROUNDS[Math.min(this.round, Thanks.ROUNDS.length - 1)], licking = this.lap >= 0;
        if (licking) { this.lap += dt / Thanks.LAP * this.speed; if (this.lap >= (this.quiet ? 1 : laps)) { this.lap = -1; this.laps++; this.wait = this.quiet ? 2.2 : rest; this.round++; } }
        else if (met && (this.wait -= dt) <= 0) { this.lap = 0; this.first ??= at; }
        // Heads together a moment before the first lap, a little apart while they look at each other.
        const near = this.lap >= 0 || this.wait < .3 || this.quiet ? 1 : 0, w = this.quiet ? 5 : 9; this.closing += (w * w * (near - this.close) - 2 * w * this.closing) * dt; this.close += this.closing * dt;
        const beat = this.lap >= 0 && !this.quiet ? Math.sin(Math.PI * 2 * (this.lap % 1) + .5) : 0, up = this.lap >= 0 ? Math.sin(Math.PI * Math.min(1, (this.lap % 1) / .7)) : 0, [L, idle] = Thanks.LICKER, [W, calm] = Thanks.WINNER, m = this.mate.mood, d = this.mood, c = this.close;
        const here = Math.min(1, this.time / .15), over = this.quiet ? Math.min(1, this.time / .8) : this.mate.come; // his head is down by the time he is there
        for (const part of ['neck', 'look', 'lean', 'sink']) { m[part] = over * (idle[part] + (L[part] - idle[part]) * c); d[part] = here * (calm[part] + (W[part] - calm[part]) * c); }
        if (!this.quiet) { m.look -= 7 * beat; m.neck -= 6 * beat; d.look += -5 * up; d.neck += -2.5 * up; d.lean += -3 * up; }
        // Eyes shut with the first touch, open again when it stops.
        const pose = this.dog.runner.rig.pose; if (pose && (this.lap > .2 || (this.lap < 0 && this.wait > (this.quiet ? 1.6 : rest - .22) && this.round))) pose.blink = 1;
    }
    // The tongue, if it is out: from between the lips of one to the side of the other's mouth, drawn over both.
    draw(ctx, dogX, dogY, mateX, mateY, size) {
        if (this.lap < 0 || !this.mate.rig?.pose || !this.dog.runner?.rig.pose) return;
        const p = this.lap % 1, k = size / 512, place = (asset, pose, [u, v], X, Y, side) => {
            const shell = DOG_SHELL_DATA[asset.assetId], [jx, jy] = shell.head.joint, a = pose.head.angle, x = (u - jx) * shell.scale, y = (v - jy) * shell.scale;
            return { x: X + side * (pose.head.x + x * Math.cos(a) - y * Math.sin(a) - pose.rootX) * k, y: Y + (pose.head.y + x * Math.sin(a) + y * Math.cos(a) - pose.rootY) * k };
        };
        const mine = Thanks.mouth(this.mate.asset.assetId), his = Thanks.mouth(this.dog.asset.assetId), from = place(this.mate.asset, this.mate.rig.pose, mine.lip, mateX - this.mate.at * k, mateY, -1), cheek = place(this.dog.asset, this.dog.runner.rig.pose, his.cheek, dogX, dogY, 1);
        // Out low, up along the cheek, and in again.
        const out = Math.min(1, Math.sin(Math.PI * Math.min(1, p / .84)) * 1.45); if (out < .08) return;
        const stroke = Math.max(0, Math.min(1, (p - .08) / .62)), to = { x: cheek.x, y: cheek.y + (11 - 21 * stroke) * k }, far = Math.hypot(to.x - from.x, to.y - from.y) || 1, reach = Math.min(far, 34 * k) * out;
        const ux = (to.x - from.x) / far, uy = (to.y - from.y) / far, tip = { x: from.x + ux * reach, y: from.y + uy * reach };
        // A flat, soft strip lying along the cheek: narrow between the lips, widest near its round end, which curls up last.
        const curl = 8 * k * out, side = ux < 0 ? 1 : -1, mid = { x: from.x + ux * reach * .62 - uy * side * curl, y: from.y + uy * reach * .62 + ux * side * curl * -1 };
        const wide = mine.tongue * k, upper = [], lower = [], groove = [], shine = [], steps = 22;
        for (let i = 0; i <= steps; i++) {
            const t = 1 - (1 - i / steps) ** 1.7, q = 1 - t, X = q * q * from.x + 2 * q * t * mid.x + t * t * tip.x, Y = q * q * from.y + 2 * q * t * mid.y + t * t * tip.y, dx = q * (mid.x - from.x) + t * (tip.x - mid.x), dy = q * (mid.y - from.y) + t * (tip.y - mid.y), l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l;
            const w = wide * (.42 + .58 * Math.sin(Math.min(1, t / .6) * Math.PI / 2)) * (t > .66 ? Math.sqrt(Math.max(0, 1 - ((t - .66) / .34) ** 2)) : 1);
            groove.push([X, Y]); shine.push([X + nx * side * w * .5, Y + ny * side * w * .5]); upper.push([X + nx * w, Y + ny * w]); lower.unshift([X - nx * w, Y - ny * w]);
        }
        const trace = points => { ctx.beginPath(); points.forEach(([X, Y], i) => i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y)); }, pink = ctx.createLinearGradient(from.x, from.y, tip.x, tip.y);
        pink.addColorStop(0, '#B4555F'); pink.addColorStop(.3, '#E27F86'); pink.addColorStop(1, '#F39A9E');
        ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; trace([...upper, ...lower]); ctx.closePath(); ctx.fillStyle = pink; ctx.fill(); ctx.strokeStyle = 'rgba(132,48,56,.55)'; ctx.lineWidth = 1.1 * k; ctx.stroke();
        trace(groove.slice(3, 13)); ctx.strokeStyle = 'rgba(190,82,92,.55)'; ctx.lineWidth = 1.2 * k; ctx.stroke();
        trace(shine.slice(5, 14)); ctx.strokeStyle = 'rgba(255,226,226,.55)'; ctx.lineWidth = 1.5 * k; ctx.stroke();
        ctx.restore();
    }
}

// Half of the broken tape: a short rope hanging from its pole.
class TapeEnd {
    constructor(side, speed) {
        this.side = side; this.x = []; this.y = []; this.px = []; this.py = [];
        const pole = 146, links = TapeEnd.LINKS;
        for (let i = 0; i <= links; i++) {
            const at = pole * (1 - i / links); // it hung in a shallow curve and parts in the middle
            this.x.push(side * at); this.y.push(-116 + 7 * (1 - (at / pole) ** 2));
            const throwing = i / links; // the dog carries the middle on with it
            this.px.push(this.x[i] - speed * throwing * TapeEnd.STEP * .85); this.py.push(this.y[i] + 150 * throwing * TapeEnd.STEP);
        }
        this.link = pole / links * 1.03;
    }
    step(time) {
        const n = this.x.length, dt = TapeEnd.STEP;
        for (let i = 1; i < n; i++) {
            const flutter = Math.sin(time * 13 - i * 1.1 + this.side) * 210 * Math.max(0, 1 - time / 2.6) * i / n;
            const vx = (this.x[i] - this.px[i]) * .982, vy = (this.y[i] - this.py[i]) * .982;
            this.px[i] = this.x[i]; this.py[i] = this.y[i];
            this.x[i] += vx + flutter * dt * dt; this.y[i] += vy + (760 + flutter) * dt * dt;
        }
        for (let pass = 0; pass < 6; pass++) for (let i = 1; i < n; i++) {
            const dx = this.x[i] - this.x[i - 1], dy = this.y[i] - this.y[i - 1], long = Math.hypot(dx, dy) || 1, pull = (long - this.link) / long;
            if (i === 1) { this.x[i] -= dx * pull; this.y[i] -= dy * pull; }
            else { this.x[i] -= dx * pull / 2; this.y[i] -= dy * pull / 2; this.x[i - 1] += dx * pull / 2; this.y[i - 1] += dy * pull / 2; }
        }
        for (let i = 1; i < n; i++) if (this.y[i] > -4) { this.y[i] = -4; this.px[i] = this.x[i]; }
    }
    draw(ctx, x, ground, accent) {
        const n = this.x.length, line = () => {
            ctx.beginPath(); ctx.moveTo(x + this.x[0], ground + this.y[0]);
            for (let i = 1; i < n - 1; i++) ctx.quadraticCurveTo(x + this.x[i], ground + this.y[i], x + (this.x[i] + this.x[i + 1]) / 2, ground + (this.y[i] + this.y[i + 1]) / 2);
            ctx.lineTo(x + this.x[n - 1], ground + this.y[n - 1]); ctx.stroke();
        };
        ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
        ctx.strokeStyle = '#FFF4D3'; ctx.lineWidth = 13; line();
        ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.setLineDash(TapeEnd.DASH); line(); ctx.setLineDash(TapeEnd.SOLID);
    }
}
TapeEnd.LINKS = 7; TapeEnd.STEP = 1 / 120; TapeEnd.DASH = [12, 11]; TapeEnd.SOLID = [];

class Homecoming {
    // Seconds after the line: when presses start to count, and when the card comes up by itself.
    static get PRESS() { return .8; }
    static get CARD() { return 2; }
    // With the licks: so long after the first one, and never later than this.
    static get SAVOUR() { return 1.25; }
    static get LATEST() { return 4.2; }
    // How far the other dog comes over, on the skeleton: as far as his forepaws reach out in the bow.
    static get OVER() { return 109; }

    // Every full run on a fitted trail has one, from its first moment.
    static for(game) {
        game.character.x = CONFIG.CHARACTER.X_POSITION; // the last one may have left the dog elsewhere
        return game.course.fitted && game.runContext.kind === 'full' ? new Homecoming(game) : null;
    }
    constructor(game) {
        this.game = game; this.phase = 'run'; this.time = 0; this.clock = 0; this.shown = false;
        const others = (game.dogSprites || []).filter(asset => asset.assetId !== game.character.asset.assetId);
        this.friend = others[0] || null; this.mate = null;
        // Room to run on after the line: a dog slowing evenly comes to a stand in 1.6 seconds.
        this.room = Math.round(60 * game.course.mode.speed[1] * .8);
        this.gap = 232; this.mateAt = this.room + this.gap; this.thanks = null; Thanks.over(game.character);
    }
    // Where the picture is taken, once the trail has stopped being the dog's own distance.
    get view() { return this.phase === 'run' ? undefined : this.from + this.slid; }
    // The picture is taken between two steps here too (see Game.behind): how far the trail, and
    // the dog on the screen, still are from where the last step put them.
    get short() { return Math.max(0, 1 - this.clock / CONFIG.PHYSICS.FIXED_STEP); }
    get lag() { return (this.slidLast || 0) * this.short; }
    get nudge() { return this.phase === 'run' ? 0 : -(this.wentLast || 0) * this.short; }
    get running() { return this.phase === 'home' && !this.shown || this.phase === 'rest' && !this.shown; }
    get quiet() { return Boolean(this.game.reducedMotion || this.game.lowQuality); }

    // Over the line.
    begin() {
        const g = this.game, wide = g.viewWidth || 1400;
        this.coast(this.room);
        // The trail slides to a stop so that the two dogs meet where the card will leave them in
        // view: to its left on a wide screen, below it on an upright one. On a phone the card is
        // as wide as css/style.css has it there, and they meet in the middle of the rest.
        const meet = CONFIG.CHARACTER.X_POSITION + this.room + 98; // where their noses are
        const across = g.canvas.clientWidth || 844, left = (across - Math.max(300, Math.min(410, across * .49)) - 16) / 2 / across;
        this.slide = Math.max(110, meet - wide * (g.portrait ? .56 : g.canvas.clientHeight > 550 ? .3 : left + .03));
        this.slideTime = 2 * this.slide / this.speed;
        this.phase = 'home'; this.tape = [-1, 1].map(side => new TapeEnd(side, this.quiet ? 0 : this.speed));
        if (this.quiet) for (const end of this.tape) for (let i = 0; i < 260; i++) end.step(9);
        this.paper = this.quiet ? [] : this.throwPaper(wide);
        g.audio.play('tape');
    }
    // Out of hearts: the same dog slows down and stands, instead of freezing where it was.
    rest() {
        const g = this.game; let far = 130 + (g.character.isJumping ? 90 : 0);
        for (const o of g.course.obstacles) if (o.gap && o.worldX + o.width / 2 > g.distance - 40 && o.worldX - o.width / 2 < g.distance + far) far = Math.min(430, Math.max(far, o.worldX + o.width / 2 + 90 - g.distance)); // out of the water, unless it is a whole crossing
        // Nothing solid is run through on the way to a stand.
        for (const o of g.course.obstacles) if (!o.gap && !o.over && !o.hit && !o.passed && o.worldX > g.distance) { far = Math.min(far, Math.max(24, o.worldX - o.width / 2 - 130 - g.distance)); break; }
        this.coast(far); this.phase = 'rest';
        // In the middle of a crossing the dog hops up on the next stone. Nobody is left standing in the water.
        const dog = g.character, wet = g.course.obstacles.some(o => o.crossing && g.distance > o.worldX - o.width / 2 - 150 && g.distance < o.worldX + o.width / 2), dry = p => p.worldStart - 30 < g.distance && p.worldEnd > g.distance;
        const stone = wet && !g.course.platforms.some(dry) && g.course.platforms.find(p => p.stone && p.worldStart > g.distance);
        if (stone) {
            const up = Math.max(0, dog.y - stone.y) + 90, air = Math.sqrt(2 * up / CONFIG.PHYSICS.GRAVITY) + Math.sqrt(180 / CONFIG.PHYSICS.GRAVITY);
            this.far = stone.worldStart + 86 - g.distance; dog.launch(-Math.sqrt(2 * CONFIG.PHYSICS.GRAVITY * up));
            this.speed = this.far * 1.5 / (1 - Math.exp(-1.5 * air));
        }
    }
    coast(far) {
        const g = this.game, dog = g.character;
        this.from = g.distance; this.slid = 0; this.gone = 0; this.far = far; this.time = 0; this.clock = 0;
        this.speed = Math.max(120, g.gameSpeed * 60); this.pace = Math.max(this.speed, 60 * (g.baseSpeed || 6)); this.easy = this.pace * this.pace / (2 * far);
        dog.planting = 0; dog.jumpBuffer = 0; // a press that came just before the line is not a leap after it
    }

    update(elapsed) {
        const step = CONFIG.PHYSICS.FIXED_STEP, g = this.game;
        this.clock += elapsed;
        while (this.clock + 1e-10 >= step) { this.clock = Math.max(0, this.clock - step); this.step(step); }
    }
    step(dt) {
        const g = this.game, dog = g.character, home = this.phase === 'home';
        this.time += dt;
        const left = this.far - this.gone;
        if (dog.isJumping) this.speed *= Math.exp(-(home ? .75 : 1.5) * dt);
        else if (left < 2 || (this.speed < 14 && left < 30)) { if (this.speed) { this.speed = 0; this.arrived = this.time; if (home) { dog.react('finish'); g.audio.play('greet'); } } }
        else {
            const need = this.speed * this.speed / (2 * left);
            // Slow evenly to the spot; a dog that a bump had slowed gets going again first.
            if (need >= this.easy * .97) this.speed = Math.max(0, this.speed - need * dt); else this.speed = Math.min(this.pace, this.speed + 620 * dt);
        }
        if (left <= 0) this.speed = 0;
        this.gone += this.speed * dt;
        const slid = home ? this.slide * (1 - Math.pow(1 - Math.min(1, this.time / this.slideTime), 2)) : this.gone, travel = slid - this.slid, at = this.from + this.gone, up = dog.isJumping, falling = dog.velocityY;
        this.slid = slid; this.slidLast = travel;
        const floor = g.floorAt(at, dog.y);
        if (!dog.isJumping && floor > dog.groundY + 8) { dog.isJumping = true; dog.velocityY = 0; dog.automaticLaunch = true; dog.setState('fall'); }
        dog.groundY = floor; if (!dog.isJumping) dog.y = floor;
        const was = dog.x; dog.x = CONFIG.CHARACTER.X_POSITION + this.gone - slid; this.wentLast = dog.x - was;
        dog.update(dt, this.speed / 60);
        if (!dog.isJumping) dog.y = dog.groundY;
        if (up && !dog.isJumping) g.paws?.('down', falling);
        g.followDog(dt, at, this.speed);
        if (home && this.speed === 0 && dog.reactionTime < .1) dog.react('finish'); // the tail keeps going
        g.background.update(travel, dt); g.updateEffects(dt, travel);
        if (!home) { if (!this.shown && this.time >= .32) this.open(); return; }
        if (this.mate) {
            this.mate.bowing = !this.quiet && left > 60;
            if (!this.mate.bowing) this.mate.comeOver(Homecoming.OVER, this.quiet);
            if (!this.thanks && this.mate.coming && this.mate.rig && dog.shell) this.thanks = new Thanks(dog, this.mate, this.quiet);
            this.mate.met = this.speed === 0; this.thanks?.step(dt, this.mate.met, this.time); this.mate.step(dt);
        }
        if (!this.quiet) { for (const end of this.tape) end.step(this.time); this.dropPaper(dt, travel); }
        if (!this.shown && this.time > (this.quiet ? .6 : 1.3)) g.ui?.prepareResult?.();
        // The card waits for the first licks, and they go on beside it. A press brings it at once.
        if (!this.shown && this.time >= (this.quiet ? 1.3 : this.thanks ? this.thanks.first === null ? Homecoming.LATEST : Math.min(Homecoming.LATEST, this.thanks.first + Homecoming.SAVOUR) : Math.max(Homecoming.CARD, Math.min(2.7, (this.arrived ?? 9) + .3)))) this.open();
    }
    // A press while the dog trots home. Early ones are the last of the run, not an answer to a card.
    press() { if (this.phase === 'home' && !this.shown && this.time >= Homecoming.PRESS) this.open(); }
    open() { if (this.shown) return; this.shown = true; this.game.ui?.syncState(); }

    // ---- Paper: some thrown up from the gate, most of it falling out of the open sky.
    throwPaper(wide) {
        const top = Math.min(0, this.game.background.skyTop || 0), count = this.game.portrait ? 84 : 120, colors = ['#E8A93A', '#3F8A74', '#D7653F', '#FFF3D2', '#4F83BE'];
        return Array.from({ length: count }, (_, i) => {
            const thrown = this.game.portrait ? i % 3 > 0 : i % 3 === 0, r = Math.random; // upright, the top of the sky is a long way up
            return { x: thrown ? CONFIG.CHARACTER.X_POSITION + (r() < .5 ? -154 : 154) : r() * (wide + 260), y: thrown ? 176 : top - 10 - r() * 400,
                vx: thrown ? (r() - .3) * 560 : 0, vy: thrown ? -220 - r() * (this.game.portrait ? 760 : 420) : 260 + r() * 160, thrown, rest: 598 + r() * 26,
                spin: 3 + r() * 6, turn: r() * 6, tilt: r() * 6, w: 9 + r() * 6, h: 6 + r() * 3, color: colors[i % colors.length], down: false };
        });
    }
    dropPaper(dt, travel) {
        for (const p of this.paper) {
            p.x -= travel; if (p.down) continue;
            p.vy += ((p.thrown ? 175 : 165) - p.vy) * Math.min(1, dt * 1.7); p.vx *= Math.exp(-1.5 * dt);
            p.turn += p.spin * dt; p.x += (p.vx + Math.sin(p.turn * .55 + p.tilt) * 46) * dt; p.y += p.vy * dt;
            if (p.y > p.rest) { p.y = p.rest; p.down = true; }
        }
    }

    // ---- Drawing: the other dog and the tape go behind the runner, the paper in front.
    drawBehind(ctx, at) {
        const g = this.game, gate = g.course.screenX(g.course.length, at);
        if (this.phase !== 'home' && gate > (g.viewWidth || 1600) + 120) return;
        if (this.friend && this.phase !== 'rest') {
            const x = gate + this.mateAt;
            if (x < (g.viewWidth || 1600) + 260) {
                if (!this.mate) { this.mate = new WaitingDog(this.friend); if (this.quiet) this.mate.comeOver(Homecoming.OVER, true); }
                if (this.phase === 'run') { // the run steps its own clock; follow that
                    this.mate.bowing = !this.quiet && g.course.length - g.distance < 54 * g.gameSpeed; // here comes the runner: down for a bow, and up as they meet
                    const now = g.playTime; let gap = Math.min(.05, now - (this.seen ?? now)); this.seen = now;
                    for (; gap > 1e-6; gap -= 1 / 120) this.mate.step(Math.min(gap, 1 / 120));
                }
                if (!this.thanks) this.mate.draw(ctx, x, g.floorAt(g.course.length + this.mateAt, 600), CONFIG.CHARACTER.DISPLAY_SIZE, (g.playTime + this.time) * 1000); // with the winner he stands in front, see drawFront
            }
        }
        if (this.tape) for (const end of this.tape) end.draw(ctx, gate, 600, g.course.track.accent);
    }
    drawFront(ctx) {
        if (this.thanks) {
            const g = this.game, size = CONFIG.CHARACTER.DISPLAY_SIZE, x = g.course.screenX(g.course.length, this.view) + this.mateAt;
            this.mate.draw(ctx, x, g.floorAt(g.course.length + this.mateAt, 600), size, 0); this.thanks.draw(ctx, g.character.x + this.nudge, g.character.y, x, g.floorAt(g.course.length + this.mateAt, 600), size);
        }
        // The wish came true: a few hearts rise over the dog who made it.
        if (this.phase === 'home' && this.mate && this.game.wish?.true) {
            const g = this.game, x = g.course.screenX(g.course.length, this.view) + this.mateAt - 40 - this.mate.at * CONFIG.CHARACTER.DISPLAY_SIZE / 512, ground = g.floorAt(g.course.length + this.mateAt, 600);
            for (let i = 0; i < 5; i++) {
                const t = this.quiet ? .35 + i * .1 : (this.time - .5 - i * .34) / 2.1; if (t <= 0 || t >= 1) continue;
                const size = 15 + i * 5 % 9, grown = Math.min(1, t * 6); ctx.save(); ctx.globalAlpha = Math.min(1, (1 - t) * 3);
                ctx.translate(x + (i % 3 - 1) * 44 + Math.sin(t * 5 + i * 2) * 12, ground - 196 - t * 150); ctx.scale(size * grown / 10, size * grown / 10);
                ctx.beginPath(); ctx.moveTo(0, 8.5); ctx.bezierCurveTo(-15, -2, -8.5, -13, 0, -5.5); ctx.bezierCurveTo(8.5, -13, 15, -2, 0, 8.5); ctx.closePath();
                ctx.lineJoin = 'round'; ctx.lineWidth = 3.4; ctx.strokeStyle = '#FFF8E5'; ctx.stroke(); ctx.fillStyle = '#E2513F'; ctx.fill(); ctx.restore();
            }
        }
        if (!this.paper?.length) return;
        for (const p of this.paper) {
            ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.down ? p.tilt : Math.sin(p.turn * .8 + p.tilt) * .9); ctx.scale(1, p.down ? .5 : Math.max(.18, Math.abs(Math.cos(p.turn))));
            ctx.fillStyle = p.color; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
        }
    }

    // ---- The title: the chosen dog in front, the other one asking it to play.
    static drawTitle(ctx, game, narrow) {
        const chosen = game.character.asset, friend = game.dogSprites.find(asset => asset.assetId !== chosen.assetId), ground = 600;
        // The pair takes up about twice its size; it stands in the middle of what the choices leave free.
        const left = narrow ? 0 : 1600 * (game.ui?.titleLeft || 0), free = (narrow ? 1040 : 1600) - left, size = Math.min(430, free * .48, Math.max(250, 1600 * (game.ui?.titleSky ?? 1) * 1.04)), heroX = left + free / 2 - size * .44;
        if (friend) {
            const waiting = Homecoming.title ||= new Map(); let dog = waiting.get(friend.assetId);
            if (!dog) waiting.set(friend.assetId, dog = new WaitingDog(friend));
            const now = game.menuTime / 1000, turn = now % 7.5; dog.bowing = turn > 2.2 && turn < 4.6;
            let gap = Math.min(.05, Math.max(0, now - (dog.seen ?? now))); dog.seen = now;
            for (; gap > 1e-6; gap -= 1 / 120) dog.step(Math.min(gap, 1 / 120));
            dog.draw(ctx, heroX + size * .93, ground - 14, size * .9, game.menuTime);
        }
        const long = Character.drawnLength(chosen);
        ctx.fillStyle = 'rgba(35,38,25,.2)'; ctx.beginPath(); ctx.ellipse(heroX + 8, ground + 5, size * .25 * long, size * .031, 0, 0, Math.PI * 2); ctx.fill();
        Character.drawIdle(ctx, chosen, game.menuTime, heroX, ground, size);
    }
}
if (typeof module !== 'undefined') module.exports = { Homecoming, WaitingDog };
