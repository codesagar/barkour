/*
 * Deterministic gameplay boundary for the bounded Phaser Texas experiment.
 *
 * This file deliberately has no DOM or Phaser dependency. In the browser the
 * Phaser Arcade adapter is injected. Node replay tests use the small
 * `arcade-compatible` body below only as a preflight oracle; it must not be
 * presented as proof that Phaser ran.
 */
(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (root) root.BarkourTexasSimulation = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    const FIXED_STEP = 1 / 120;
    const EPSILON = 1e-7;

    const clone = value => JSON.parse(JSON.stringify(value));

    class ArcadeCompatibleBody {
        constructor(options = {}) {
            this.integration = options.integration || 'compensated';
            this.engine = 'arcade-compatible';
            this.arcadeWorld = {
                fixedStep: true, fps: 120, customUpdate: true,
                gravity: { x: 0, y: 1650 }, manualStep: true,
                note: 'Node preflight surrogate; browser evidence must use Phaser Arcade.'
            };
        }

        configure(config) {
            this.config = config;
            this.integration = config.integration || this.integration;
            this.x = config.startX;
            this.y = config.startY;
            this.vx = 0;
            this.vy = 0;
            this.grounded = true;
            this.support = 'ground';
            this.platforms = config.platforms || [];
            this.previous = { x: this.x, y: this.y };
            return this;
        }

        setVelocityX(value) { this.vx = value; }
        setVelocityY(value) { this.vy = value; this.grounded = false; this.support = null; }

        supportAt(x, y = this.y) {
            const platform = this.platforms.find(item => x >= item.worldStart && x <= item.worldEnd && y <= item.y + 12);
            return platform ? { y: platform.y, id: `pipe-${platform.segmentIndex}`, platform } :
                { y: this.config.groundY, id: 'ground', platform: null };
        }

        step(dt) {
            this.previous = { x: this.x, y: this.y };
            const nextX = this.x + this.vx * dt;
            if (this.grounded) {
                const existing = this.supportAt(nextX, this.y);
                if (Math.abs(existing.y - this.y) <= 0.01) {
                    this.x = nextX; this.support = existing.id;
                    return this.state();
                }
                this.grounded = false; this.support = null;
            }

            const oldVy = this.vy;
            const endVy = Math.min(this.config.maxFallSpeed, oldVy + this.config.gravity * dt);
            this.vy = endVy;
            this.x = nextX;
            this.y += (this.integration === 'compensated' ? (oldVy + endVy) * 0.5 : endVy) * dt;

            if (this.vy >= 0) {
                const candidate = this.supportAt(this.x, this.previous.y);
                if (this.previous.y <= candidate.y + EPSILON && this.y >= candidate.y - EPSILON) {
                    this.y = candidate.y; this.vy = 0; this.grounded = true; this.support = candidate.id;
                }
            }
            return this.state();
        }

        state() {
            return { x: this.x, pawY: this.y, velocityX: this.vx, velocityY: this.vy,
                grounded: this.grounded, support: this.support };
        }

        destroy() {}
    }

    class TexasSlice {
        constructor(options = {}) {
            if (!options.runtime) throw new Error('createSlice requires the private Barkour runtime adapter');
            this.runtime = options.runtime;
            const { CONFIG, TRACKS, Course, CHARACTER_ASSETS, Character } = this.runtime;
            this.config = CONFIG;
            this.track = TRACKS.find(item => item.id === 'texas');
            if (!this.track) throw new Error('Texas track is unavailable');
            this.difficultyName = String(options.difficulty || 'EASY').toUpperCase();
            this.profile = CONFIG.getDifficulty(this.difficultyName);
            this.course = new Course(this.track, this.profile);
            if (options.stripObstacles || options.includeObstacles === false) this.course.obstacles = [];
            if (options.stripPickups || options.includePickups === false) this.course.pickups = [];
            this.dogIndex = Math.max(0, Math.min(CHARACTER_ASSETS.length - 1, Number(options.dogIndex) || 0));
            this.character = new Character(CHARACTER_ASSETS[this.dogIndex], 0);
            this.integration = options.integration || 'compensated';
            this.assisted = Boolean(options.assisted);
            this.portrait = Boolean(options.portrait);
            this.physics = options.physics || new ArcadeCompatibleBody({ integration: this.integration });
            this.fixedStep = CONFIG.PHYSICS.FIXED_STEP || FIXED_STEP;
            this.pipeline = this.course.surfaces.find(surface => surface.kind === 'pipeline');
            this.photoSpring = this.course.surfaces.find(surface => surface.photo);
            this.startDistance = Number.isFinite(options.startDistance) ? options.startDistance :
                Math.max(0, this.pipeline.worldX - this.course.unit * 1.25);
            this.disableObstacles = Boolean(options.disableObstacles);
            this.accumulator = 0;
            this.inputSources = new Set();
            // Rendering code can consume `sim.game` like a narrow Game-shaped
            // view without instantiating or mutating the production Game.
            this.game = this;
            // Production Game methods are reused for the slice's scoring,
            // pickup radii, obstacle collision, damage and Super Paws rules.
            this.audio = { play() {}, stop() {}, update() {} };
            this.notify = () => {};
            this.burst = () => {};
            this.runContext = { kind: 'full', startX: this.startDistance, endX: this.course.length };
            Object.assign(this.runContext, { trackId: this.track.id, courseVersion: this.course.version,
                courseLayoutId: this.course.layoutId, difficulty: this.difficultyName,
                control: this.assisted ? 'fixed' : 'variable', capabilityProfile: 'equal-pet-v1' });
            this.reducedMotion = true;
            this.lowQuality = false;
            this.currentSpeedProfile = this.profile;
            this.selectedTrackIndex = this.runtime.TRACKS.indexOf(this.track);
            this.selectedSpeedIndex = Object.keys(this.config.DIFFICULTY).indexOf(this.difficultyName);
            this.selectedCharacterIndex = this.dogIndex;
            this.speedOptions = Object.keys(this.config.DIFFICULTY);
            this.dogSprites = this.runtime.CHARACTER_ASSETS;
            this._configurePhysics();
            this._resetState();
        }

        _configurePhysics() {
            this.physics.configure({
                startX: this.startDistance,
                startY: this.config.GROUND.Y_POSITION,
                groundY: this.config.GROUND.Y_POSITION,
                gravity: this.config.PHYSICS.GRAVITY,
                maxFallSpeed: this.config.PHYSICS.MAX_FALL_SPEED,
                body: clone(this.runtime.EQUAL_PET_GAMEPLAY_BODY),
                displaySize: this.config.CHARACTER.DISPLAY_SIZE,
                platforms: this.course.platforms,
                courseLength: this.course.length,
                integration: this.integration
            });
        }

        _resetState() {
            const physics = this.physics.state();
            this.distance = physics.x;
            this.previousDistance = this.distance;
            this.pawY = physics.pawY;
            this.previousPawY = this.pawY;
            this.velocityY = physics.velocityY;
            this.grounded = physics.grounded;
            this.support = physics.support;
            this.baseSpeed = this.profile.INITIAL_SPEED;
            this.gameSpeed = this.baseSpeed;
            this.playTime = 0;
            this.tick = 0;
            this.wallTime = 0;
            this.state = 'PLAYING';
            this.powers = { shield: 0, magnet: 0, star: 0 };
            this.treats = 0;
            this.mainTreats = 0;
            this.souvenirs = 0;
            this.smashes = 0;
            this.score = 0;
            this.hearts = this.profile.HEARTS;
            this.damage = 0;
            this.invulnerable = 0;
            this.combo = 0;
            this.comboTime = 0;
            this.multiplier = 1;
            this.flow = { phrase: 0, total: 0, idle: 0, lastEvent: '' };
            this.jumps = 0;
            this.sectionScores = [];
            this.sectionIndex = this.course.sectionAt(this.distance).index;
            this.sectionStartScore = 0;
            this.previousRecord = null;
            this.expiryWarned = false;
            this.firstCleared = false;
            this.lastTakeoff = null;
            this.lastFailure = null;
            this.toastTime = 0;
            this.shake = 0;
            this.milestone = 0;
            this.jumpBuffer = 0;
            this.bufferMode = 'full';
            this.released = false;
            this.automaticLaunch = false;
            this.animationState = 'run';
            this.animationTime = 0;
            this.finish = null;
            this.result = null;
            this.events = [];
            this.flags = { pipelineLaunched: false, firstPipeLanded: false, gapEntered: false,
                secondPipeLanded: false, recoveredToGround: false, starCollected: false,
                finishSpringLaunched: false, finished: false };
            this._syncCharacter();
        }

        reset(options = {}) {
            if (Number.isFinite(options.startDistance)) this.startDistance = options.startDistance;
            for (const item of [...this.course.surfaces, ...this.course.pickups]) {
                item.used = false; item.collected = false; delete item.missed;
            }
            for (const obstacle of this.course.obstacles) { obstacle.hit = false; obstacle.passed = false; }
            this.inputSources.clear(); this.accumulator = 0;
            this._configurePhysics(); this._resetState();
            return this.snapshot();
        }

        setIntegration(mode) {
            if (!['native', 'compensated'].includes(mode)) throw new Error(`Unknown integration mode: ${mode}`);
            this.integration = mode;
            return this.reset();
        }

        press(source = 'primary') {
            if (this.state !== 'PLAYING' || this.inputSources.has(source)) return false;
            const first = this.inputSources.size === 0;
            this.inputSources.add(source);
            if (first) this._jump('full', false);
            return first;
        }

        release(source = 'primary') {
            if (!this.inputSources.has(source)) return false;
            this.inputSources.delete(source);
            if (this.inputSources.size === 0) this._releaseJump();
            return true;
        }

        clearInput() { this.inputSources.clear(); this.jumpBuffer = 0; }

        addFlow(event) { return this.runtime.Game.prototype.addFlow.call(this, event); }
        recordFailure(obstacle) { return this.runtime.Game.prototype.recordFailure.call(this, obstacle); }
        hitObstacle(obstacle) { return this.runtime.Game.prototype.hitObstacle.call(this, obstacle); }

        _jump(mode = 'full', automatic = false, velocity) {
            if (!this.grounded) {
                if (!automatic) { this.jumpBuffer = this.config.PHYSICS.JUMP_BUFFER_MS / 1000; this.bufferMode = mode; }
                return false;
            }
            const jumpVelocity = Number.isFinite(velocity) ? velocity :
                (mode === 'hop' ? -640 : this.config.PHYSICS.JUMP_VELOCITY);
            if (!automatic) {
                this.jumps++;
                this.lastTakeoff = { distance: this.distance,
                    beatId: this.course.beatAt?.(this.distance)?.beatId || null,
                    playTime: this.playTime };
            }
            this.physics.setVelocityY(jumpVelocity);
            this.velocityY = jumpVelocity;
            this.grounded = false;
            this.support = null;
            this.released = mode === 'hop';
            this.automaticLaunch = automatic;
            this.jumpBuffer = 0;
            this._setAnimation('takeoff');
            this.events.push({ type: automatic ? 'surface-launch' : 'jump', tick: this.tick, time: this.playTime,
                distance: this.distance, velocityY: jumpVelocity });
            return true;
        }

        _releaseJump() {
            if (this.assisted) return;
            if (this.jumpBuffer > 0) this.bufferMode = 'hop';
            if (!this.assisted && !this.automaticLaunch && !this.grounded && this.velocityY < -640) {
                this.physics.setVelocityY(-640); this.velocityY = -640;
            }
            this.released = true;
        }

        _setAnimation(state) {
            if (this.animationState === state) return;
            this.animationState = state; this.animationTime = 0;
        }

        _stateDuration(state) {
            return this.character.stateDuration(state);
        }

        _updateAnimation(dt, landed) {
            this.animationTime += dt * 1000 * (this.animationState === 'run' ?
                Math.max(0.8, Math.min(1.45, this.gameSpeed / 6)) : 1);
            if (landed) {
                this._setAnimation('land');
                if (this.jumpBuffer > 0) this._jump(this.bufferMode, false);
                return;
            }
            if (!this.grounded) {
                if (this.animationState !== 'takeoff' || this.animationTime >= this._stateDuration('takeoff')) {
                    this._setAnimation(Math.abs(this.velocityY) < this.config.PHYSICS.APEX_SPEED ? 'apex' :
                        this.velocityY < 0 ? 'rise' : 'fall');
                }
            } else if (this.animationState !== 'land' || this.animationTime >= this._stateDuration('land')) {
                this._setAnimation('run');
            }
        }

        _applyInput(input) {
            if (!input) return;
            if (input.press || input.down) this.press(input.source || 'replay');
            if (input.release || input.up) this.release(input.source || 'replay');
        }

        step(dt = this.fixedStep, input) {
            if (Math.abs(dt - this.fixedStep) > 1e-10) throw new Error(`Texas replay step must be ${this.fixedStep}`);
            if (this.state !== 'PLAYING') return this.snapshot();
            this._applyInput(input);
            this.tick = (this.tick || 0) + 1;
            this.playTime += dt;
            if (!this._insideAdvance) this.wallTime += dt;
            this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
            this.course.update(dt, this.distance, this.playTime);
            const section = this.course.sectionAt(this.distance);
            if (section.index !== this.sectionIndex) {
                this.sectionScores.push(Math.floor(this.score - this.sectionStartScore));
                this.sectionStartScore = this.score;
                this.sectionIndex = section.index;
            }
            this.toastTime = Math.max(0, this.toastTime - dt);
            for (const type of ['magnet', 'star']) this.powers[type] = Math.max(0, this.powers[type] - dt);
            this.invulnerable = Math.max(0, this.invulnerable - dt);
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
            if (this.powers.star > 0 && this.powers.star <= 1.5 && !this.expiryWarned) this.expiryWarned = true;
            this.baseSpeed = Math.min(this.profile.MAX_SPEED,
                this.baseSpeed + this.profile.SPEED_INCREMENT * dt * 60);
            const targetSpeed = this.baseSpeed * (this.powers.star > 0 ? 1.2 : 1);
            this.gameSpeed += (targetSpeed - this.gameSpeed) * Math.min(1, dt * 5);

            this.previousDistance = this.distance; this.previousPawY = this.pawY;
            this.physics.setVelocityX(this.gameSpeed * 60);
            const wasGrounded = this.grounded, previousSupport = this.support;
            const body = this.physics.step(dt);
            this.distance = Math.min(body.x, this.course.length);
            this.score += (this.distance - this.previousDistance) * 0.035;
            this.pawY = body.pawY; this.velocityY = body.velocityY;
            this.grounded = body.grounded; this.support = body.support;
            const landed = !wasGrounded && this.grounded;
            if (landed) this._onLanding(previousSupport);
            this._updateAnimation(dt, landed);
            this._syncCharacter();
            this.course.updateRoutes?.(this.distance, this.character);
            this._updateTraversalFlags(previousSupport);
            this._triggerSurfaces();
            this._collectPickups(dt);
            this._syncCharacter();
            this._processObstacles();
            if (this.distance + EPSILON >= this.course.length) this._complete();
            return this.snapshot();
        }

        advance(deltaMs) {
            if (this.state !== 'PLAYING') return this.snapshot();
            const seconds = Math.min(this.config.PHYSICS.MAX_FRAME_TIME, Math.max(0, deltaMs / 1000));
            this.wallTime += seconds;
            this.accumulator += seconds * (this.portrait ? this.config.CAMERA.PORTRAIT_PACE : 1);
            this._insideAdvance = true;
            while (this.accumulator + 1e-10 >= this.fixedStep && this.state === 'PLAYING') {
                this.accumulator = Math.max(0, this.accumulator - this.fixedStep);
                this.step(this.fixedStep);
            }
            this._insideAdvance = false;
            return this.snapshot();
        }

        _onLanding() {
            this.events.push({ type: 'land', tick: this.tick, time: this.playTime,
                distance: this.distance, pawY: this.pawY, support: this.support });
        }

        _updateTraversalFlags(previousSupport) {
            const first = this.course.platforms[0], second = this.course.platforms[1];
            if (this.grounded && this.support === 'pipe-0' && !this.flags.firstPipeLanded) {
                this.flags.firstPipeLanded = true;
                this.events.push({ type: 'first-pipe-land', tick: this.tick, time: this.playTime, distance: this.distance });
            }
            if (this.distance > first.worldEnd && this.distance < second.worldStart && this.pawY > first.y + 1 && !this.flags.gapEntered) {
                this.flags.gapEntered = true;
                this.events.push({ type: 'gap-enter', tick: this.tick, time: this.playTime, distance: this.distance });
            }
            if (this.grounded && this.support === 'pipe-1' && !this.flags.secondPipeLanded) {
                this.flags.secondPipeLanded = true;
                this.events.push({ type: 'second-pipe-land', tick: this.tick, time: this.playTime, distance: this.distance });
            }
            if (this.flags.gapEntered && this.grounded && this.support === 'ground' && !this.flags.recoveredToGround) {
                this.flags.recoveredToGround = true;
                this.events.push({ type: 'ground-recovery', tick: this.tick, time: this.playTime, distance: this.distance });
            }
            if (previousSupport === 'pipe-0' && !this.grounded && !this.flags.gapEntered) {
                this.events.push({ type: 'pipe-takeoff', tick: this.tick, time: this.playTime, distance: this.distance });
            }
        }

        _triggerSurfaces() {
            for (const surface of this.course.surfaces) {
                const radius = surface.triggerRadius || surface.width / 2;
                if (surface.used || Math.abs(surface.worldX - this.distance) >= radius || !this.grounded) continue;
                surface.used = true;
                this._jump('full', true, surface.velocity);
                if (surface.kind === 'pipeline') this.flags.pipelineLaunched = true;
                if (surface.photo) this.flags.finishSpringLaunched = true;
            }
        }

        _screenBounds() {
            const bounds = this.character.getBounds();
            bounds.x += this.config.CHARACTER.X_POSITION - this.character.x;
            return bounds;
        }

        _collectPickups(dt) {
            const hadStar = this.powers.star > 0;
            this.runtime.Game.prototype.collectPickups.call(this, this._screenBounds(), dt);
            if (!hadStar && this.powers.star > 0) {
                this.flags.starCollected = true;
                this.events.push({ type: 'star', tick: this.tick, time: this.playTime, distance: this.distance });
            }
        }

        _processObstacles() {
            if (this.disableObstacles) return;
            const bounds = this._screenBounds();
            for (const obstacle of this.course.obstacles) {
                if (obstacle.hit || obstacle.passed) continue;
                const box = this.course.bounds(obstacle, this.distance);
                if (box.x + box.width < bounds.x) {
                    obstacle.passed = true; this.score += 40;
                    if (obstacle.tutorial) this.firstCleared = true;
                    if (this.course.version === 3) this.addFlow('Clean clear');
                    continue;
                }
                if (obstacle.active !== false && this.runtime.Collision.checkCollision(bounds, box)) {
                    const smashes = this.smashes;
                    this.hitObstacle(obstacle);
                    if (this.smashes > smashes) this.events.push({ type: 'smash', tick: this.tick,
                        time: this.playTime, distance: this.distance, obstacle: obstacle.type });
                }
            }
        }

        _complete() {
            if (this.state !== 'PLAYING') return;
            this.state = 'COMPLETE'; this.flags.finished = true;
            this.physics.setVelocityX(0);
            this.physics.setVelocityY(0);
            this.score += 500;
            this.sectionScores.push(Math.floor(this.score - this.sectionStartScore));
            const frame = this.runtime.Character.frameAt(this.character.asset, this.animationState, this.animationTime);
            this.finish = Object.freeze({ assetId: this.character.asset.assetId,
                petLabel: this.character.asset.displayName || this.character.asset.name,
                state: this.animationState,
                clip: this.character.asset.states[this.animationState].animation,
                frame, pawY: this.pawY,
                height: Math.max(0, this.config.GROUND.Y_POSITION - this.pawY),
                distance: this.course.length, time: this.playTime, seconds: this.wallTime || this.playTime,
                integration: this.integration, engine: this.physics.engine });
            this.result = Object.freeze({ version: this.course.version,
                control: this.assisted ? 'fixed' : 'variable',
                souvenirs: this.souvenirs,
                sections: this.sectionScores.slice(),
                stars: 1 + Number(this.treats >= Math.ceil(this.course.totalTreats * 0.6)) + Number(this.damage === 0),
                score: Math.floor(this.score), time: this.playTime, wallTime: this.wallTime,
                proudMoment: this.runtime.Game.prototype.proudMoment.call(this) });
            this.events.push({ type: 'finish', tick: this.tick, time: this.playTime,
                distance: this.course.length, pawY: this.pawY, frame });
        }

        _syncCharacter() {
            this.character.x = this.distance;
            this.character.previousY = this.previousPawY;
            this.character.y = this.pawY;
            this.character.groundY = this.support && this.support.startsWith('pipe-') ?
                this.course.platforms[Number(this.support.slice(-1))].y : this.config.GROUND.Y_POSITION;
            this.character.velocityY = this.velocityY;
            this.character.isJumping = !this.grounded;
            this.character.animationState = this.animationState;
            this.character.animationTime = this.animationTime;
            this.character.released = this.released;
            this.character.automaticLaunch = this.automaticLaunch;
        }

        snapshot() {
            const frame = this.runtime.Character.frameAt(this.character.asset, this.animationState, this.animationTime);
            return {
                engine: this.physics.engine,
                integration: this.integration,
                arcadeWorld: clone(this.physics.arcadeWorld),
                state: this.state,
                tick: this.tick || 0,
                distance: this.distance,
                x: this.distance,
                pawY: this.pawY,
                height: Math.max(0, this.config.GROUND.Y_POSITION - this.pawY),
                velocityY: this.velocityY,
                grounded: this.grounded,
                support: this.support?.startsWith('pipe-') ? 'pipeline' : this.support,
                supportSegment: this.support?.startsWith('pipe-') ? Number(this.support.slice(-1)) : null,
                animationState: this.animationState,
                animationTime: this.animationTime,
                animationFrame: frame,
                starRemaining: this.powers.star,
                baseSpeed: this.baseSpeed,
                gameSpeed: this.gameSpeed,
                playTime: this.playTime,
                wallTime: this.wallTime,
                score: Math.floor(this.score),
                treats: this.treats,
                souvenirs: this.souvenirs,
                smashes: this.smashes,
                hearts: this.hearts,
                damage: this.damage,
                surfaces: this.course.surfaces.map(surface => ({ kind: surface.kind, used: surface.used,
                    worldX: surface.worldX, velocity: surface.velocity })),
                flags: { ...this.flags },
                finish: this.finish,
                result: this.result || null,
                events: this.events.slice()
            };
        }

        destroy() { this.physics.destroy(); }
    }

    return {
        FIXED_STEP,
        ArcadeCompatibleBody,
        TexasSlice,
        createSlice(options) { return new TexasSlice(options); }
    };
});
