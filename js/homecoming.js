// What happens around a run on the fitted trails: the other dog waiting past the gate, the
// tape, the trot home and the confetti, and the dog slowing to a stand when a run stops early.
//
// The time, the record and the photo belong to the line and are settled before any of this
// begins (Game.finish). Nothing here is read back by the rules; it only moves the picture.

// The dog who isn't running: stands about, tail going, and now and then bows to play.
class WaitingDog {
    // A play bow, with the measures of dogs photographed in one: the back slopes down to withers at about two thirds of
    // the rump's height, elbows and forearms lie flat on the ground, the paws well ahead of the chest, and the neck comes
    // up and forward out of the shoulders with the head low and level, looking at the other dog. The hind legs stay up.
    // Neet is as slim as the Chihuahuas in the photos: between his ear and the shoulders there is as much neck as when he
    // stands, and his head is above his back. Heights and lengths as in js/dog-rig.js, angles in degrees; `stretch` is the
    // neck's length against standing. The bones can't say what flesh does: `mould` is breast, belly, nape and rump, pushes from
    // the root of the neck (where, how far, how wide), and `elbow` the point of the elbow and the hollow behind it, once
    // it is down; `throat` and `tuck` close neck and head beneath the jaw when the chin is up. Buddy's arms are thick
    // with hair, so his bones lie a little higher.
    static bow(id) {
        return { hip: 197, lean: -10, pastern: 80, reach: 118, look: 0, ...(id === 'buddy'
            ? { withers: 122, flex: -.7, blade: 30, pastern: 70, neck: 68, stretch: 1.1, mould: [[36, 43, 30, 11, 35], [-60, 40, -6, 26, 60], [20, -24, 0, 5, 24]], elbow: [], throat: [18, 22, 20, 10, 32], tuck: [23, 28, 4, 12], shed: 1 }
            : { withers: 110, flex: -1.2, blade: 25, neck: 37, stretch: 1.6, mould: [[36, 24, 33, 9, 34], [34, 54, 7, 0, 18], [14, -26, 0, 6, 22], [-46, 54, 0, -5, 20], [-199, -112, 9, 7, 24], [-184, -54, -6, 0, 26]], elbow: [[-11, 76, 9, -9, 15], [19, 94, -5, 3, 11]], throat: [16, 14, 30, -10, 28], tuck: [32, 23, 5, 10], shed: .5 }) };
    }
    constructor(asset) {
        this.asset = asset; this.bowing = false; this.low = this.sinking = this.out = this.reaching = 0; this.wag = true;
        this.coming = 0; this.come = this.closing = this.led = 0; this.met = this.shut = false; this.mouth = 0; this.mood = null; // coming over to the winner, see Thanks
        if (typeof DogRig === 'undefined' || typeof DogStage === 'undefined' || !DogStage.shellFor(asset)) return; // drawn from sprites instead
        this.shell = DOG_SHELL_DATA[asset.assetId];
        const rig = this.rig = new DogRig(this.shell.material, DogBody.of(asset.assetId)), aims = rig.aims.bind(rig), deg = Math.PI / 180, B = this.bow = WaitingDog.bow(asset.assetId);
        rig.glad = Thanks.TAIL; const own = rig.skeleton, ankle = { ...own.standAnkle }, move = rig.moveLeg.bind(rig); rig.skeleton = { ...own, standAnkle: ankle };
        this.shape = low => { ankle.fore = own.standAnkle.fore + (B.pastern - own.standAnkle.fore) * low; rig.skeleton.standBlade = own.standBlade + (B.blade - own.standBlade) * low; rig.skeleton.neck = own.neck * (1 + (B.stretch - 1) * low); };
        // The forepaws step out for it in one low arc, the near one a little behind the other, and back again after.
        rig.moveLeg = (dt, leg, goal, ground) => {
            if (rig.mode !== 'idle') return move(dt, leg, goal, ground);
            if (leg.girdle === 'hind') return this.come > .001 ? this.followOn(dt, leg, own, ground) : move(dt, leg, goal, ground);
            // The paw keeps carrying the dog, but for its one step to the winner, so its leg is worked out like one that stands.
            const out = Math.max(0, Math.min(1, leg.side === 'far' ? this.out : this.out * (.7 + .3 * this.out))), step = this.stride(leg.side === 'far' ? .5 : .62, .3), x = own.stand[leg.id] + (this.coming ? B.reach * out - this.at + (this.coming - B.reach) * step : B.reach * out), rest = { ankle: ankle.fore * deg, blade: rig.skeleton.standBlade * deg };
            leg.planted = true; leg.plant = { x: rig.x + x, y: ground(rig.x + x) }; leg.x.set(x); leg.h.set(7 * Math.sin(Math.PI * Math.min(1, out / .72)) + 13 * Math.sin(Math.PI * step)); leg.swing = 0;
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
        // Coming over, he gets up forward: the body comes on over the forepaws where they reached out to. With one hind
        // paw brought after he waits until the winner stands, so that they never run into each other; then the others
        // step in after it, and he stands close enough to lick from below.
        if (this.coming) { const u = this.gentle ? 2.6 : 7.5; this.closing += (u * u * ((this.met ? 1 : .27) - this.come) - 2 * u * this.closing) * dt; this.come += this.closing * dt; }
        else { this.reaching += (v * v * (to - this.out) - 2 * v * this.reaching) * dt; this.out += this.reaching * dt; }
        this.shape(this.low);
        if (this.wag && this.rig.reactionTime < .1) this.rig.react('finish');
        this.rig.step(dt, { x: this.at, y: 0 });
        // Head up on a neck reaching forward, in the bow and at the winner's chin, is further than the two ever turn on a
        // run (about 55 degrees), and the seam between them (`sew` in js/dog-shell.js) is made for that. So past it the
        // head comes free of the neck's skin and lies over it by the `collar` behind the jaw, where a dog's cheek meets
        // its neck. A push at the throat brings it up beneath the jaw, and the
        // neck painted on the head goes from its end up to the collar (`bare`).
        const pose = this.rig.pose; pose.mouth = this.mouth; if (this.shut) pose.blink = 1; const { x, y } = pose.neckBase, low = this.low, turn = (pose.neckAngle - pose.head.angle) * 180 / Math.PI + 30 * this.led;
        const ease = (from, to) => { const t = Math.max(0, Math.min(1, (turn - from) / (to - from))); return t * t * (3 - 2 * t); }, under = ease(48, 66); pose.open = ease(57, 88); pose.bare = turn > 57 ? 4 * (1 - ease(57, 76)) - .3 * ease(84, 104) - this.bow.shed * this.led : undefined;
        // Breast, throat and ribs as the photos of bowing dogs have them, moulded on as he goes down; forearms and elbows lie flat.
        pose.floor = { y: pose.rootY - 1, flat: .6 * Math.min(1, low * 1.2) };
        const push = (list, much) => list.map(([ax, ay, dx, dy, r]) => ({ x: x + ax, y: y + ay, dx: dx * much, dy: dy * much, r }));
        pose.mould = [...push(this.bow.mould, low), ...push(this.bow.elbow, Math.max(0, 2 * low - 1))].filter(p => Math.abs(p.dx) + Math.abs(p.dy) > .05);
        if (under > .01) { // on the neck itself, however it is held: along it past the head's joint, and toward the throat
            const [along, down, on, out, r] = this.bow.throat, c = Math.sin(pose.neckAngle), n = -Math.cos(pose.neckAngle);
            pose.mould.push({ x: pose.head.x + along * c - down * n, y: pose.head.y + along * n + down * c, dx: (on * c - out * n) * under, dy: (on * n + out * c) * under, r, part: 'body' });
            const [tx, ty, up, wide] = this.bow.tuck, tuck = ease(76, 96), a = pose.head.angle; // chin well up: what is left of the throat on the head is drawn in over it
            if (tuck) pose.mould.push({ x: pose.head.x + tx * Math.cos(a) - ty * Math.sin(a), y: pose.head.y + tx * Math.sin(a) + ty * Math.cos(a), dx: up * Math.sin(a) * tuck, dy: -up * Math.cos(a) * tuck, r: wide, part: 'head' });
        }
    }
    // Get up and go to the winner. Gently, he stands part of the way over from the start and only leans in.
    comeOver(far, gentle) { if (this.coming) return; this.coming = far; this.gentle = gentle; if (gentle) { this.come = .27; this.out = 1; } }
    // How far he has come over, on the skeleton, and one step of each paw to follow the body: `from` when on his way, and for how long.
    get at() { return this.come * this.coming; }
    stride(from, over) { const t = Math.max(0, Math.min(1, (this.come - from) / over)); return t * t * (3 - 2 * t); }
    followOn(dt, leg, own, ground) {
        const gone = this.stride(leg.side === 'far' ? .05 : .5, .31), rig = this.rig, x = own.stand[leg.id] + this.coming * gone - this.at;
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
    drawBow(ctx, y, size) { return DogShell.draw(ctx, this.shell, this.rig.pose, 0, y, size); }
}

// Licks for the winner, staged after photos of dogs who lick another dog's cheek. The one who waited comes in low, under
// the winner's nose and up beside his face, so that the two never meet nose to nose; he is the one in front. He tilts his
// muzzle up and opens his mouth; on the cheek the tongue comes out over the lower lip, flat and broad, and his whole head
// goes up with it to just below the eye. There the tongue slips in, the head drops back and he starts again. That sweep of
// the head is what one sees of it from afar. The winner shuts his eyes, lifts his nose high and gives his cheek, so that
// his mouth stays clear of it all. In between the other tucks his head under the winner's chin and shuts his. It goes on
// for as long as they stand there, less and less often.
class Thanks {
    // How each holds head and shoulders, while licking and in between, against standing: degrees for neck and look,
    // skeleton units for the rest.
    static licker(id) { const buddy = id === 'buddy'; return [{ neck: 0, look: -32, lean: buddy ? 2 : 34, sink: buddy ? -27 : -12 }, { neck: 40, look: -28, lean: buddy ? -8 : 6, sink: -33 }]; }
    static get WINNER() { return [{ neck: -4, look: -42, lean: 0, sink: 0 }, { neck: -14, look: -12, lean: 0, sink: 0 }]; }
    // How far his muzzle points up while he licks, how much of it comes with the stroke, and under the chin, in degrees.
    static tilt(id) { return id === 'buddy' ? [36, 10, 22] : [45, 9, 24]; }
    // Laps in a row, and the rest after them in seconds. The last pair goes on.
    static get ROUNDS() { return [[3, .75], [3, 1.1], [3, 1.7], [2, 2.6]]; }
    static get LAP() { return .6; }
    // On each head as painted. For the one who licks: where the tongue lies in the mouth and where it leaves it over the
    // lower lip (both on the jaw), half its width there and where it spreads, how far it comes out, and the upper lip and nose that it stays
    // behind. For the other: the way his mouth takes beside the winner's cheek, the way of the tongue's tip up along it,
    // well behind the lips and never as far as the eye, and where his mouth is with his head under the winner's chin.
    static mouth(id) {
        return id === 'buddy' ? { bed: [998, 291], lip: [1033, 279], tongue: [4.6, 6.9], reach: 15.5, over: [[1036, 276], [1042, 284], [1052, 276], [1066, 246], [1050, 228], [900, 150], [870, 280]], way: [[884, 294], [904, 246]], face: [[872, 262], [905, 201]], under: [919, 352] }
            : { bed: [942, 285], lip: [973, 273], tongue: [3.7, 5.8], reach: 14, over: [[976, 272], [981, 277], [990, 264], [997, 242], [985, 228], [850, 150], [840, 270]], way: [[831, 313], [847, 278]], face: [[810, 276], [837, 229]], under: [868, 350] };
    }

    static sway(aims, mood) { const deg = Math.PI / 180; aims.neck += mood.neck * deg; aims.look += mood.look * deg; aims.lean += mood.lean; aims.withers += mood.sink; }
    // A point of a painted way, from its start at 0 to its end at 1.
    static along(way, s) { s = Math.max(0, Math.min(1, s)) * (way.length - 1); const i = Math.min(way.length - 2, Math.floor(s)), f = s - i; return [0, 1].map(n => way[i][n] + (way[i + 1][n] - way[i][n]) * f); }

    constructor(dog, mate, quiet) {
        this.dog = dog; this.mate = mate; this.quiet = quiet; this.time = 0; this.close = this.closing = 0; this.round = 0; this.lap = -1; this.first = null; this.wait = quiet ? .5 : .12; this.laps = 0;
        mate.mood = { neck: 0, look: 0, lean: 0, sink: 0 }; const rig = dog.runner.rig, aims = Object.getPrototypeOf(rig).aims; this.mood = { neck: 0, look: 0, lean: 0, sink: 0 };
        rig.aims = stride => { const a = aims.call(rig, stride); if (rig.mode === 'idle') Thanks.sway(a, this.mood); return a; };
        rig.glad = Thanks.TAIL; if (mate.rig) mate.rig.guide = head => this.guide(head, mate.rig);
    }
    // The next run starts with a dog that has nobody at his cheek.
    static over(dog) { if (dog?.runner) { delete dog.runner.rig.aims; delete dog.runner.rig.glad; } }
    // Both tails are up and swing wide, but never so wide that they fold out of sight.
    static get TAIL() { return { amp: .6, lift: .9 }; }

    get speed() { return this.quiet ? .45 : 1; }
    // One lap: how far the tongue is out, how far the mouth is open, how far up the stroke has come, how far up the
    // head is and how far off, all 0 to 1. The head goes down again clear of the winner's face, before the next one.
    static lick(p) {
        const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, up = ease((p - .02) / .42);
        return { out: ease((p - .1) / .16) * (1 - ease((p - .66) / .14)), open: ease(p / .1) * (1 - ease((p - .82) / .14)), up, rise: up * (1 - ease((p - .74) / .26)), off: 1 - ease(p / .14) + ease((p - .74) / .18) };
    }
    // `still`: the winner stands, `apart`: how far the two stand from each other on the skeleton. The first lap comes when
    // the other is right up to him.
    step(dt, still, at, apart) {
        this.apart = apart; if (still) this.time += dt; const met = still && this.mate.come > .93, [laps, rest] = Thanks.ROUNDS[Math.min(this.round, Thanks.ROUNDS.length - 1)], licking = this.lap >= 0;
        if (licking) { this.lap += dt / Thanks.LAP * this.speed; if (this.lap >= (this.quiet ? 1 : laps)) { this.lap = -1; this.laps++; this.wait = this.quiet ? 2.2 : rest; this.round++; } }
        else if (met && (this.wait -= dt) <= 0) { this.lap = 0; this.first ??= at; }
        // Beside his cheek a moment before the first lap, under his chin while they rest.
        const near = this.lap >= 0 || this.wait < .3 || this.quiet ? 1 : 0, w = this.quiet ? 5 : 9; this.closing += (w * w * (near - this.close) - 2 * w * this.closing) * dt; this.close += this.closing * dt;
        const now = Thanks.lick(this.lap >= 0 ? this.lap % 1 : 0), nod = this.quiet ? .4 : 1, [L, idle] = Thanks.licker(this.mate.asset.assetId), [W, calm] = Thanks.WINNER, m = this.mate.mood, d = this.mood, c = this.close;
        const here = Math.min(1, this.time / .15), over = this.quiet ? Math.min(1, this.time / .8) : Math.min(1, this.mate.come / .27); // his head stays down all the way
        for (const part of ['neck', 'look', 'lean', 'sink']) { m[part] = over * (idle[part] + (L[part] - idle[part]) * c); d[part] = here * (calm[part] + (W[part] - calm[part]) * c); }
        if (!this.quiet) { const duck = over * (1 - (this.hold || 0)); m.neck += 14 * duck; m.sink -= 20 * duck; m.lean -= 54 * duck; } // on the way he ducks below the winner's nose
        // The shoulders go along a little with the head; the winner's face is lifted by the stroke.
        const lift = (now.rise - .4) * c * nod; m.neck -= 8 * lift; m.lean += 3 * lift; m.sink += 6 * lift; d.look -= 6 * now.rise * nod; d.neck -= 3 * now.rise * nod; d.lean -= 3 * now.rise * nod;
        this.mate.shut = !this.quiet && this.hold === 1 && c < .35 && this.round > 0; this.now = this.lap >= 0 ? now : null; this.rise = now.rise; this.off = now.off; this.mate.mouth = this.now ? now.open : 0; this.mate.led = this.hold = Math.max(0, Math.min(1, (this.mate.come - .6) / .36)); // as he comes the last bit
        // Eyes shut with the first touch, open again when it stops.
        const pose = this.dog.runner.rig.pose; if (pose && (this.lap > .2 || (this.lap < 0 && this.wait > (this.quiet ? 1.6 : rest - .22) && this.round))) pose.blink = 1;
    }
    // Heads together, his mouth finds the winner's cheek wherever that is and goes up along it, and his muzzle tilts up
    // on the way; in between it finds the place under the chin. `head`: where his body would hold it; ears and neck
    // follow from where it goes.
    guide(head, rig) {
        const his = this.dog.runner?.rig.pose; if (!his || !this.hold) return;
        const hold = this.hold * this.hold * (3 - 2 * this.hold), up = this.quiet ? .3 + .4 * this.rise : this.rise, c = this.close, to = Thanks.mouth(this.dog.asset.assetId), [tilt, more, rest] = Thanks.tilt(this.mate.asset.assetId);
        head.angle += (-(rest + (tilt + (up - .5) * more - rest) * c) * Math.PI / 180 - head.angle) * hold;
        const cheek = Thanks.along(to.way, up), at = Thanks.place(this.dog.asset, his, [0, 1].map(n => to.under[n] + (cheek[n] - to.under[n]) * c), 0, 0, 1, 1), was = Thanks.place(this.mate.asset, { head, rootX: rig.x, rootY: rig.y }, Thanks.mouth(this.mate.asset.assetId).lip, 0, 0, 1, 1);
        const dx = this.apart - this.mate.at - at.x - 2 * this.off * c - was.x, dy = at.y - was.y, k = hold * Math.min(1, 40 / (Math.hypot(dx, dy) || 1));
        head.x += dx * k; head.y += dy * k;
    }
    // A point painted on a dog's head, as it is held now, in the picture. `jaw`: it goes down with the lower jaw.
    static place(asset, pose, [u, v], X, Y, side, k, jaw = 0) {
        const shell = DOG_SHELL_DATA[asset.assetId], [jx, jy] = shell.head.joint;
        if (jaw) { const [hx, hy] = shell.mouth.lip[0], t = shell.mouth.open * jaw * Math.PI / 180, a = u - hx, b = v - hy; u = hx + a * Math.cos(t) - b * Math.sin(t); v = hy + a * Math.sin(t) + b * Math.cos(t); }
        const a = pose.head.angle, x = (u - jx) * shell.scale, y = (v - jy) * shell.scale;
        return { x: X + side * (pose.head.x + x * Math.cos(a) - y * Math.sin(a) - pose.rootX) * k, y: Y + (pose.head.y + x * Math.sin(a) + y * Math.cos(a) - pose.rootY) * k };
    }
    // His muzzle lies on the winner's fur: a soft shade there, before he is drawn over it.
    shade(ctx, mateX, mateY, size) {
        const mate = this.mate, much = this.hold * Math.max(0, this.close); if (!much || !mate.rig?.pose) return;
        const k = size / 512, nose = Thanks.place(mate.asset, mate.rig.pose, Thanks.mouth(mate.asset.assetId).over[3], mateX - mate.at * k, mateY, -1, k), x = nose.x + 2 * k, y = nose.y + 8 * k, r = 17 * k, g = ctx.createRadialGradient(x, y, r * .4, x, y, r);
        g.addColorStop(0, `rgba(96,48,22,${(.38 * much).toFixed(3)})`); g.addColorStop(.5, `rgba(96,48,22,${(.17 * much).toFixed(3)})`); g.addColorStop(1, 'rgba(96,48,22,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    // The tongue, if it is out: from its bed in the mouth over the lower lip to the other's face, and up along it.
    draw(ctx, dogX, dogY, mateX, mateY, size) {
        const now = this.now, mate = this.mate; if (!now || now.out < .04 || !mate.rig?.pose || !this.dog.runner?.rig.pose) return;
        const k = size / 512, mine = Thanks.mouth(mate.asset.assetId), way = Thanks.mouth(this.dog.asset.assetId).face, own = (p, jaw) => Thanks.place(mate.asset, mate.rig.pose, p, mateX - mate.at * k, mateY, -1, k, jaw), his = s => Thanks.place(this.dog.asset, this.dog.runner.rig.pose, Thanks.along(way, s), dogX, dogY, 1, k);
        const bed = own(mine.bed, now.open), lip = own(mine.lip, now.open), s = .12 + .66 * now.up, aim = his(s), away = Math.hypot(aim.x - lip.x, aim.y - lip.y) || 1, far = Math.min(away, mine.reach * k), tip = { x: lip.x + (aim.x - lip.x) * far / away, y: lip.y + (aim.y - lip.y) * far / away }; // no longer than a dog's
        // It leaves the mouth straight, bends where it meets the face and runs up along it.
        const before = his(s - .2), unit = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; }, [ox, oy] = unit(lip.x - bed.x, lip.y - bed.y), [vx, vy] = unit(aim.x - before.x, aim.y - before.y), [ux, uy] = unit(vx + .7 * ox, vy + .7 * oy), line = [], inside = Math.hypot(lip.x - bed.x, lip.y - bed.y);
        const a = [lip.x, lip.y], b = [lip.x + ox * far * .32, lip.y + oy * far * .32], c = [tip.x - ux * far * .4, tip.y - uy * far * .4], d = [tip.x, tip.y];
        for (let i = 0; i < 8; i++) line.push([bed.x + (lip.x - bed.x) * i / 8, bed.y + (lip.y - bed.y) * i / 8]);
        for (let i = 0; i <= 24; i++) { const t = i / 24, m = 1 - t; line.push([0, 1].map(n => m * m * m * a[n] + 3 * m * m * t * b[n] + 3 * m * t * t * c[n] + t * t * t * d[n])); }
        const run = [0]; for (let i = 1; i < line.length; i++) run.push(run[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
        const [root, broad] = mine.tongue.map(w => w * k), long = inside * .7 + (run.at(-1) - inside * .7) * now.out, mid = [], N = 34, ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
        const spot = at => { let i = 1; while (i < run.length - 1 && run[i] < at) i++; const f = Math.max(0, Math.min(1, (at - run[i - 1]) / (run[i] - run[i - 1] || 1))); return [0, 1].map(n => line[i - 1][n] + (line[i][n] - line[i - 1][n]) * f); };
        // Thin where it leaves the mouth, spread flat toward a wide round end. Round after round along it, each as wide as it is there: so it bends without a fold.
        for (let i = 0; i <= N; i++) { const at = long * i / N, out = ease((at - inside) / (run.at(-1) - inside || 1) / .8), end = Math.max(0, (at / long - .86) / .14); mid.push([...spot(at), (root + (broad - root) * out * now.out) * (1 - .16 * end * end)]); }
        const shape = more => { ctx.beginPath(); for (const [x, y, w] of mid) { ctx.moveTo(x + w + more, y); ctx.arc(x, y, w + more, 0, Math.PI * 2); } }, trace = points => { ctx.beginPath(); points.forEach(([X, Y], i) => i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y)); };
        ctx.save(); ctx.lineCap = ctx.lineJoin = 'round';
        // Behind the upper lip and the nose of the one it belongs to.
        ctx.beginPath(); ctx.rect(bed.x - 200 * k, bed.y - 200 * k, 400 * k, 400 * k); mine.over.map(p => own(p)).forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.clip('evenodd');
        const shade = stops => { const g = ctx.createLinearGradient(bed.x, bed.y, lip.x + (lip.x - bed.x) * .9, lip.y + (lip.y - bed.y) * .9); stops.forEach(([at, colour]) => g.addColorStop(at, colour)); return g; };
        ctx.save(); ctx.translate(1.2 * k, 1.6 * k); shape(0); ctx.fillStyle = shade([[.4, 'rgba(70,30,20,0)'], [.8, 'rgba(70,30,20,.26)']]); ctx.fill(); ctx.restore();
        shape(.45 * k); ctx.fillStyle = shade([[.2, 'rgba(140,52,66,0)'], [.6, 'rgba(160,68,82,.8)']]); ctx.fill();
        shape(-.35 * k); ctx.fillStyle = shade([[0, 'rgba(122,46,56,0)'], [.3, '#A9505D'], [.62, '#DB7884'], [1, '#EB929D']]); ctx.fill();
        // The groove down its middle, and light along the outside of the bend.
        const part = (side, from, to) => mid.slice(from, to).map(([x, y, w], i) => { const p = mid[Math.max(0, i + from - 1)], q = mid[Math.min(N, i + from + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [x - (q[1] - p[1]) / l * w * side, y + (q[0] - p[0]) / l * w * side]; });
        trace(part(-.5, 8, N - 1)); ctx.strokeStyle = shade([[.45, 'rgba(255,214,218,0)'], [.85, 'rgba(255,214,218,.6)']]); ctx.lineWidth = 2.6 * k; ctx.stroke();
        trace(part(0, 6, N - 4)); ctx.strokeStyle = shade([[.4, 'rgba(176,72,88,0)'], [.8, 'rgba(176,72,88,.55)']]); ctx.lineWidth = 1 * k; ctx.stroke();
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
    // How far the other dog comes over, on the skeleton: past where his forepaws reach out in the bow, by a step.
    static get OVER() { return 166; }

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
        this.gap = 216; this.mateAt = this.room + this.gap; this.thanks = null; Thanks.over(game.character);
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
            this.mate.met = this.speed === 0; this.thanks?.step(dt, this.mate.met, this.time, (this.mateAt - this.gone) * 512 / CONFIG.CHARACTER.DISPLAY_SIZE); this.mate.step(dt);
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
            this.thanks.shade(ctx, x, g.floorAt(g.course.length + this.mateAt, 600), size); this.mate.draw(ctx, x, g.floorAt(g.course.length + this.mateAt, 600), size, 0); this.thanks.draw(ctx, g.character.x + this.nudge, g.character.y, x, g.floorAt(g.course.length + this.mateAt, 600), size);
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
            dog.draw(ctx, heroX + size * .93, ground - 2, size * .9, game.menuTime);
        }
        const long = Character.drawnLength(chosen);
        ctx.fillStyle = 'rgba(35,38,25,.2)'; ctx.beginPath(); ctx.ellipse(heroX + 8, ground + 5, size * .25 * long, size * .031, 0, 0, Math.PI * 2); ctx.fill();
        Character.drawIdle(ctx, chosen, game.menuTime, heroX, ground, size);
    }
}
if (typeof module !== 'undefined') module.exports = { Homecoming, WaitingDog };
