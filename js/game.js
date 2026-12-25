// The share of a trail's treats that earns the second star. On the fitted trails a dog left
// to run by itself passes through as many as 63 in 100, so the star asks for leaping.
const TREAT_STAR = Object.freeze({ fitted: .7, earlier: .6 });
// Said beside the dog after this many things in a row without a touch.
const STREAKS = Object.freeze({ 5: 'Five in a row!', 10: 'Ten in a row!', 20: 'Twenty in a row!', 30: 'Thirty in a row!' });
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.ctx.imageSmoothingEnabled = true;
        this.state = 'LOADING';
        this.selectedCharacterIndex = this.normalizeCharacterIndex(Storage.getSelectedCharacter());
        this.selectedTrackIndex = 0;
        const savedDifficulty = Storage.read('barkour_difficulty', 'EASY');
        this.selectedSpeedIndex = Math.max(0, ['EASY', 'MEDIUM', 'HARD'].indexOf(savedDifficulty));
        this.speedOptions = ['EASY', 'MEDIUM', 'HARD'];
        this.audio = new GameAudio();
        this.background = new Background(this.canvas);
        this.lastTime = null;
        this.accumulator = 0;
        this.menuTime = 0;
        this.uiTime = 0;
        this.effects = [];
        this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        // Historical preference remains stored, but every new run uses the full leap.
        this.assisted = true;
        this.lowQuality = Storage.read('barkour_low_quality', false) === true;
        this.frameSamples = []; this.renderSamples = [];
        window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', e => { this.reducedMotion = e.matches; });
        this.init();
    }
    async init() {
        try {
            await this.loadAssets();
            this.character = new Character(this.dogSprites[this.selectedCharacterIndex], CONFIG.CHARACTER.X_POSITION);
            this.ui = new GameUI(this);
            this.inputHandler = new InputHandler(this);
            this.ui.show('loadingScreen', false);
            this.returnToMenu();
            this.startGameLoop();
        } catch (error) {
            console.error('Unable to start Barkour:', error);
            document.getElementById('loadingScreen').innerHTML = '<p>The trails could not load. Please refresh to try again.</p>';
        }
    }
    async loadAssets() {
        const loaded = await Promise.all(CHARACTER_ASSETS.map(async pack => {
            const animations = {};
            await Promise.all(Object.entries(pack.animations).map(async ([name, clip]) => {
                animations[name] = { ...clip, image: await this.loadImage(clip.sheet) };
            }));
            return { ...pack, animations };
        }));
        const fallback = loaded.find(pack => pack.assetId === 'buddy') || loaded[0];
        this.dogSprites = loaded.map(pack => PetManifest.normalize(pack, fallback)).filter(Boolean);
        if (!this.dogSprites.length) throw new Error('No valid pet presentation assets');
        this.selectedCharacterIndex = this.normalizeCharacterIndex(this.selectedCharacterIndex);
        if (typeof DogStage !== 'undefined') await DogStage.load();
    }
    normalizeCharacterIndex(index, count = this.dogSprites?.length || CHARACTER_ASSETS.length) {
        return Math.max(0, Math.min(Math.max(0, count - 1), Math.floor(Number(index) || 0)));
    }
    loadImage(src) {
        return new Promise((resolve, reject) => {
            const image = new Image(); image.onload = () => resolve(image);
            image.onerror = () => reject(new Error(`Could not load ${src}`)); image.src = src;
        });
    }
    startGameLoop() {
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) this.pause();
            this.lastTime = null; this.accumulator = 0;
        });
        const loop = timestamp => {
            const elapsed = this.evenly(this.lastTime === null ? 0 : timestamp - this.lastTime);
            this.lastTime = timestamp;
            if (!document.hidden) this.update(elapsed);
            const renderStart = performance.now();
            this.render();
            if (this.state === 'PLAYING') {
                this.frameSamples.push(elapsed); this.renderSamples.push(performance.now() - renderStart);
                if (this.frameSamples.length > 1800) { this.frameSamples.shift(); this.renderSamples.shift(); }
            }
            this.animationId = requestAnimationFrame(loop);
        };
        this.animationId = requestAnimationFrame(loop);
    }
    // Frame times wander by a fraction of a millisecond, and some browsers round them to a whole
    // one, so a steady 60 or 120 frames a second used to run three steps, then one, then two. A
    // frame this close to a whole number of steps counts as exactly that. What it is short or
    // over is remembered, and made up once it comes to a step.
    evenly(elapsed) {
        const step = CONFIG.PHYSICS.FIXED_STEP * 1000, whole = Math.round(elapsed / step) * step;
        if (whole <= 0 || whole > step * 4.5 || Math.abs(elapsed - whole) > .9) return elapsed;
        this.owed = (this.owed || 0) + elapsed - whole;
        const due = Math.abs(this.owed) >= step ? Math.sign(this.owed) * step : 0; this.owed -= due;
        return whole + due;
    }
    // The picture is taken between the last two steps, as far along as the clock is: this many
    // units short of where the rules have got to. It keeps the trail moving evenly at any frame rate.
    behind() {
        if (this.homecoming?.view !== undefined) return this.homecoming.lag;
        if (this.state === 'PLAYING' || this.state === 'COUNTDOWN') this.lag = (this.stepped || 0) * Math.max(0, 1 - this.accumulator / CONFIG.PHYSICS.FIXED_STEP);
        return this.lag || 0;
    }
    selectTrack(index) { this.selectedTrackIndex = index; this.background.track = TRACKS[index]; this.ui?.updateSelection(); }
    selectCharacter(index) {
        const selected = this.normalizeCharacterIndex(index);
        this.selectedCharacterIndex = selected; Storage.saveSelectedCharacter(selected);
        this.character.setAsset(this.dogSprites[selected]); this.ui?.updateSelection();
    }
    startGame({ retry = false, practiceId = null, legacyRules = false, historicalDynamic = false, carryOn = null, day = null } = {}) {
        this.assisted = true;
        this.audio.stop?.(); this.audio.unlock();
        this.currentSpeedProfile = CONFIG.getDifficulty(this.speedOptions[this.selectedSpeedIndex]);
        // Each dog leaps with its own build. Runs replayed under older rules keep the equal body.
        const ownBodies = !legacyRules && !historicalDynamic && typeof DogBody !== 'undefined', body = ownBodies ? DogBody.of(this.dogSprites[this.selectedCharacterIndex].assetId) : null;
        // The day that is up on this trail, unless a particular one is asked for.
        const days = legacyRules || historicalDynamic || typeof TrailDays === 'undefined' ? null : Storage.getDays(TRACKS[this.selectedTrackIndex].id, this.speedOptions[this.selectedSpeedIndex]);
        this.course = new Course(TRACKS[this.selectedTrackIndex], this.currentSpeedProfile,
            { dynamic: !legacyRules, recovery: !legacyRules && !historicalDynamic, body, day: day || days?.up || 1, ...(typeof TRAIL_SCORES !== 'undefined' ? { recoveryRevision: TRAIL_LAYOUT_REVISION } : {}) });
        const practice = practiceId ? this.course.practiceSections.find(item => item.id === practiceId) : null;
        // Legacy dispatch is for historical deterministic regression playback, never a UI mode.
        this.forgivingExplorer = !legacyRules && this.selectedSpeedIndex === 0;
        const resultVersion = legacyRules ? this.course.version : 4;
        const rulesId = legacyRules ? null : this.forgivingExplorer ? 'explorer-recovery-v1' : 'heart-challenge-v1';
        this.runContext = Object.freeze({ resultVersion, rulesId, kind: practice ? 'practice' : 'full', trackId: this.course.track.id,
            courseVersion: this.course.version, courseLayoutId: this.course.layoutId, difficulty: this.speedOptions[this.selectedSpeedIndex],
            control: 'fixed', capabilityProfile: ownBodies ? DOG_BODY_PROFILE_ID : typeof EQUAL_PET_GAMEPLAY_BODY_ID === 'string' ? EQUAL_PET_GAMEPLAY_BODY_ID : 'equal-pet-v1', practiceId: practice?.id || null,
            startX: practice?.entryX || carryOn?.distance || 0, endX: practice?.exitX || this.course.length });
        this.practice = practice || null;
        this.background.track = this.course.track; this.background.day = this.course.day || 1;
        this.background.reset();
        this.character.groundY = CONFIG.GROUND.Y_POSITION;
        this.character.setAsset(this.dogSprites[this.selectedCharacterIndex]);
        this.character.setBody(body);
        this.distance = this.runContext.startX; this.background.distance = this.distance; this.playTime = 0; this.wallTime = 0; this.score = 0; this.treats = 0;
        this.mainTreats = 0; this.souvenirs = 0; this.smashes = 0; this.jumps = 0;
        this.sectionScores = []; this.sectionIndex = this.course.sectionAt(this.distance).index; this.sectionStartScore = 0;
        this.previousRecord = this.runContext.kind === 'full' ? (resultVersion === 4 ? Storage.getV4Records() : Storage.getRecords(resultVersion))[Storage.recordKey(this.course.track.id, this.speedOptions[this.selectedSpeedIndex], this.runContext.control, this.course.day)] : null;
        if (practice) for (const item of [...this.course.obstacles, ...this.course.pickups, ...this.course.surfaces]) if (item.worldX < practice.entryX - this.course.unit) { item.passed = true; item.used = true; item.collected = true; }
        this.expiryWarned = false; this.firstCleared = Boolean(practice); this.cueSectionIndex = -1; this.lastTakeoff = null; this.lastFailure = null;
        this.inputHandler?.clear(); this.frameSamples = []; this.renderSamples = [];
        this.damage = 0; this.maxHearts = this.course.mode?.hearts || this.currentSpeedProfile.HEARTS; this.hearts = this.maxHearts;
        this.baseSpeed = (this.course.fitted ? this.course.paceAt(this.distance) : null) ?? this.currentSpeedProfile.INITIAL_SPEED; this.gameSpeed = this.baseSpeed;
        this.powers = { shield: 0, magnet: 0, star: 0 };
        this.invulnerable = 0; this.combo = 0; this.comboTime = 0; this.multiplier = 1;
        this.flow = { phrase: 0, total: 0, idle: 0, lastEvent: '' };
        this.toast = ''; this.toastTime = 0; this.toastPriority = 0; this.teachingTime = 0; this.effects = []; this.fractures = []; this.grains = null; this.shake = 0; this.milestone = 0; this.cameraGroundFraction = null;
        this.countdown = retry ? .6 : 2.4; this.state = 'COUNTDOWN'; this.result = null; this.finishPhoto = null; this.persistence = { recordSaved: null, photoSaved: null };
        this.knocked = []; this.kickAt = null; this.pressedAt = -Infinity; this.streak = 0; this.bestStreak = 0; this.checkpoint = null; this.carried = 0; this.stunned = 0; this.resumeIn = 0; this.lastBumpFree = false; this.starFor = 1;
        this.wetPaws = 0; this.closeCalls = 0; this.bumped = new Set(); this.bumpsAtBowl = null; this.firstBumpAt = null; this.wish = null; this.flag = null; this.stepsTaken = 0; this.days = null;
        if (this.course.fitted && days && this.runContext.kind === 'full') { this.days = days; this.wish = Wish.next(this, days); this.flag = this.plantFlag(days); }
        if (carryOn) this.restore(carryOn);
        else if (this.wish) { // a new wish is worth the time to read it, also on a second try
            const asked = `${this.course.layoutId} ${this.wish.text('ask', this)}`; if (asked !== this.asked) this.countdown = 2.4; this.asked = asked;
        }
        // Everything stands as it does where the dog starts, and has made its noises already.
        if (this.course.fitted) { this.course.moveFitted(this.distance); this.course.drainEvents?.(); }
        this.homecoming = typeof Homecoming !== 'undefined' ? Homecoming.for(this) : null;
        this.accumulator = 0; this.lastTime = null; this.running = false; this.stepped = this.lag = 0; this.cheer = null; this.struck = null; this.sunk = null; this.dip = 0; this.rosetteAt = -9; this.waitAtStart(0);
        this.ui?.show('recordsPanel', false); this.ui?.syncState();
    }
    // The water bowl keeps a run: a drink gives a heart back, and running out of hearts
    // later means carrying on from here instead of from the gate.
    reachBowl(bowl) {
        bowl.reached = true; this.bumpsAtBowl ??= this.damage;
        const thirsty = !this.forgivingExplorer && this.hearts < this.maxHearts; if (thirsty) this.hearts++;
        if (!this.forgivingExplorer) this.notify(thirsty ? 'A heart back. Saved here.' : 'Saved here.', { priority: 80, duration: 1.5 });
        this.audio.play('drink'); this.splashes?.(this.character.x + 40, this.character.groundY, 'bowl');
        this.checkpoint = Object.freeze({ distance: bowl.worldX, wallTime: this.wallTime, carried: this.carried,
            ...Object.fromEntries(['playTime','score','treats','mainTreats','souvenirs','smashes','jumps','damage','sectionScores','sectionIndex','sectionStartScore','bestStreak'].map(key => [key, Array.isArray(this[key]) ? [...this[key]] : this[key]])),
            collected: this.course.pickups.map((item, index) => item.collected ? index : -1).filter(index => index >= 0),
            kicks: this.course.surfaces.map((item, index) => item.kicked ? index : -1).filter(index => index >= 0) });
    }
    restore(from) {
        const { distance, collected, kicks = [], ...kept } = from;
        Object.assign(this, kept); this.sectionScores = [...from.sectionScores]; this.carried = from.carried + 1; this.checkpoint = from;
        for (const item of this.course.obstacles) if (item.worldX < distance + 40) item.passed = true;
        for (const item of this.course.surfaces) if (item.worldX < distance) item.used = true;
        for (const index of kicks) this.course.surfaces[index].kicked = true;
        for (const item of this.course.bowls || []) if (item.worldX <= distance + 1) item.reached = true;
        this.course.pickups.forEach((item, index) => { if (collected.includes(index)) item.collected = true; else if (item.worldX < distance - 60) item.missed = true; });
        this.firstCleared = true;
    }
    // A small flag stands where the best run so far on this day came to its first bump, or, until
    // the dog has once come home, where the furthest one ended. It stands on dry, level ground.
    plantFlag(days) {
        const best = days.best[this.course.day - 1], { length, obstacles } = this.course; if (best < length * .08 || best > length * .95) return null;
        let x = best + 40;
        for (let moved = true; moved;) {
            const o = obstacles.find(o => Math.abs(o.meetX - x) < o.width / 2 + 89), p = o ? null : this.course.platforms.find(p => x > p.worldStart - 60 && x < p.worldEnd + 59);
            moved = Boolean(o || p); if (o) x = o.meetX + o.width / 2 + 90; else if (p) x = p.worldEnd + 60;
        }
        return x < length * .97 ? { x, home: days.home[this.course.day - 1] > 0, at: null } : null;
    }
    // Past the flag: further than ever, or, once this day has been brought home, further without a bump.
    passFlag() {
        const flag = this.flag; if (!flag || flag.at !== null || this.distance < flag.x) return; flag.at = this.playTime; flag.passed = true;
        if (!flag.home || !this.damage) { flag.beaten = true; this.audio.play('streak', 5); this.say(flag.home ? 'Best start yet!' : 'Further than ever!', 1.3); }
    }
    // The end of a run on this day, home or not: what it adds to the days, and which day is up next.
    closeDay(home) {
        const days = this.days, i = this.course.day - 1; if (!days || this.runContext.kind !== 'full') return;
        const fresh = home && !days.home[i], clean = this.firstBumpAt ?? this.course.length, reach = home || days.home[i] ? clean : this.distance;
        const next = { up: days.up, home: [...days.home], wishes: [...days.wishes], best: [...days.best] };
        next.best[i] = Math.round(fresh ? clean : Math.max(days.best[i], reach));
        if (home) { next.home[i]++; if (this.wish?.look(this, true) || this.wish?.true) next.wishes[i]++; next.up = this.dayAfter(next.home, days.open); }
        const { id } = this.course.track, { difficulty } = this.runContext; Storage.saveDays(id, difficulty, next);
        this.daysNow = Storage.getDays(id, difficulty); this.daysNow.opened = this.daysNow.open > days.open ? this.daysNow.open : 0; this.daysNow.all = fresh && next.home.every(Boolean);
    }
    // After a homecoming: the next day in turn that has not been brought home yet, or simply the next.
    dayAfter(home, open) {
        const turn = [1, 2, 3, 4].map(n => (this.course.day - 1 + n) % TrailDays.COUNT + 1); // the one just run comes last
        return turn.find(day => !home[day - 1] && day <= Math.max(open, this.course.day + 1)) || turn[0];
    }
    // What was bumped stays bumped: carrying on is a second try at the rest, not a clean run.
    carryOn() { if (this.state === 'GAME_OVER' && this.checkpoint) this.startGame({ retry: true, day: this.course.day, carryOn: { ...this.checkpoint, damage: this.damage, carried: this.carried, wetPaws: this.wetPaws, bumped: this.bumped, closeCalls: this.closeCalls, firstBumpAt: this.firstBumpAt, bumpsAtBowl: this.bumpsAtBowl, wish: this.wish } }); }
    returnToMenu() {
        this.audio.stop?.(); this.inputHandler?.clear();
        this.state = 'START'; this.lastTime = null; this.accumulator = 0; this.effects = []; this.fractures = [];
        this.character.groundY = CONFIG.GROUND.Y_POSITION; this.character.reset(); this.background.track = TRACKS[this.selectedTrackIndex];
        this.ui?.syncState();
    }
    pause() {
        if (!['PLAYING', 'COUNTDOWN'].includes(this.state)) return;
        this.inputHandler?.clear(); this.audio.pause?.();
        this.resumeState = this.state; this.state = 'PAUSED'; this.accumulator = 0;
        this.ui?.syncState();
    }
    resume() {
        if (this.state !== 'PAUSED') return;
        this.state = this.resumeState || 'PLAYING'; this.lastTime = null; this.accumulator = 0;
        // A moment to find your thumbs again before the trail moves.
        this.resumeIn = this.course?.fitted && this.state === 'PLAYING' ? .9 : 0;
        this.audio.unlock(); this.ui?.syncState();
    }
    jump() {
        if (this.state !== 'PLAYING' || this.resumeIn > 0 || this.stunned > 0) return;
        if (this.course.fitted) {
            this.pressedAt = this.playTime;
            // Pressing on the way up a ramp, or just before a mushroom, is a kick off the top.
            // Coming down onto a mushroom counts too, so a chain of them can be kicked in time.
            // Trailblazer goes by the first press, so drumming on the button won't do; the other modes by the last.
            if ((!this.character.isJumping || this.character.velocityY > 0) && this.launcherAhead()) { if (this.kickAt === null) this.audio.play('ready'); if (this.kickAt === null || this.course.mode.step < 3 || this.playTime - this.kickAt > .45) this.kickAt = this.playTime; return; }
        }
        if (!this.character.isJumping && !(this.character.planting > 0)) {
            this.audio.play('jump'); this.jumps++;
            this.lastTakeoff = { distance: this.distance, beatId: this.course?.beatAt?.(this.distance)?.beatId || null, playTime: this.playTime };
        }
        this.character.jump();
    }
    // A ramp lip or mushroom so close that a press now belongs to it.
    launcherAhead() {
        // Before a lake or a giant it belongs to it from further off: a leap there would carry the dog
        // right over the ramp and into what the ramp is for.
        return this.course.surfaces.find(s => { if (s.used) return false; const reach = this.gameSpeed * 60 * (s.over ? 1.3 : .56); const ahead = s.worldX + (s.climb ? s.width / 2 : -(s.triggerRadius || s.width / 2)) - this.distance; return ahead > (s.climb && this.course.fitted ? -40 : -s.width) && ahead < reach && (!s.deck || this.character.y < s.deck + 60); }) || null;
    }
    // Older trails run a little slower upright on a phone. Today's show more of what is coming
    // instead, so that a second is a second on every screen.
    get pace() { return this.portrait && !this.course?.fitted ? CONFIG.CAMERA.PORTRAIT_PACE : 1; }
    // Height of the trail at a distance along it, for a dog whose own paws are at height y.
    floorAt(distance, y) {
        const support = this.course.supportAt?.(distance, y);
        return support ? support.y - (this.course.fitted && this.course.rampAt(distance, true)?.height || 0) : (this.course.groundAt?.(distance) ?? CONFIG.GROUND.Y_POSITION) - (this.course.rampAt?.(distance)?.height || 0);
    }
    followDog(dt, distance, speed) { this.character.follow?.(dt, distance, speed, d => this.floorAt(d, this.character.y)); }
    // Where along the trail the picture is taken. It differs from `distance` only before the
    // start, while the dog waits a little behind the line and then runs up to it.
    get viewDistance() {
        const home = this.homecoming?.view;
        if (home !== undefined) return home;
        const waiting = this.state === 'COUNTDOWN' || (this.state === 'PAUSED' && this.resumeState === 'COUNTDOWN');
        return this.distance + (waiting ? this.runUp || 0 : 0);
    }
    // The end of the countdown is the dog's start: it pushes off and reaches the line at full
    // speed exactly as play begins. The clock, the trail and the leaps know nothing of it.
    waitAtStart(dt) {
        const speed = this.gameSpeed * 60, pace = this.pace;
        const start = this.character.shell ? this.character.runner.startProfile(speed) : null;
        const run = start ? start.duration - this.countdown * pace : 0;
        const was = this.runUp || 0;
        this.runUp = start && this.countdown > 0 ? start.x(Math.max(0, run)) - start.distance : 0;
        this.stepped = dt ? this.runUp - was : 0;
        const at = this.distance + this.runUp;
        this.background.distance = at;
        if (!start) return;
        this.character.groundY = this.character.y = this.character.previousY = this.floorAt(at, CONFIG.GROUND.Y_POSITION);
        const starts = run >= 0 && !this.running;
        if (starts || !dt) this.followDog(CONFIG.PHYSICS.FIXED_STEP, at, 0); // it is standing there before anything moves
        if (starts) { this.running = true; this.character.runner.start(speed); }
        // A retry upright on a phone leaves no time to wait: the first bit of the crouch is made up at once.
        if (dt) this.followDog(starts ? Math.max(dt * pace, run) : dt * pace, at, 0);
    }
    // Release ends an input gesture; it never changes an ordinary or automatic arc.
    releaseJump() {}
    update(elapsed) {
        const dt = Math.max(0, Math.min(elapsed / 1000, CONFIG.PHYSICS.MAX_FRAME_TIME));
        if (this.state === 'START') { if (!this.reducedMotion) this.menuTime += dt * 1000; this.background.update(0, dt); }
        if (this.state === 'COUNTDOWN') {
            const step = CONFIG.PHYSICS.FIXED_STEP; this.accumulator += dt;
            while (this.accumulator + 1e-10 >= step && this.state === 'COUNTDOWN') {
                this.accumulator = Math.max(0, this.accumulator - step);
                this.countdown = this.countdown - step < 1e-9 ? 0 : this.countdown - step;
                this.character.update(step, 0); this.waitAtStart(step);
                if (this.countdown === 0) { this.state = 'PLAYING'; this.character.setState('run'); this.ui?.syncState(); }
            }
        } else if (this.state === 'PLAYING' && this.resumeIn > 0) {
            this.resumeIn = Math.max(0, this.resumeIn - dt);
        } else if (this.state === 'PLAYING') {
            this.wallTime += dt;
            this.accumulator += dt * this.pace;
            const step = CONFIG.PHYSICS.FIXED_STEP;
            while (this.accumulator + 1e-10 >= step && this.state === 'PLAYING') {
                this.accumulator = Math.max(0, this.accumulator - step);
                this.updatePlaying(step);
            }
        } else if (this.homecoming && ['COMPLETE', 'GAME_OVER'].includes(this.state)) {
            if (this.state === 'GAME_OVER' && this.homecoming.phase === 'run') this.homecoming.rest();
            this.homecoming.update(dt);
        } else if (this.state === 'COMPLETE') this.updateEffects(dt);
        this.uiTime += dt;
        if (this.uiTime >= .08) { this.ui?.updateHUD(); this.uiTime = 0; }
    }
    updatePlaying(dt) {
        this.playTime += dt;
        this.character.reducedMotion = this.reducedMotion || this.lowQuality;
        this.character.terrainColor = (this.course.fitted && this.hourLight?.() || this.course.track).ground[0] + (this.course.fitted ? '' : '99');
        this.background.reducedMotion = this.reducedMotion;
        this.background.lowQuality = this.lowQuality;
        this.course.update(dt, this.distance, this.playTime);
        for (const event of this.course.drainEvents?.() || []) {
            if (event.kind === 'rise') this.audio.play('rise', event.order);
            if (event.kind !== 'anticipation') continue;
            const voice = { piston: 'piston', surf: 'surf', 'tidal-drift': 'surf',
                'avalanche-bank': 'avalanche', 'snowball-growth': 'avalanche',
                'falling-log': 'spring', 'pressure-crystal': 'eruption' }[event.mechanism];
            if (voice) this.audio.play(voice);
        }
        const section = this.course.sectionAt(this.distance);
        if (section.index !== this.sectionIndex) {
            this.sectionScores.push(Math.floor(this.score - this.sectionStartScore));
            this.sectionStartScore = this.score; this.sectionIndex = section.index;
        }
        // Cue bookkeeping is independent of score sections, including the opening beat.
        const beat = this.course.beatById?.[section.beatId];
        if (section.index !== this.cueSectionIndex && (!beat || this.distance >= beat.x - CONFIG.CAMERA.PREVIEW_DISTANCE)) {
            this.cueSectionIndex = section.index;
            const cues = { 'first-hop': 'Press once to leap over the fence.', 'first-leap': 'A taller fence. The same press makes the same leap.', 'canyon-fork': 'Canyon fork: stay grounded, or leap for the high rosette.', 'tumble-one': 'Rolling tumbleweeds: clear each marked approach.', 'big-sky': 'Easy paws. A wide-open stretch to breathe.', 'bridge-run': 'Pipeline flyover: take the ramp, run the pipe, then leap the gap.', stampede: 'Super Paws ahead: stay grounded to collect, then smash!', 'golden-arch': 'GOOD DOG arch ahead. Your finish photo is automatic.' };
            const legacy = ['Press once for a full leap.', 'Low rosette: spend a shield, or leap safely over.', 'Magnet: gather both trails!', 'Easy paws. A moment to breathe.', this.course.journey.tip, 'Super Paws ahead: stay grounded to collect, then smash!', 'The finish is ahead. Your photo is automatic.'];
            if (!this.course.recovery || section.index === 0)
                this.notify(beat?.cue || cues[beat?.id] || beat?.label || legacy[section.index], !this.firstCleared);
            if (beat?.recovery?.exit === 'finish' || (!beat && section.index === 6)) this.audio.play('finale');
        }
        this.audio.update?.(dt, this.course.track.id, this.sectionIndex, !this.character.isJumping, this.gameSpeed * 60, this.flow.phrase);
        this.toastTime = Math.max(0, this.toastTime - dt);
        this.teachingTime = Math.max(0, this.teachingTime - dt);
        this.invulnerable = Math.max(0, this.invulnerable - dt); this.stunned = Math.max(0, this.stunned - dt);
        this.shake = Math.max(0, this.shake - dt * 20);
        this.comboTime = Math.max(0, this.comboTime - dt);
        if (!this.comboTime) { this.combo = 0; this.multiplier = 1; }
        if (this.course.version === 3 && this.flow.phrase > 0) {
            this.flow.idle += dt;
            if (this.flow.idle + 1e-10 >= 4) {
                this.flow.phrase = Math.max(0, this.flow.phrase - 1);
                this.flow.idle = 0; this.flow.lastEvent = 'Flow eases';
            }
        }
        if (this.powers.star > 0 && this.powers.star <= 1.5 && !this.expiryWarned) {
            this.expiryWarned = true; this.notify(this.course.recovery ? 'Super Paws fading' : 'Super Paws ending · get ready to leap again.', { priority: 90, duration: 1.8 }); this.audio.play('expire');
        }
        for (const type of ['magnet','star']) this.powers[type] = Math.max(0, this.powers[type] - dt);
        this.baseSpeed = this.course.fitted ? this.course.paceAt(this.distance) : Math.min(this.currentSpeedProfile.MAX_SPEED, this.baseSpeed + this.currentSpeedProfile.SPEED_INCREMENT * dt * 60);
        // Ease into/out of Super Paws instead of abruptly changing obstacle arrival times.
        const targetSpeed = this.baseSpeed * (this.powers.star > 0 ? 1.2 : 1);
        this.gameSpeed += (targetSpeed - this.gameSpeed) * Math.min(1, dt * 5);
        const travel = Math.min(this.gameSpeed * 60 * dt, this.runContext.endX - this.distance);
        this.distance += travel; this.stepped = travel; if (this.runContext.kind === 'full') this.score += travel * .035;
        const face = this.course.fitted ? this.course.faceAt(this.distance - travel + 26, this.distance + 26, this.character.y) : null;
        if (face) this.scramble(face);
        let support = this.course.supportAt?.(this.distance, this.character.y);
        // Rolling terrain and climbable ramps raise the floor; ledges sit above both.
        let ramp = this.course.rampAt?.(this.distance, Boolean(support)); // one on a ledge counts only for a dog up there
        // A dog on its way up flies on past the edge of a ledge, and comes down onto it.
        if (this.course.fitted && support && this.character.isJumping && this.character.velocityY < 0 && this.character.y > support.y - (ramp?.height || 0)) { support = null; ramp = this.course.rampAt(this.distance, false); }
        const floorY = (this.course.groundAt?.(this.distance) ?? CONFIG.GROUND.Y_POSITION) - (ramp?.height || 0);
        const supportY = support ? support.y - (ramp?.height || 0) : floorY;
        // Grounded paws follow a slope; only a real drop (ledge end, cut bank) becomes a fall.
        const follows = (!support || ramp) && supportY - this.character.groundY <= CONFIG.PHYSICS.TERRAIN_FOLLOW;
        if (!this.character.isJumping && supportY > this.character.groundY + 1 && !follows) {
            this.character.groundY = supportY;
            if (this.character.planting > 0) this.character.leap(); // already pushing off as the edge went by
            else {
                this.character.isJumping = true; this.character.velocityY = 0;
                this.character.automaticLaunch = true; this.character.setState('fall');
            }
        } else this.character.groundY = supportY;
        if (this.character.motion) this.character.motion.slope = support && !ramp ? 0
            : Math.atan(ramp ? ramp.slope + (this.course.slopeAt?.(this.distance) || 0) : (this.course.slopeAt?.(this.distance) || 0));
        this.character.powered = this.powers.star > 0;
        const wasUp = this.character.isJumping, falling = this.character.velocityY;
        this.character.update(dt, this.gameSpeed);
        if (this.course.fitted) this.nearEdges(dt);
        if (this.course.fitted && wasUp !== this.character.isJumping) this.paws(this.character.isJumping ? 'off' : 'down', Math.abs(this.character.isJumping ? this.character.velocityY : falling));
        if (!this.character.isJumping) this.character.y = this.character.groundY;
        // A press held over from the air, landing just short of a launcher, becomes its kick.
        if (this.course.fitted && this.character.planting > 0 && this.launcherAhead()) { this.character.planting = 0; this.kickAt = this.playTime; }
        this.followDog(dt, this.distance, this.gameSpeed * 60);
        this.course.updateRoutes?.(this.distance, this.character);
        for (const surface of this.course.surfaces) {
            const triggerRadius = surface.triggerRadius || surface.width / 2;
            // A climbable ramp launches from its lip, after the paws have run up its face.
            const lipX = surface.worldX + surface.width / 2;
            const triggered = surface.climb ? this.distance >= lipX - 1 && this.distance < lipX + 40 : Math.abs(surface.worldX - this.distance) < triggerRadius;
            const there = !surface.deck || Math.abs(this.character.y - surface.deck) < 60;
            if (!surface.used && triggered && there && !this.character.isJumping) {
                this.course.triggerSurface?.(surface, this.playTime); surface.used = true; surface.triggeredAt = this.playTime; this.character.react?.('launch');
                const kicked = this.course.fitted && this.kickAt !== null && this.playTime - this.kickAt < this.course.mode.kick;
                surface.kicked = kicked; this.kickAt = null; this.character.planting = 0;
                this.character.launch(kicked ? surface.kick : surface.velocity);
                if (this.course.fitted) { this.launchedAt = this.playTime; if (kicked) { this.score += 60; this.praise('kick'); } }
                this.audio.play(kicked ? 'kick' : this.course.dynamic ? 'spring' : 'jump');
                if (surface.kind === 'photo') this.notify('Photo spring! Break the finish tape beneath GOOD DOG.');
                else if (surface.kind === 'pipeline') this.notify('Pipeline flyover! Run the first pipe, then leap the gap.');
                else if (!this.course.recovery) this.notify(surface.kind === 'canopy' ? 'Into the canopy! Leap near the branch edge.' : this.firstCleared ? 'Up we go!' : 'Lift off! Grounded paws trigger the spring.', { priority: 60, duration: 1.8 });
                if (surface.beatId === this.course.beats?.[0].id) this.firstCleared = true;
                if (this.course.fitted) this.launchBurst?.(surface, kicked); else this.burst(this.character.x, this.character.groundY - 5, this.course.track.ground[0], 12);
            }
        }
        this.background.update(travel, dt);
        this.updateEffects(dt, travel);
        const bounds = this.character.getBounds();
        this.collectPickups(bounds, dt);
        if (this.course.fitted) this.meetObstacles(bounds);
        else for (const obstacle of this.course.obstacles) {
            if (obstacle.hit) continue;
            const box = this.course.bounds(obstacle, this.distance);
            if (!obstacle.passed && box.x + box.width < bounds.x) {
                obstacle.passed = true; if (this.runContext.kind === 'full') this.score += 40;
                if (obstacle.tutorial || (!this.firstCleared && obstacle.beatId === this.course.beats?.[0].id)) {
                    this.firstCleared = true;
                    this.notify(this.course.recovery ? 'Clear!' : obstacle.active === false ? 'Through safely. Outlined prisms are safe.' : 'Clear! One press, one full leap.', true);
                }
                if (this.course.version === 3) this.addFlow('Clean clear');
                this.burst(this.character.x, this.character.y - 120, '#FFEDAC', 4, '+40');
            }
            if (obstacle.active !== false && Collision.checkCollision(bounds, box)) this.hitObstacle(obstacle);
            if (this.state !== 'PLAYING') break;
        }
        // A bypass or missed first encounter also ends introductory prompting.
        if (!this.firstCleared && this.course.beats?.length) {
            const firstId = this.course.beats[0].id;
            const encounters = [...this.course.obstacles, ...this.course.surfaces].filter(item => item.beatId === firstId);
            if (encounters.length && encounters.every(item => item.hit || item.passed || item.used || this.distance > item.worldX + item.width / 2 + 90)) this.firstCleared = true;
        }
        if (this.distance >= this.runContext.endX && this.state === 'PLAYING') this.finish();
        else if (!this.course.fitted && this.distance / this.course.length >= .75 && this.milestone === 0) {
            this.milestone = 1; this.notify('The home stretch. You’ve got this!');
        }
    }
    // Fitted trails: over it, through it, under it or into it.
    meetObstacles(bounds) {
        const dog = this.character, paws = dog.y;
        for (const o of this.course.obstacles) {
            if (o.hit || o.passed) continue;
            const x = this.course.screenX(o.worldX, this.distance);
            if (x - o.width / 2 > bounds.x + bounds.width + 60) { if (o.meetX - this.distance > 1400) break; continue; }
            if (o.gap) {
                // Only paws get wet: the dog may hang over the edge at either end.
                if (x + o.width / 2 < dog.x) { o.passed = true; if (!o.wet) this.cleared(o); continue; }
                if (!o.wet && paws > o.baseY - 12 && Math.abs(x - dog.x) < o.width / 2 - LeapRoom.DRY) { o.wet = true; this.bump(o); }
                continue;
            }
            const box = this.course.bounds(o, this.distance);
            if (box.x + box.width < bounds.x) { o.passed = true; if (!o.brushedBy) this.cleared(o); continue; }
            if (box.x < bounds.x + bounds.width) { const spare = o.over || o.dome ? Infinity : box.y - LeapRoom.grace(o.height, this.course.mode.soft) - (bounds.y + bounds.height); o.spare = Math.min(o.spare ?? Infinity, spare); }
            if ((o.dome ? this.touchesDome(o, x, bounds) : Collision.checkCollision(bounds, box)) && !(o.over && o.brushedBy)) {
                if (o.over) { o.brushedBy = true; o.brushed = this.playTime; if (dog.velocityY < 60) dog.velocityY = 60; }
                this.bump(o);
            }
            if (this.state !== 'PLAYING') break;
        }
        for (const bowl of this.course.bowls) if (!bowl.reached && this.distance >= bowl.worldX) this.reachBowl(bowl);
        if (this.flag) this.passFlag();
        if (this.wish?.kind === 'ledges' && !dog.isJumping) { const deck = this.course.supportAt(this.distance, dog.y); if (deck) deck.trodden = true; }
        if (this.wish && this.stepsTaken++ % 30 === 0 && this.wish.look(this)) this.wishTrue();
    }
    // A mound is solid only where it is drawn: high in the middle, nothing at the edges.
    touchesDome(o, x, bounds) {
        const lo = bounds.x - x, hi = lo + bounds.width;
        const { soft } = this.course.mode, half = o.width / 2 - soft; return hi > -half && lo < half && this.character.y > o.baseY - LeapRoom.dome(o.height, o.width, Math.max(lo, Math.min(hi, 0)), soft);
    }
    // Something cleared without a touch.
    cleared(o) {
        this.streak++; this.bestStreak = Math.max(this.bestStreak, this.streak);
        if (this.runContext.kind === 'full') this.score += 40 + 5 * Math.min(20, this.streak);
        if (o.smash) return;
        this.addFlow('Clean clear');
        const close = !o.gap && !o.over && o.spare < 6; if (close) { o.brushed = this.playTime; this.closeCalls++; }
        if (STREAKS[this.streak]) { this.praise('streak'); if (this.streak >= 10) this.heartBack(); } else if (close) this.praise('whisker');
        if (o.tutorial && !this.firstCleared) { this.firstCleared = true; this.notify('Good dog!', true); }
    }
    // Said beside the dog the moment it comes true.
    wishTrue() { this.audio.play('streak', 10); this.say('Wish come true!', 1.3); }
    // One good word at a time by the dog's head, after the line about a rosette. The rare ones stay longer and are not talked over.
    say(words, last = 0) { if (last || !(this.playTime < this.cheer?.at + this.cheer?.last)) this.cheer = { words, last, at: Math.max(this.playTime, this.rosetteAt + 1.8) }; }
    // Ten things in a row without a touch bring a lost heart back.
    heartBack() {
        if (this.forgivingExplorer || this.hearts >= this.maxHearts) return;
        this.hearts++; this.say('A heart back!');
    }
    // Paws leave the ground ('off') or come down ('down', with the speed of the fall): the
    // moment for a thump and a kick of dust. Presentation only.
    paws(way, speed) {
        this.lastPaws = { way, speed, at: this.playTime };
        this.audio.play(way === 'off' ? 'leap' : 'land', speed);
        this.puff?.(way, speed);
    }
    praise(kind) {
        this.lastPraise = { kind, at: this.playTime }; if (kind !== 'kick') this.audio.play(kind, this.streak);
        const words = kind === 'whisker' ? 'Close one!' : STREAKS[this.streak]; if (words && kind !== 'kick') this.say(words);
    }
    // Running into something. Explorer always carries on; the thing gives way, never the run.
    bump(o) {
        const guarded = this.powers.star > 0 && !o.gap && !o.over;
        if (guarded) { this.hitObstacle(o); this.streak++; return; }
        const spared = this.invulnerable > 0, dog = this.character;
        if (o.giant) this.plough(o); else if (!o.gap && !o.over) { o.hit = true; this.knock(o); }
        // The leap is spent: the dog comes down soon, with time to see what is next. One late
        // press used to carry it on through the air and down on top of the next thing as well.
        if (!o.step && !o.over) { dog.planting = 0; dog.jumpBuffer = 0; if (dog.isJumping && dog.velocityY < -260) dog.velocityY = -260; }
        if (spared) return;
        const free = Boolean(o.tutorial); // read before the flags are cleared: this may be the one that is free
        this.firstCleared ||= free; this.recordFailure(o);
        this.gameSpeed *= .52; this.streak = 0; this.invulnerable = 1.6; this.stunned = o.step || o.crossing ? 0 : .18; this.lastBumpFree = free; this.character.react?.('bump');
        if (free) for (const item of [...this.course.obstacles, ...this.course.platforms]) item.tutorial = false; // one is free, not every stone of a crossing
        this.audio.play(o.gap ? 'splash' : o.over ? 'rustle' : 'hit', o.type);
        if (!o.gap) { const box = dog.getBounds(); this.struck = { worldX: this.distance + box.x + box.width - 12 - CONFIG.CHARACTER.X_POSITION, y: o.over && !o.step ? box.y + 10 : Math.min(box.y + box.height * .6, (o.baseY ?? 600) - 30), at: this.playTime }; }
        this.damage++; if (!this.forgivingExplorer && !free) this.hearts--;
        this.firstBumpAt ??= this.distance; this.bumped.add(o.type); if (o.gap) this.wetPaws++;
        this.flow.phrase = 0; this.flow.idle = 0; this.combo = 0; this.multiplier = 1; this.comboTime = 0;
        if (o.gap || o.over) this.splashes?.(this.character.x + 20, this.character.groundY, o.gap ? o.type : o.step ? 'edge' : 'leaves');
        if (this.hearts <= 0) { if (o.gap && !o.crossing) this.hopOut(o); this.audio.stop?.(); this.audio.play('hit'); this.state = this.runContext?.kind === 'practice' ? 'PRACTICE_GAME_OVER' : 'GAME_OVER'; this.closeDay(false); this.ui?.syncState(); }
        else this.notify(this.lastFailure.message, true);
    }
    // Paws that come down a hand's breadth short of a ledge catch it, and the dog hauls itself up.
    // And a dog in the water sinks in for a moment before it paddles on.
    nearEdges(dt) {
        const dog = this.character;
        if (dog.isJumping && dog.velocityY > -120) {
            const edge = this.course.platforms.find(p => !p.front && !p.hauled && this.distance + 34 >= p.worldStart && this.distance - 46 <= p.worldStart && dog.y > p.y + 12 && dog.y <= p.y + 58);
            if (edge) { edge.hauled = true; dog.launch(-Math.sqrt(2 * CONFIG.PHYSICS.GRAVITY * (dog.y - edge.y + 26))); this.puff?.('off', 300); }
        }
        const wet = this.course.obstacles.find(o => o.wet && Math.abs(o.worldX - this.distance) < o.width / 2 - LeapRoom.DRY) || null;
        this.dip += ((wet && !dog.isJumping ? 40 : 0) - this.dip) * Math.min(1, dt * 26); if (this.dip < .4) this.dip = 0;
        if (!wet || wet.crossing) { this.sunk = null; return; }
        if (dog.isJumping) return;
        this.sunk ??= this.playTime;
        if (this.playTime - this.sunk >= .13) { this.sunk = null; this.hopOut(wet); this.splashes?.(dog.x + 20, dog.groundY, wet.type); }
    }
    // Out of the water in one splashing hop to the bank, or two where it is far, while the dog gets its speed back.
    hopOut(o) {
        const left = o.worldX + o.width / 2 + 24 - this.distance, full = this.baseSpeed * (this.powers.star > 0 ? 1.2 : 1); let time = 0;
        for (let v = this.gameSpeed, gone = 0; time < .34 || gone < left && time < 1; time += 1 / 120) { v += (full - v) / 24; gone += v / 2; }
        this.character.launch(-CONFIG.PHYSICS.GRAVITY * (time > .56 ? .4 : time) / 2);
    }
    // A giant isn't knocked over. The dog goes through it, and it bursts.
    plough(o) {
        o.hit = true; const x = this.course.screenX(o.worldX, this.distance), box = this.character.getBounds();
        (this.fractures ||= []).push({ type: o.type, x: box.x + box.width, y: box.y + box.height * .5, groundY: o.baseY || 600, age: 0, duration: 1.05, seed: Math.round(o.meetX), width: o.width, height: o.height, centerOffset: x - box.x - box.width, speed: this.gameSpeed * 60 });
        this.audio.play('break', o.type);
    }
    knock(o) {
        const base = o.baseY ?? 600, x = this.course.screenX(o.worldX, this.distance);
        (this.knocked ||= []).push({ type: o.type, x, floor: base, width: o.width, height: o.height, rotation: o.rotation || 0, seed: o.seed || 0, age: 0 });
        if (this.knocked.length > 6) this.knocked.shift();
    }
    // A step met too low: the dog hauls itself up over the edge. It costs a bump, not the run.
    scramble(face) {
        const dog = this.character, up = Math.max(20, dog.y - face.y);
        face.climbed = true; dog.planting = 0; dog.launch(-Math.sqrt(2 * CONFIG.PHYSICS.GRAVITY * (up + 30)));
        this.bump({ type: face.kind, over: true, beatId: face.beatId, step: true, tutorial: face.tutorial });
    }
    collectPickups(bounds, dt) {
        const centerX = bounds.x + bounds.width / 2, centerY = bounds.y + bounds.height / 2;
        for (const pickup of this.course.pickups) {
            if (pickup.collected || pickup.missed || (pickup.route && pickup.route !== this.course.activeRoute)) continue;
            let x = this.course.screenX(pickup.worldX, this.distance);
            if (x + 30 < bounds.x) {
                pickup.missed = true;
                if (pickup.type === 'star') this.notify(this.course.recovery ? 'Missed it? Keep leaping.' : 'Super Paws missed · leap over the marked obstacles.', { priority: 80, duration: 2 });
                if (pickup.type === 'treat' && !pickup.bonus) { this.combo = 0; this.multiplier = 1; this.comboTime = 0; }
                continue;
            }
            if (x > 1700) continue;
            if (pickup.type === 'treat' && this.powers.magnet > 0 && Math.hypot(x - centerX, pickup.y - centerY) < 330) {
                pickup.worldX += (centerX - x) * dt * 9;
                pickup.y += (centerY - pickup.y) * dt * 9;
                x = this.course.screenX(pickup.worldX, this.distance);
            }
            // The star comes to the dog. Nobody should run at a wall of fences without it.
            if (pickup.lasts && x - centerX < 420) pickup.y += (centerY - pickup.y) * Math.min(1, dt * 9);
            const radius = pickup.type === 'treat' ? 22 : pickup.lasts ? 60 : 30;
            const nearX = Math.max(bounds.x, Math.min(x, bounds.x + bounds.width));
            const nearY = Math.max(bounds.y, Math.min(pickup.y, bounds.y + bounds.height));
            if ((x - nearX) ** 2 + (pickup.y - nearY) ** 2 > radius ** 2) continue;
            pickup.collected = true;
            if (pickup.type === 'treat') {
                if (this.runContext?.kind === 'practice') { this.audio.play('treat', 1); this.burst(x, pickup.y, '#FFF1A0', 5); continue; }
                this.treats++; if (!pickup.bonus) this.mainTreats++; this.combo++; this.comboTime = 3.8;
                this.multiplier = Math.min(3, 1 + Math.floor(this.combo / 5));
                this.score += 15 * this.multiplier;
                this.audio.play('treat', this.multiplier);
                this.burst(x, pickup.y, '#FFF1A0', 5);
                if (this.course.version === 3 && pickup.phrase && this.course.completePhrase(pickup.phrase)) this.addFlow('Treat phrase complete');
            } else if (pickup.type === 'souvenir') {
                if (this.runContext?.kind === 'practice') { this.notify('Route marker found · practice progress is not saved.'); this.audio.play('power'); continue; }
                this.souvenirs++; this.score += 150; this.rosetteAt = this.playTime;
                this.notify(this.course.recovery ? `${this.course.journey.souvenir} found` : `Rosette ${this.souvenirs}/3 · ${this.course.journey.souvenir}`);
                this.audio.play('power'); this.burst(x, pickup.y, '#FFD66D', 10, '+150');
            } else {
                this.powers[pickup.type] = pickup.lasts || CONFIG.POWERS[pickup.type].duration || 1; if (pickup.type === 'star') this.starFor = this.powers.star;
                const power = CONFIG.POWERS[pickup.type];
                const powerMoment = this.course.version === 3 && pickup.type === 'star' && pickup.powerMoment;
                this.notify(this.course.fitted && this.course.mode.step > 1 ? `Super Paws! Smash it all, leap the ${this.course.skin.G === 'fissure' ? 'glow' : 'water'}.` : this.course.recovery && powerMoment ? 'Super Paws! Run right through.' : powerMoment ? `${pickup.powerCue || power.name} · Protected for 6s. Run through marked obstacles!` : `${power.name} · ${power.description}`, { priority: 80, duration: 2.2 });
                this.audio.play('power'); this.burst(x, pickup.y, power.color, 14);
            }
        }
    }
    hitObstacle(obstacle) {
        if (this.invulnerable > 0 && !this.powers.star) return;
        const x = this.course.screenX(obstacle.worldX, this.distance);
        const box = this.course.bounds(obstacle, this.distance), body = this.character.getBounds();
        const contactX = Math.max(box.x, Math.min(body.x + body.width, box.x + box.width));
        const contactY = Math.max(box.y, Math.min(body.y + body.height * .6, box.y + box.height));
        obstacle.hit = true;
        if (obstacle.tutorial || obstacle.beatId === this.course.beats?.[0].id) this.firstCleared = true;
        if (this.powers.star > 0 || this.powers.shield > 0) {
            if (!this.powers.star) { this.powers.shield = 0; this.invulnerable = 1; this.notify('Shield saved you. Keep chasing!'); }
            else {
                this.smashes++; if (this.runContext?.kind !== 'practice') this.score += 75;
                if (obstacle.smash) { if (!this.course.recovery) this.notify(`${this.course.journey.signature} smash!`); this.audio.play('stampede'); }
                this.burst(x, 510, '#FFDA72', 5, '+75');
            }
            this.character.react?.('impact');
            this.fractures ||= [];
            this.fractures.push({ type: obstacle.mechanism === 'piston' ? 'piston' : obstacle.type, x: contactX, y: contactY, groundY: obstacle.baseY || 600,
                age: 0, duration: 1.05, seed: Math.round(obstacle.originX || obstacle.worldX),
                width: obstacle.width, height: obstacle.height, centerOffset: x - contactX, speed: this.gameSpeed * 60 });
            if (this.fractures.length > 18) this.fractures.splice(0, this.fractures.length - 18);
            this.audio.play('break', obstacle.mechanism === 'piston' ? 'piston' : obstacle.type);
            return;
        }
        if (obstacle.tutorial) { this.firstCleared = true; this.recordFailure(obstacle); this.notify(`${this.lastFailure.message} No heart lost.`, true); return; }
        this.recordFailure(obstacle);
        if (!this.forgivingExplorer) this.hearts--;
        this.damage++; this.invulnerable = 1.6; this.combo = 0; this.comboTime = 0; this.multiplier = 1;
        if (this.course.version === 3) { this.flow.phrase = 0; this.flow.idle = 0; this.flow.lastEvent = 'Phrase reset'; }
        this.shake = 0; this.character.react?.('bump');
        if (this.hearts <= 0) this.audio.stop?.();
        this.audio.play('hit'); this.burst(x, 555, '#D2A48B', 13);
        if (this.hearts <= 0) { this.state = this.runContext?.kind === 'practice' ? 'PRACTICE_GAME_OVER' : 'GAME_OVER'; this.ui?.syncState(); }
        else this.notify(this.forgivingExplorer ? `Keep going. ${this.lastFailure.message}` : this.lastFailure.message, true);
    }
    recordFailure(obstacle) {
        if (!this.course.fitted && (this.powers.star > 0 || this.powers.shield > 0)) return;
        let diagnosis = 'no-jump', contact = 'ground', message = 'That obstacle needs a jump. Watch its approach marker.';
        if (this.course.recovery) message = 'Leap over the next obstacle.';
        if (obstacle.over && !obstacle.step) { this.lastFailure = { beatId: obstacle.beatId, obstacleId: obstacle.type, ...(obstacle.id ? { id: obstacle.id } : {}), practiceId: null, takeoff: this.lastTakeoff ? { ...this.lastTakeoff } : null, contact: 'overhead', diagnosis: 'should-stay-low', message: 'Low branch. Stay on the ground for these.' }; return; }
        if (this.character.isJumping || this.character.planting > 0) {
            if (this.character.planting > 0 || this.character.velocityY < 0) { diagnosis = 'late-takeoff'; contact = 'rising'; message = 'You met it while rising. Take off sooner.'; }
            else { diagnosis = 'early-takeoff'; contact = 'landing'; message = 'You landed on it. Take off a little closer.'; }
        }
        if (this.course.fitted) {
            // Say what to change, in the player's terms: sooner, or closer.
            const giant = obstacle.launcher?.used && !obstacle.launcher.kicked && obstacle.launcher.needsKick ? obstacle.launcher : null;
            const thing = obstacle.crossing ? 'stone' : obstacle.gap ? 'water' : obstacle.step ? 'step' : '', since = this.lastTakeoff ? this.playTime - this.lastTakeoff.playTime : 9, dropped = this.character.isJumping && this.character.automaticLaunch, leapt = since < 1.6 && !dropped; // it may just have run off the end of something
            if (obstacle.gap) { const edge = obstacle.worldX - obstacle.width / 2, ranIn = this.distance - edge < 42, off = leapt && this.lastTakeoff.distance + this.gameSpeed * 60 * .24 > edge; diagnosis = off || ranIn && since < .4 ? 'late-takeoff' : ranIn || !leapt ? 'no-jump' : 'early-takeoff'; contact = ranIn ? 'ground' : 'landing'; }
            if (giant) { diagnosis = 'needs-kick'; contact = 'rising'; }
            else if (obstacle.step) { diagnosis = !leapt ? 'no-jump' : since < .7 ? 'late-takeoff' : 'early-takeoff'; contact = 'rising'; }
            message = giant ? giant.climb ? 'That one needs a kick. Press at the top of the ramp.' : `That one needs a kick. Press just before the ${giant.kind === 'vent' ? 'vent' : 'mushroom'}.` : diagnosis === 'early-takeoff' && thing !== 'stone' ? 'A touch early. Let it come a little closer.' : diagnosis === 'late-takeoff' ? 'A touch late. Press a little sooner.'
                : thing === 'stone' ? 'Leap from stone to stone.' : thing === 'step' ? 'Leap up onto the step.' : obstacle.type === 'fissure' ? 'Leap over the glow.' : thing === 'water' ? 'Leap over the water.' : 'Press once to leap over it.';
        }
        const practice = this.course?.practiceForDistance?.(this.distance);
        this.lastFailure = { beatId: obstacle.beatId || this.course?.beatAt?.(this.distance)?.beatId || null, obstacleId: obstacle.type, ...(obstacle.id ? { id: obstacle.id } : {}), practiceId: practice?.id || null,
            takeoff: this.lastTakeoff ? { ...this.lastTakeoff } : null, contact, diagnosis, message };
    }
    addFlow(event) {
        if (this.course?.version !== 3) return;
        this.flow.phrase++; this.flow.total++; this.flow.idle = 0; this.flow.lastEvent = event;
        if (this.runContext?.resultVersion !== 4) this.notify(`On a roll · ${event}`);
        this.audio.play('flow');
    }
    proudMoment() {
        if (this.course.recovery && this.smashes > 0) return {
            texas: 'You sent the tumbleweeds tumbling.', alpine: 'You burst through the powder.',
            coast: 'You scattered the driftwood.', forest: 'You bounded through the fallen branches.',
            ember: 'You broke through the crystal glow.'
        }[this.course.track.id];
        if (this.smashes > 0) return this.course.track.id === 'texas' ? 'You led the Super Paws stampede through the fence line.' : `You powered through the ${this.course.journey.signature.toLowerCase()}.`;
        if (this.souvenirs > 0) return `You brought home ${this.souvenirs === 1 ? 'a rosette' : `${this.souvenirs} rosettes`}.`;
        if (this.flow.total >= 2) return `You found a confident rhythm across ${this.course.track.name}.`;
        return `${this.character.asset.displayName || this.character.asset.assetId} made it home.`;
    }
    nextGoal() {
        if (this.state === 'GAME_OVER') return { kind: 'retry', label: 'Try the full trail again with that obstacle in view.', practiceId: this.lastFailure?.practiceId || null };
        const treatTarget = this.treatTarget;
        if (this.treats < treatTarget) return { kind: 'treat-star', label: `Find ${Math.max(1, treatTarget - this.treats)} more treats for your next star.` };
        if (this.damage > 0) return { kind: 'clean-star', label: 'Finish without a damaging bump for your clean-run star.' };
        if (this.souvenirs < 3) return { kind: 'rosette', label: this.course.recovery ? 'Follow the high treats to find another rosette.' : this.course.track.id === 'texas' ? 'Take the high canyon line for another rosette.' : `Find another ${this.course.journey.souvenir.toLowerCase()}.` };
        const comparable = this.previousRecord?.courseLayoutId === this.course.layoutId
            && this.previousRecord?.capabilityProfile === this.runContext.capabilityProfile
            && this.previousRecord?.sections?.length === this.sectionScores.length;
        if (comparable) {
            const weakest = this.sectionScores.map((score, index) => ({ score, index, delta: score - this.previousRecord.sections[index] })).sort((a,b) => a.delta - b.delta)[0];
            if (weakest?.delta < 0) return { kind: 'cleaner-section', label: `Make ${this.course.sections[weakest.index].name} cleaner.` };
        }
        if (this.course.version === 3 && this.flow.total < 2) return { kind: 'flow', label: 'Carry a stronger Flow phrase through the next section.' };
        return { kind: 'favorite', label: 'Run your favorite trail again.' };
    }
    // Treats that earn the second star. The texts read it here too.
    get treatTarget() { return Math.ceil(this.course.totalTreats * (this.course.fitted ? TREAT_STAR.fitted : TREAT_STAR.earlier)); }
    // Which of the trail's three rosettes this run has picked up.
    get rosettesFound() { return this.course.pickups.filter(item => item.type === 'souvenir' && item.collected).map(item => item.slot); }
    finish() {
        if (this.state !== 'PLAYING') return;
        this.distance = this.runContext.endX;
        if (this.runContext.kind === 'practice') {
            this.state = 'PRACTICE_COMPLETE'; this.audio.stop?.(); this.audio.play('finish'); this.ui?.syncState(); return;
        }
        this.score += 500;
        this.sectionScores.push(Math.floor(this.score - this.sectionStartScore));
        this.result = { version: this.runContext.resultVersion, rulesId: this.runContext.rulesId, courseVersion: this.course.version, damage: this.damage, courseLayoutId: this.course.layoutId, capabilityProfile: this.runContext.capabilityProfile, control: 'fixed', souvenirs: this.souvenirs, sections: this.sectionScores, stars: 1 + Number(this.treats >= this.treatTarget) + Number(this.damage === 0), score: Math.floor(this.score), time: this.playTime, wallTime: this.wallTime, proudMoment: this.proudMoment() };
        const recordWrite = Storage.saveCourse(this.course.track.id, this.runContext.difficulty, this.result);
        if (this.course.fitted) this.rosettesBefore = Storage.saveRosettes(this.course.track.id, this.runContext.difficulty, this.course.layoutId, this.rosettesFound);
        this.closeDay(true);
        this.finishPhoto = FinishPhoto.capture(this);
        this.finishPhotoSaved = Storage.saveFinishPhoto(this.finishPhoto);
        this.persistence = { recordSaved: Boolean(recordWrite?.saved), photoSaved: this.finishPhotoSaved };
        this.state = 'COMPLETE'; this.audio.stop?.(); this.audio.play('finish');
        if (this.runContext.resultVersion !== 4) this.result.nextGoal = this.nextGoal();
        if (this.homecoming) this.homecoming.begin();
        else if (!this.reducedMotion && !this.lowQuality) for (let i = 0; i < 60; i++) this.effects.push({ x: 380 + Math.random() * 850, y: 20 + Math.random() * 200,
            vx: (Math.random() - .5) * 180, vy: Math.random() * 80, life: 3.5, maxLife: 3.5, color: ['#EDC86B','#95B9A1','#E6B596','#ECF0D9'][i % 4], confetti: true });
        this.ui?.syncState();
    }
    // Higher-priority information survives collection and Flow. Equal priority may refresh.
    // Recovery/first teaching 100; expiry 90; power 80; local encounter 70; launch feedback 60; scenery 20.
    notify(message, teaching = false) {
        const policy = typeof teaching === 'object' ? teaching : { priority: teaching ? 100 : 20, duration: 2.7 };
        const priority = policy.priority ?? 20;
        if (this.toastTime > 0 && this.toastPriority > priority) return;
        this.toast = message; this.toastTime = policy.duration ?? 2.7; this.toastPriority = priority;
        if (teaching === true) this.teachingTime = this.toastTime;
    }
    encounterHint() {
        if (!this.course || this.state !== 'PLAYING') return '';
        const dynamic = this.course.dynamic && this.course.obstacles.find(o => !o.hit && !o.passed && o.worldX > this.distance - 40 && o.worldX - this.distance < this.gameSpeed * 60 * 2.7);
        if (dynamic?.mechanism && !dynamic.smash) {
            const hints = {
                piston: 'Pumping gate · one leap clears its full stroke.',
                'snowball-growth': 'Gathering snowball · leap across its rolling path.',
                'avalanche-bank': 'Snow front ahead · leap the low bank.',
                'crab-dash': dynamic.warning ? 'Crab crouching · it is about to scuttle.' : 'Crab crossing · leap the marked sand.',
                surf: dynamic.warning ? 'Water drawing back · a solid crest is coming.' : dynamic.active === false ? 'Low foam is safe · watch for the next crest.' : 'Solid blue crest · leap over the surf.',
                'tidal-drift': 'Floating timber · leap across the moving log.',
                'falling-log': dynamic.warning ? 'Rustling overhead · a log will fall on the marked spot.' : 'Fallen timber · leap the log.',
                'pressure-crystal': dynamic.warning ? 'Pressure rising · leap before the crystal grows.' : dynamic.active === false ? 'Outlined vent · safe to pass.' : 'Solid crystal · leap over it.'
            };
            if (hints[dynamic.mechanism]) return hints[dynamic.mechanism];
        }
        const speed = this.gameSpeed * 60, pipes = this.course.platforms || [];
        if (pipes.length && this.distance >= pipes[0].worldStart - speed * 1.7 && this.distance < pipes[1].worldEnd) {
            if (this.distance <= pipes[0].worldEnd && this.character.y <= pipes[0].y + 12)
                return this.course.track.id === 'forest' ? 'Canopy gap · leap near the branch edge. The forest floor is safe.' : 'Pipe gap ahead · leap near the edge. The ground below is safe.';
            if (this.distance > pipes[0].worldEnd && this.character.y > pipes[0].y + 12)
                return 'Safe landing below · keep going along the trail.';
        }
        const spring = this.course.surfaces.find(s => !s.used && !s.photo && s.worldX > this.distance && s.worldX - this.distance < speed * 2.3);
        if (spring) return 'Spring ahead · stay grounded for an automatic launch.';
        const power = this.course.pickups.find(p => p.type === 'star' && !p.collected && !p.missed && p.worldX > this.distance && p.worldX - this.distance < speed * 2.7);
        if (power) return 'Super Paws ahead · stay grounded to collect protection.';
        const next = this.course.obstacles.find(o => !o.hit && !o.passed && o.worldX > this.distance - 50);
        if (next && next.worldX - this.distance < speed * 2.3) {
            if (next.smash) return this.powers.star > 0 ? 'Super Paws active · run through the marked obstacles.' : 'No protection · leap over each marked obstacle.';
            if (next.motion === 'phase') return next.warning ? 'Crystal returning · leap over it.' : next.active === false ? 'Outlined crystal · safe to pass.' : 'Solid crystal · press once to leap.';
            if (this.course.track.id === 'coast' && next.beatId === 'tide-combination')
                return next.type === 'crab' ? 'Crab, then driftwood · leap, land, leap again.' : 'Driftwood ahead · one more leap after landing.';
        }
        return '';
    }
    guidance() {
        if (this.course?.recovery) {
            return this.toastTime > 0 ? { message: this.toast, priority: this.toastPriority } : { message: '', priority: 0 };
        }
        const local = this.encounterHint();
        if (this.toastTime > 0 && (this.toastPriority >= 80 || !local)) return { message: this.toast, priority: this.toastPriority };
        return { message: local, priority: local ? 70 : 0 };
    }
    burst(x, y, color, count, label) {
        if (label && !this.reducedMotion && !this.lowQuality && this.runContext?.resultVersion !== 4) this.effects.push({ x, y, vx: 0, vy: -42, life: .7, maxLife: .7, color: '#3C604A', label });
        if (this.reducedMotion || this.lowQuality) return;
        count = Math.min(count, Math.max(0, 180 - this.effects.length));
        for (let i = 0; i < count; i++) this.effects.push({ x, y, vx: (Math.random() - .5) * 190, vy: -Math.random() * 140,
            life: .4 + Math.random() * .3, maxLife: .7, color });
    }
    updateEffects(dt, travel = 0) {
        this.updateGround?.(dt, travel);
        this.knocked = (this.knocked || []).filter(k => {
            k.age += dt; k.x -= travel; // how it flies off is the drawing's business
            return k.age < .5;
        });
        this.fractures = (this.fractures || []).filter(event => { event.age += dt; event.x -= travel; return event.age < event.duration; });
        this.effects = this.effects.filter(p => {
            p.life -= dt; p.x += p.vx * dt - (p.confetti || p.label ? 0 : travel * .3); p.y += p.vy * dt;
            if (!p.label) p.vy += dt * 220;
            return p.life > 0;
        });
    }
    render() {
        if (!this.character) return;
        const ctx = this.ctx, lag = this.behind(), at = this.viewDistance - lag;
        // Composition is a pure function of viewport and menu/run mode. Never follow
        // jump height, velocity, boosts, beats, impacts or recovery with the camera.
        const rect = Sideways.box(this.canvas);
        const aspect = Math.max(1, rect.width) / Math.max(1, rect.height);
        this.portrait = aspect < 1;
        const menu = this.state === 'START';
        const narrow = menu && Sideways.upright; // the stylesheet stacks the title then
        // Today's trails show at least a second and a half of what is coming, on every screen
        // and in every mode: faster modes see further, and the dog runs nearer the left edge.
        const fast = !menu && this.course?.fitted ? this.course.mode.step : 0, lean = fast ? this.portrait ? 100 : 60 : 0;
        const viewWidth = menu ? narrow ? 1040 : 1600 : fast ? this.portrait ? Math.max(990, 780 + 105 * fast) : Math.max(1180 + 60 * fast, 820 * aspect) : this.portrait ? 900 : this.course?.recovery ? Math.max(1200, 820 * aspect) : Math.max(1400, 900 * aspect);
        const viewHeight = viewWidth / aspect;
        // As sharp as the screen itself, up to 5K. A smaller picture stretched to fit looks hazy.
        const backingWidth = Math.min(this.lowQuality ? 1000 : 5120,Math.max(640,Math.round(rect.width*(window.devicePixelRatio||1))));
        const backingHeight = Math.round(backingWidth * rect.height / Math.max(1, rect.width));
        if (this.canvas.width !== backingWidth) this.canvas.width = backingWidth;
        if (this.canvas.height !== backingHeight) this.canvas.height = backingHeight;
        ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,this.canvas.width,this.canvas.height);
        ctx.scale(backingWidth/viewWidth,backingWidth/viewWidth);
        // Taller authored launches get air space from a fixed lower ground line,
        // without shrinking the dog or moving the camera during the leap. A phone on its side
        // keeps enough ground under the dog for the help line to clear the home bar.
        const tallTraversal = /-recovery-([34]|5(-day-\d)?)$/.test(this.course?.layoutId || '');
        const groundFraction = menu ? this.ui?.titleGround?.(narrow) ?? .72 : tallTraversal && !this.portrait ? Math.min(.88, 1 - 48 / Math.max(300, rect.height)) : fast ? .77 : .82;
        this.cameraGroundFraction = groundFraction;
        this.camera = { viewWidth, viewHeight, groundFraction, groundScreenY: rect.height * groundFraction,
            scale: rect.width / viewWidth, dogScreenX: (this.character.x - lean) * rect.width / viewWidth };
        this.background.skyTop = Math.min(0,600 - viewHeight * groundFraction);
        this.background.grow = fast && this.portrait ? Math.max(1, Math.min(1.75, viewHeight * groundFraction / 1100)) : 1;
        ctx.translate(0, viewHeight * groundFraction - 600);
        this.viewWidth = viewWidth + lean; this.background.viewWidth = viewWidth;
        this.background.reducedMotion = this.reducedMotion; this.background.lowQuality = this.lowQuality;
        this.background.recovery = this.state !== 'START' && Boolean(this.course?.recovery);
        this.background.daylight = this.state === 'START' || Boolean(this.course?.fitted);
        this.background.journeyProgress = this.course ? Math.min(1, at / this.course.length) : 0;
        if (this.state === 'START') {
            ctx.fillStyle=TRACKS[this.selectedTrackIndex].ground[1];ctx.fillRect(0,-2000,2000,viewHeight+3000);
            this.background.draw(ctx, TRACKS[this.selectedTrackIndex], 0, this.menuTime / 1000);
            Homecoming.drawTitle(ctx, this, narrow);
            this.ui.drawCompanions();
            return;
        }
        if (!this.course) return;
        ctx.save();
        // Impacts stay local: the stage and ground never shake.
        if (!this.course.fitted) {
            ctx.fillStyle=this.course.track.sky[0]; ctx.fillRect(0,-2000,viewWidth,2600);
            ctx.fillStyle=this.course.track.ground[1]; ctx.fillRect(0,600,viewWidth,Math.max(2000,viewHeight));
        }
        this.background.draw(ctx, undefined, this.background.distance - lag);
        this.leftEdge = lean; if (lean) ctx.translate(-lean, 0);
        const fitted = this.course.fitted && typeof TrailArt !== 'undefined', quiet = this.reducedMotion || this.lowQuality;
        const ago = at => at === undefined ? Infinity : this.playTime - at;
        Art.destinationEvent?.(ctx, this.course, at, this.playTime, this.viewWidth, this.reducedMotion || this.lowQuality);
        Art.terrain?.(ctx, this.course, at, this.viewWidth, this.course.track.id, this.background.light);
        this.drawFinish(ctx, at);
        if (fitted) {
            if (this.flag) { const x = this.course.screenX(this.flag.x, at); if (x > -120 && x < this.viewWidth + 120) TrailArt.flag(ctx, x, this.course.groundAt(this.flag.x), { time: this.playTime, passed: this.flag.at, quiet }); }
            for (const bowl of this.course.bowls) { const x = this.course.screenX(bowl.worldX, at); if (x > -120 && x < this.viewWidth + 120) TrailArt.bowl(ctx, x + 40, this.course.groundAt(bowl.worldX), { reached: bowl.reached, time: this.playTime, track: this.course.track.id, quiet }); }
            for (const o of this.course.obstacles) if (o.gap) { const x = this.course.screenX(o.worldX, at); if (x + o.width / 2 > -60 && x - o.width / 2 < this.viewWidth + 60) TrailArt.gap(ctx, o.type, x - o.width / 2, x + o.width / 2, o.baseY, { time: this.playTime, seed: o.seed, crossing: Boolean(o.crossing), quiet }); }
            for (const o of this.course.obstacles) if (o.over) { const x = this.course.screenX(o.worldX, at); if (x > -400 && x < this.viewWidth + 400) TrailArt.over(ctx, o.type, x, o.baseY, o.width, o.over, { layer: 'back', time: this.playTime, seed: o.seed, ago: ago(o.brushed), quiet }); }
        }
        for (const landmark of this.course.landmarks || []) {
            const x = this.course.screenX(landmark.worldX, at);
            if (x > -260 && x < this.viewWidth + 260) Art.texasLandmark?.(ctx, landmark.style, x, landmark.groundY ?? 600, this.course.recovery);
        }
        for (const pickup of this.course.powerMoments || []) {
            if (pickup.collected) continue;
            const x = this.course.screenX(pickup.worldX, at);
            if (!this.course.recovery && x > -180 && x < this.viewWidth + 180) Art.stampedeSign?.(ctx, x - 112, 600, pickup.powerCue);
        }
        for (const gate of this.course.routeGates || []) {
            const x = this.course.screenX(gate.worldX, at);
            if (!this.course.recovery && x > -90 && x < this.viewWidth + 90 && !gate.rejoined) {
                ctx.save();ctx.strokeStyle='#F7D88B';ctx.lineWidth=3;ctx.setLineDash([7,6]);
                ctx.beginPath();ctx.moveTo(x-28,592);ctx.lineTo(x+48,465);ctx.stroke();ctx.setLineDash([]);
                ctx.fillStyle='#744B3A';ctx.font='600 16px system-ui';ctx.textAlign='center';ctx.fillText(gate.selected?'REJOIN':'HIGH',x+32,452);ctx.restore();
            }
        }
        for (const platform of this.course.platforms || []) {
            const start = this.course.screenX(platform.worldStart, at), end = this.course.screenX(platform.worldEnd, at);
            if (platform.style === 'step') { if (fitted && end > -60 && start < this.viewWidth + 60) TrailArt.step(ctx, platform.kind, start, end, platform.y, platform.base, { index: platform.segmentIndex, count: platform.count, stone: Boolean(platform.stone), time: this.playTime, quiet }); }
            else if (fitted && TrailArt.ledges[platform.style]) { if (end > -60 && start < this.viewWidth + 60) TrailArt.ledge(ctx, platform.style, start, end, platform.y, { index: platform.segmentIndex, ground: platform.base }); }
            else if (end > -180 && start < this.viewWidth + 180) Art.platform?.(ctx,start,end,platform.y,platform.style,platform.segmentIndex,this.playTime, this.reducedMotion || this.lowQuality, this.course.recovery);
        }
        for (const surface of this.course.surfaces) {
            const x = this.course.screenX(surface.worldX, at);
            if (x < -150 || x > this.viewWidth + 120) continue;
            if (fitted && surface.kind === 'spring' && TrailArt.mushroom) TrailArt.mushroom(ctx, x, surface.groundY, surface.width, { ready: !surface.used, rebound: surface.rebound, press: surface.compression, time: this.playTime, quiet });
            else if (fitted && surface.kind === 'vent') TrailArt.vent(ctx, x, surface.groundY, surface.width, { ready: !surface.used, rebound: surface.rebound, time: this.playTime, quiet });
            else if (fitted && surface.climb && TrailArt.ramps[surface.kind]) TrailArt.ramp(ctx, surface.kind, x, surface.groundY ?? 600, surface.width, surface.lip, { time: this.playTime, quiet });
            else if (surface.climb && Art.climbRamp) Art.climbRamp(ctx, x, surface.groundY ?? 600, surface.width, surface.lip, surface.kind, !surface.used);
            else Art.launch?.(ctx,x,surface.groundY ?? 600,surface.width,surface.kind,!surface.used,surface, this.course.recovery);
        }
        const back = this.stepped ? lag / this.stepped : 0, shown = o => o.wasX === undefined ? o.worldX : o.worldX + (o.wasX - o.worldX) * back;
        for (const obstacle of this.course.obstacles) {
            const x = this.course.screenX(shown(obstacle), at);
            if (fitted) {
                if (!obstacle.hit && !obstacle.gap && !obstacle.over && x > -340 && x < this.viewWidth + 340) TrailArt.obstacle(ctx, obstacle.type, x, obstacle.baseY, obstacle.width, obstacle.height,
                    { time: this.playTime, rotation: obstacle.rotation || 0, seed: obstacle.seed || 0, grown: obstacle.grown ?? 1, settled: obstacle.settled !== false, smash: Boolean(obstacle.smash), ago: ago(obstacle.brushed), floor: this.course.groundAt(obstacle.worldX), quiet });
                continue;
            }
            if (!obstacle.hit && x > -120 && x < this.viewWidth + 120) {
                ctx.save();
                // A visible descending snowball is physically above the lane,
                // not a ghost/disabled crystal. Keep the same sphere legible.
                if (obstacle.active === false && obstacle.mechanism !== 'mountain-snowball') ctx.globalAlpha = .22;
                Art.obstacle(ctx, obstacle.mechanism === 'piston' ? 'piston' : obstacle.type, x, obstacle.baseY || 600, obstacle.width, obstacle.height, this.playTime, obstacle.rotation);
                ctx.restore();
                Art.dynamicCue?.(ctx, obstacle, x, obstacle.baseY || 600, this.playTime, this.course.recovery);
                if (!this.course.recovery && obstacle.motion === 'phase') Art.phaseCue?.(ctx,x,600,obstacle.width,obstacle.height,obstacle.active,obstacle.warning);
                if (!this.course.recovery && (obstacle.motion === 'roll' || obstacle.motion === 'patrol')) {
                    ctx.strokeStyle = '#704A37'; ctx.lineWidth=3; ctx.setLineDash([8,8]);
                    ctx.beginPath(); ctx.moveTo(x-130,608);ctx.lineTo(x+80,608);ctx.stroke();ctx.setLineDash([]);
                }
                if (obstacle.smash && !this.course.recovery) Art.stampedeFenceCue?.(ctx,x,600,obstacle.width,obstacle.height,this.powers.star > 0);
            }
        }
        if (fitted) for (const o of this.course.obstacles) if (o.move === 'roll' && !o.hit && !o.passed) {
            // Dust and a rumble at the edge of the picture say that something is rolling this way.
            const beyond = this.course.screenX(o.worldX, at) - o.width / 2 - this.viewWidth;
            if (beyond > -40 && beyond < 620) TrailArt.coming(ctx, this.viewWidth, this.course.groundAt(at + this.viewWidth - CONFIG.CHARACTER.X_POSITION), o.type, 1 - Math.max(0, beyond) / 620, this.playTime, quiet, this.course.track.id);
        }
        // Rare rewards stay legible where a treat arc overlaps their silhouette.
        for (let layer = 0; layer < (this.course.recovery ? 2 : 1); layer++) for (const pickup of this.course.pickups) {
            if (this.course.recovery && Number(pickup.type === 'souvenir') !== layer) continue;
            const x = this.course.screenX(pickup.worldX, at);
            if (pickup.collected || x < -50 || x > this.viewWidth + 60) continue;
            const bob = this.reducedMotion ? 0 : Math.sin(this.playTime * 3 + pickup.worldX / 100) * 3;
            if (pickup.type === 'treat' && fitted) Art.treat(ctx, x, pickup.y + bob);
            else if (pickup.type === 'treat') {
                Art.ellipse(ctx, x, pickup.y + bob, 22, 22, '#D59E4666');
                Art.ellipse(ctx, x, pickup.y + bob - 1, 19, 19, '#F1CB75');
                Art.bone(ctx, x, pickup.y + bob - 1, 15);
            } else if (pickup.type === 'souvenir') Art.souvenir?.(ctx,x,pickup.y+ bob,28,this.course.track.id,this.reducedMotion ? 0 : this.playTime,this.course.recovery);
            else { if (fitted) Art.ellipse(ctx, x, pickup.y + bob, 31.5, 31.5, '#7A3E1C'); Art.power(ctx, pickup.type, x, pickup.y + bob, 29, this.reducedMotion ? 0 : this.playTime); }
        }
        // What was thrown up is kept in the picture's own units, and moves back with the trail.
        ctx.save(); ctx.translate(lag, 0);
        for (const event of this.fractures || []) (fitted && TrailArt.smashed || Art.fracture)?.call(Art, ctx, event, this.reducedMotion || this.lowQuality);
        if (fitted) for (const thing of this.knocked || []) TrailArt.knocked(ctx, thing, quiet);
        ctx.restore();
        const alpha = this.state === 'PLAYING' ? this.accumulator / CONFIG.PHYSICS.FIXED_STEP : 1;
        const dogY = this.character.previousY + (this.character.y - this.character.previousY) * alpha;
        if (fitted && this.powers.star) { const b = this.character.getBubble(); TrailArt.starring(ctx, b.x, b.y + dogY - this.character.y, b.rx, b.ry, Math.min(1, this.powers.star / this.starFor), this.playTime, quiet); }
        else {
        if (this.powers.shield || this.powers.star) {
            const bubble = this.character.getBubble(), color = this.powers.star ? '#FFF0A0' : '#8EE0E8';
            ctx.save(); ctx.globalAlpha = .65; ctx.strokeStyle = color; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.ellipse(bubble.x, bubble.y + dogY - this.character.y, bubble.rx, bubble.ry, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = .12;
            // Today's trails keep the ring and leave out the pale fill: nothing lies over the picture.
            ctx.fillStyle = color; if (!fitted) ctx.fill(); ctx.restore();
        }
        if (this.powers.star && !this.reducedMotion) {
            const focus = this.character.getFocusPoint(), back = this.character.getBubble().rx + 5; focus.y += dogY - this.character.y;
            for (let i = 0; i < 6; i++) Art.star(ctx, focus.x - back - i * 17, focus.y + 18 + Math.sin(this.playTime * 7 + i) * 30, 3 + i % 3, '#FFE9A0');
        }
        }
        ctx.save(); ctx.translate(lag, 0); this.drawGround?.(ctx, false); ctx.restore();
        this.homecoming?.drawBehind(ctx, at);
        ctx.save(); if (this.homecoming?.nudge) ctx.translate(this.homecoming.nudge, 0);
        // In the water up to its belly: what is under the surface is not drawn.
        if (this.dip) { ctx.beginPath(); ctx.rect(this.character.x - 400, -3000, 800, 3000 + this.course.groundAt(this.distance) + 17); ctx.clip(); ctx.translate(0, this.dip); }
        if (this.invulnerable > 0 && !this.reducedMotion && !this.course.fitted) ctx.globalAlpha = .6 + Math.sin(this.playTime * 25) * .25;
        this.character.draw(ctx, alpha); ctx.restore();
        ctx.save(); ctx.translate(lag, 0); this.drawGround?.(ctx, true); ctx.restore();
        if (fitted) for (const o of this.course.obstacles) if (o.over) { const x = this.course.screenX(o.worldX, at); if (x > -400 && x < this.viewWidth + 400) TrailArt.over(ctx, o.type, x, o.baseY, o.width, o.over, { layer: 'front', time: this.playTime, seed: o.seed, ago: ago(o.brushed), quiet }); }
        for (const p of this.effects) {
            ctx.save(); ctx.globalAlpha = Math.min(1, p.life / Math.min(.3, p.maxLife));
            if (p.label) { ctx.fillStyle = p.color; ctx.font = '600 20px system-ui'; ctx.textAlign = 'center'; ctx.fillText(p.label, p.x, p.y); }
            else if (p.confetti) { ctx.translate(p.x, p.y); ctx.rotate(p.life * 3); ctx.fillStyle = p.color; ctx.fillRect(-4, -2, 8, 5); }
            else Art.ellipse(ctx, p.x, p.y, 3, 3, p.color);
            ctx.restore();
        }
        this.homecoming?.drawFront(ctx);
        if (fitted) this.drawPraise(ctx, at, dogY, quiet);
        ctx.restore();
    }
    // A burst where something was bumped; a word by the dog's head when something went really well.
    drawPraise(ctx, at, dogY, quiet) {
        const since = this.struck ? this.playTime - this.struck.at + (this.homecoming?.view === undefined ? 0 : this.homecoming.time) : 9; // the run's clock stops with the last heart
        if (since < .3) TrailArt.bump?.(ctx, this.course.screenX(this.struck.worldX, at), this.struck.y, since, quiet);
        if (this.state === 'PLAYING' && this.playTime >= this.cheer?.at && this.playTime - this.cheer.at < Math.max(.8, this.cheer.last)) TrailArt.cheer?.(ctx, this.character.x + 74, dogY - this.character.size * .78, this.cheer.words, this.playTime - this.cheer.at, quiet, this.cheer.last || undefined, this.leftEdge);
    }
    drawFinish(ctx, at = this.viewDistance) {
        const x = this.course.screenX(this.course.length, at);
        if (x > this.viewWidth + 150) return;
        Art.finishGate?.(ctx,x,600,this.course.track.accent,{tape:!this.homecoming?.tape});
    }
}
if (typeof TrailEffects !== 'undefined') TrailEffects.install(Game);
window.addEventListener('load', () => { window.barkourGame = new Game(); });
