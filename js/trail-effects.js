// The ground answers: what paws throw up when they leave, land, splash or brush past something
// on the fitted trails. Everything here is solid and small, stays low, and is gone in about half
// a second, so it never hangs over the picture. Grains shrink away; they do not fade.
//
// There is one fixed set of grains, used in turn, so a run never makes new ones. None of it
// touches the rules: turn effects down and the same run looks calmer and plays the same.
const TrailEffects = {
    MAX: 110,
    // What each trail is made of. `tones` picks its colours from the light of the hour.
    earth: {
        texas:  { shape: 'puff', tones: light => [light.edge, light.ground[0], light.ground[1]] },
        alpine: { shape: 'puff', tones: light => [light.snow, light.bank[1], light.snowShade] },
        coast:  { shape: 'puff', tones: light => [light.edge, light.ground[0], light.ground[1]] },
        forest: { shape: 'leaf', tones: light => [light.leaf[2], '#E0913F', light.leaf[1]], soil: light => [light.ground[0], '#B88A4C', light.bank[0]] },
        ember:  { shape: 'puff', tones: light => ['#EBCBD2', light.fleck[0], light.ground[1]], spark: light => [light.glow, light.lava] }
    },
    // Middle, bright and deep tone of whatever fills a gap.
    water: {
        wash: ['#8ED2C4', '#E9FAF0', '#4E9C96'], melt: ['#7CCBEC', '#FFFFFF', '#3E9BD0'], tide: ['#7CD6D6', '#FFFFF6', '#2F9BAA'], brook: ['#86D6CF', '#F0FFF6', '#3A9DA9'],
        bowl: ['#9ADCF2', '#FFFFFF', '#5BB4DA'], fissure: ['#FFB458', '#FFF0B8', '#FF7F47']
    },
    // What falls when a dog brushes a low bough or arch.
    boughs: { texas: ['#8FA653', '#B9C76A', '#6F8544'], alpine: ['#FFFFFF', '#CFE7F6', '#A9D0EA'], coast: ['#E9D5AC', '#C9A877', '#A98556'], forest: ['#A9D45C', '#EDE67E', '#78B74E'], ember: ['#C99AAE', '#8E6E98', '#FFB458'] },
    // Shapes: 0 a puff that swells and shrinks, 1 a falling speck, 2 a turning leaf, 3 a ripple, 4 a speed line,
    // 5 a drop, drawn out along its flight.
    make() { return Array.from({ length: TrailEffects.MAX }, () => ({ life: 0, max: 1, x: 0, y: 0, vx: 0, vy: 0, size: 0, shape: 0, tone: '', turn: 0, spin: 0, pull: 0, floor: 0, front: false })); },
    // Even scatter without chance, so the same moment always looks the same.
    pick(i) { const v = Math.sin(i * 91.7 + 17.3) * 43758.5453; return v - Math.floor(v); },
    install(Game) { for (const name of Object.keys(TrailEffects.methods)) Game.prototype[name] = TrailEffects.methods[name]; },
    methods: {
        grain(shape, x, y, vx, vy, size, tone, life, pull = 0, front = false) {
            const all = this.grains ||= TrailEffects.make(), g = all[this.grainAt = ((this.grainAt ?? -1) + 1) % all.length];
            g.shape = shape; g.x = x; g.y = y; g.vx = vx; g.vy = vy; g.size = size; g.tone = tone; g.life = g.max = life; g.pull = pull; g.front = front; g.floor = y + 6;
            g.turn = vx; g.spin = vx > 0 ? 9 : -9;
            return g;
        },
        hourLight() { return Daylight.at(this.course.track.id, this.distance / this.course.length, this.course.day); },
        calmGround() { return this.reducedMotion || this.lowQuality || !this.course?.fitted; },
        // Paws leave the trail ('off') or meet it ('down'). A longer fall throws up more.
        puff(way, speed) {
            const dog = this.character;
            if (way === 'down' && this.course?.fitted) dog.dust.length = 0; // this takes the place of the dog's own plain dust
            if (this.calmGround()) return;
            const off = way === 'off', y = dog.groundY, long = Character.drawnLength ? Character.drawnLength(dog.asset) : 1;
            const wet = this.waterNear(), power = off ? .62 : Math.max(.3, Math.min(1.45, (speed - 200) / 760));
            this.kickUp(dog.x + (off ? -44 : 40) * long, y, power * (wet ? .55 : 1), off ? -1 : 0, 20 * long);
            if (wet) { this.ripple(wet.x, wet.y, TrailEffects.water[wet.type] || TrailEffects.water.tide, .7 + power * .4); this.spray(wet.x, wet.y, wet.type, Math.round(5 + power * 5), .6); }
        },
        // Water within a stride of the paws.
        waterNear() {
            for (const o of this.course.obstacles) {
                if (!o.gap || o.wet) continue;
                const from = o.worldX - o.width / 2 - this.distance, to = o.worldX + o.width / 2 - this.distance;
                if (from > 80) { if (from > 1500) break; continue; }
                if (to < -80) continue;
                const x = this.character.x + (from > 0 ? from + 16 : to < 0 ? to - 16 : 0);
                return { x, y: o.baseY + 16, type: o.type };
            }
            return null;
        },
        // Earth thrown from one spot: `lean` -1 throws it back, 0 to both sides, 1 ahead.
        kickUp(x, y, power, lean = 0, wide = 26) {
            const earth = TrailEffects.earth[this.course.track.id], light = this.hourLight();
            if (!earth) return;
            const tones = earth.tones(light), soil = earth.soil ? earth.soil(light) : tones, leafy = earth.shape === 'leaf', seed = this.grainAt || 0, pick = n => TrailEffects.pick(seed + n);
            const puffs = leafy ? Math.round(3 + 3 * power) : Math.round(5 + 4 * power), specks = Math.round((leafy ? 9 : 5) * power + 2);
            // A few rounds that overlap into one small cloud: deep ones first, the lightest on top.
            for (let i = 0; i < puffs; i++) {
                const side = lean || (i % 2 ? 1 : -1), far = (i + .5) / puffs, r = (7 + 8 * power) * (1.12 - far * .62);
                this.grain(0, x + side * wide * far, y - r * .3, side * (16 + 120 * far) * (.6 + power * .5), -(22 + 34 * pick(i)) * (.5 + power * .5), r, soil[i < puffs * .3 ? 2 : i < puffs * .65 ? 1 : 0], .3 + .16 * (1 - far) + .05 * pick(i + 40), 70);
            }
            for (let i = 0; i < specks; i++) {
                const side = lean || (i % 2 ? 1 : -1), go = side * (60 + 190 * pick(i + 7)) * (.55 + power * .5), up = -(90 + 120 * pick(i + 21)) * (.6 + power * .35);
                this.grain(leafy ? 2 : 1, x + (pick(i + 3) - .5) * wide * 1.6, y - 3, go, up, leafy ? 4.6 + 2.6 * pick(i + 5) : 1.8 + 1.8 * pick(i + 5), tones[(i + 1) % 3], .34 + .16 * pick(i + 9), leafy ? 520 : 900, i % 3 === 0);
            }
            if (earth.spark) { const hot = earth.spark(light); for (let i = 0; i < Math.round(2 + 3 * power); i++) { const side = lean || (i % 2 ? 1 : -1); this.grain(1, x + side * wide * pick(i + 60), y - 4, side * (40 + 130 * pick(i + 61)), -(120 + 90 * pick(i + 62)), 2.4 + pick(i + 63), hot[i % 2], .4 + .12 * pick(i + 64), 560, true); } }
        },
        ripple(x, y, tones, size = 1) {
            for (let i = 0; i < 2; i++) this.grain(3, x, y + i * 2, 0, 0, (30 + i * 20) * size, tones[1 - i], .34 + i * .12);
        },
        // Drops up and out, falling back into the water they came from: no two alike.
        spray(x, y, kind, count, power = 1) {
            const tones = TrailEffects.water[kind] || TrailEffects.water.tide, seed = this.grainAt || 0, pick = n => TrailEffects.pick(seed * 3 + n);
            for (let i = 0; i < count; i++) {
                const far = pick(i * 4) * 2 - 1, up = .45 + .55 * pick(i * 4 + 1), big = pick(i * 4 + 2);
                this.grain(5, x + far * 20 * power, y - 4, (far * 190 + 60) * power, -(470 - 190 * Math.abs(far)) * up * power, (2 + 4.4 * big * big) * (.55 + power * .45), tones[i % 5 === 4 ? 2 : i % 2], .36 + .2 * up, 1500, i % 2 === 0);
            }
        },
        // The gap the front paws are in, and where in it they are.
        wade() {
            const at = this.distance + 44;
            for (const o of this.course.obstacles) { if (o.gap && at > o.worldX - o.width / 2 - 34 && at < o.worldX + o.width / 2 + 10) return { type: o.type, y: o.baseY, x: this.character.x + Math.max(o.worldX - o.width / 2 + 30, Math.min(o.worldX + o.width / 2 - 24, at)) - this.distance }; if (o.worldX - this.distance > 3000) break; }
            return null;
        },
        // A paw in the water, a brushed bough ('leaves'), the edge of a step ('edge') or the water bowl ('bowl').
        splashes(x, y, kind) {
            if (this.calmGround()) return;
            if (kind === 'edge') { this.kickUp(x, this.character.y, .6); return; }
            if (kind === 'leaves') {
                const tones = TrailEffects.boughs[this.course.track.id], top = this.character.y - this.character.size * .62, crumbs = this.course.track.id !== 'forest' && this.course.track.id !== 'texas';
                for (let i = 0; i < 15; i++) { const pick = TrailEffects.pick(i + (this.grainAt || 0)); this.grain(crumbs ? 1 : 2, x - 40 + i * 9, top - 16 + 26 * pick, 90 + 190 * TrailEffects.pick(i + 50), -110 + 150 * pick, crumbs ? 3 + 3 * pick : 5.5 + 3 * pick, tones[i % 3], .46 + .2 * pick, 420, i % 2 === 0).floor = this.character.groundY; }
                return;
            }
            const tones = TrailEffects.water[kind] || TrailEffects.water.tide, sip = kind === 'bowl';
            if (sip) { this.ripple(x, y - 10, tones, .7); this.spray(x, y - 8, kind, 9, .6); return; }
            const at = this.wade(); if (at) x = at.x;
            // A low white crown where the paws went in, and drops thrown over it.
            for (let i = 0; i < 6; i++) { const side = i % 2 ? 1 : -1, far = (i >> 1) / 3; this.grain(0, x + side * (6 + 26 * far), y + 8, side * (50 + 90 * far), -(120 - 80 * far), 14 - 6 * far, tones[i < 2 ? 0 : 1], .3 + .05 * i, 420, i > 1); }
            this.ripple(x, y + 16, tones, 1.4); this.spray(x, y + 8, kind, 26, 1.3); this.wadeIn = .12;
        },
        // Off the lip of a ramp, a mushroom or a warm vent. A kick in time throws a full burst.
        launchBurst(surface, kicked) {
            if (this.calmGround()) return;
            const x = this.character.x + 8, y = this.character.y, light = this.hourLight(), power = kicked ? 1.25 : .7;
            const own = surface.kind === 'mushroom' || surface.kind === 'canopy' ? ['#FFF3D6', '#FFD98A', '#F2A07B'] : surface.kind === 'vent' ? [light.glow, '#FFF0B8', light.lava] : null;
            if (!own) this.kickUp(x, y, power, 0, 34);
            // A fan of short strokes, ahead and up, the way the dog is going.
            const n = kicked ? 14 : own ? 7 : 0, tones = own || TrailEffects.earth[this.course.track.id].tones(light);
            for (let i = 0; i < n; i++) { const a = -(.12 + 1.1 * (i + .5) / n), go = (260 + 240 * TrailEffects.pick(i)) * (kicked ? 1 : .6); this.grain(1, x + 14, y - 5, Math.cos(a) * go + 60, Math.sin(a) * go * .72, 2.6 + 2.6 * TrailEffects.pick(i + 30), tones[i % tones.length], .36 + .14 * TrailEffects.pick(i + 12), 900, i % 2 === 0); }
        },
        updateGround(dt, travel) {
            this.grains ||= TrailEffects.make();
            if (dt && this.powers?.star > 0 && travel > 0 && !this.calmGround() && !this.character.isJumping) {
                // Super Paws: the trail streaks past underfoot and grass flies up behind.
                this.streakIn = (this.streakIn ?? 0) - dt;
                if (this.streakIn <= 0) {
                    this.streakIn = .05; const n = this.streaks = (this.streaks || 0) + 1, pick = TrailEffects.pick(n), light = this.hourLight(), earth = TrailEffects.earth[this.course.track.id];
                    this.grain(4, this.character.x + (n % 2 ? 60 + pick * 160 : -96), this.character.groundY + (n % 2 ? 15 + (n % 8) * 7 : -8 - (n % 6) * 5), n % 2 ? -200 : 120, 0, 90 + 60 * pick, light.edge, .26);
                    const tones = earth.tones(light); this.grain(earth.shape === 'leaf' ? 2 : 1, this.character.x - 40, this.character.groundY - 3, -120 - 120 * pick, -(110 + 90 * pick), 2.6 + 2 * pick, tones[n % 3], .34, 800);
                }
            }
            // Paws that are in the water keep splashing till they are out of it.
            if (this.wadeIn > 0 && travel > 0 && (this.wadeIn -= dt) <= 0) {
                const at = this.character.isJumping ? null : this.wade();
                if (at) { this.wadeIn = .12; this.spray(at.x, at.y + 8, at.type, 5, .7); this.ripple(at.x, at.y + 16, TrailEffects.water[at.type] || TrailEffects.water.tide, .8); }
            }
            for (const g of this.grains) {
                if (g.life <= 0) continue;
                g.life -= dt; g.vy += g.pull * dt; g.x += g.vx * dt - travel; g.y += g.vy * dt;
                if (!g.shape) g.vx *= Math.max(0, 1 - 4.5 * dt);
                else if (g.shape !== 3 && g.shape !== 4 && g.y > g.floor && g.vy > 0) { g.y = g.floor; g.vx *= .4; g.vy = 0; g.pull = 0; }
                g.turn += g.spin * dt;
            }
        },
        // Drawn in two goes, behind the dog and in front of it. Grains of one colour share a fill.
        drawGround(ctx, front) {
            if (!this.grains || !this.course?.fitted) return;
            let tone = null;
            for (const g of this.grains) {
                if (g.life <= 0 || g.front !== front) continue;
                const left = Math.max(0, g.life / g.max);
                if (g.shape === 3) { // a ripple widens and thins out
                    if (tone) { ctx.fill(); tone = null; }
                    ctx.strokeStyle = g.tone; ctx.lineWidth = .6 + 3.4 * left; ctx.beginPath(); ctx.ellipse(g.x, g.y, g.size * (1.35 - left), g.size * (1.35 - left) * .2, 0, 0, Math.PI * 2); ctx.stroke(); continue;
                }
                if (g.tone !== tone) { if (tone) ctx.fill(); ctx.fillStyle = tone = g.tone; ctx.beginPath(); }
                if (g.shape === 4) { const long = g.size * Math.min(1, left * 1.6); ctx.moveTo(g.x + long / 2, g.y); ctx.lineTo(g.x + long * .3, g.y - 2.2); ctx.lineTo(g.x - long / 2, g.y); ctx.lineTo(g.x + long * .3, g.y + 2.2); ctx.closePath(); continue; }
                // A puff opens quickly and closes slowly; specks and leaves only shrink at the end.
                const r = g.size * (g.shape ? Math.min(1, left * 2.2) : left > .72 ? .62 + (1 - left) * 1.36 : left / .72);
                if (g.shape === 2) { ctx.moveTo(g.x + Math.cos(g.turn) * r, g.y + Math.sin(g.turn) * r); ctx.ellipse(g.x, g.y, r, r * .42, g.turn, 0, Math.PI * 2); }
                else if (g.shape === 5) { const go = Math.hypot(g.vx, g.vy), long = r * (1 + Math.min(1.1, go / 420)), a = Math.atan2(g.vy, g.vx); ctx.moveTo(g.x + Math.cos(a) * long, g.y + Math.sin(a) * long); ctx.ellipse(g.x, g.y, long, r * .8, a, 0, Math.PI * 2); }
                else { ctx.moveTo(g.x + r, g.y); ctx.ellipse(g.x, g.y, r, g.shape ? r : r * .82, 0, 0, Math.PI * 2); }
            }
            if (tone) ctx.fill();
        }
    }
};
