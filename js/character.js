// World position is the shared paw/root pivot, never the changing opaque silhouette.
// The fallbacks keep isolated legacy test harnesses readable; index.html loads the
// manifest first, so production always uses the declared canonical contract.
const characterContract = () => typeof EQUAL_PET_GAMEPLAY_BODY !== 'undefined' ? EQUAL_PET_GAMEPLAY_BODY : {
    frameSize: { w: 512, h: 512 }, pawRoot: { x: 256, y: 456 }, bounds: { x: 150, y: 210, w: 220, h: 230 }
};
const characterPresentation = asset => typeof PetManifest !== 'undefined' ? PetManifest.presentationFor(asset) : asset;
const normalizeCharacterAsset = (asset, fallback) => typeof PetManifest !== 'undefined' ? PetManifest.normalize(asset, fallback) : asset;
class Character {
    constructor(asset, x, groundY = CONFIG.GROUND.Y_POSITION) {
        const buddy = typeof CHARACTER_ASSETS !== 'undefined' ? CHARACTER_ASSETS.find(pack => pack.assetId === 'buddy') : asset;
        this.asset = normalizeCharacterAsset(asset, buddy);
        if (!this.asset) throw new Error('No valid pet presentation asset');
        this.x = x;
        this.groundY = groundY;
        this.size = CONFIG.CHARACTER.DISPLAY_SIZE;
        this.motionEnabled = true;
        this.body = Character.bodies().equal;
        this.createMotion();
        this.reset();
    }

    // How this dog is built (js/dog-body.js). Without that file every dog has the one
    // equal body, which leaps the instant it is asked to.
    static bodies() { return typeof DOG_BODIES !== 'undefined' ? DOG_BODIES : { equal: { id: 'equal', trunk: 1, leg: 1, mass: 1, fixed: true } }; }
    setBody(body) { this.body = body || Character.bodies().equal; }
    // 0 the moment a leap lands, back to 1 after about a stride of running.
    get momentum() { return this.body.fixed ? 1 : DogBody.momentum(this.body, this.sinceLanding); }

    // Presentation only, and absent in isolated harnesses: the painted dog on its skeleton
    // (js/dog-stage.js), and the sprite motion (js/dog-motion.js) it falls back to.
    createMotion() {
        this.motion = typeof DogMotion !== 'undefined' ? new DogMotion(this.asset, this.size) : null;
        this.runner = typeof DogRunner !== 'undefined' ? DogRunner.for(this.asset, this.size) : null;
    }
    // The art to paint this dog with, or null when it has to be drawn from sprites.
    get shell() { return this.runner ? DogStage.shellFor(this.asset) : null; }

    // Move the painted dog's body along with the physics. Called once per step by the game,
    // which knows the trail; `floorAt(d)` is the height of the ground at distance d.
    follow(dt, distance, speed, floorAt) {
        if (!this.runner) return;
        const paws = this.runner.step(dt, this, distance, speed, floorAt);
        if (this.reducedMotion || !this.shell) return;
        for (const paw of paws) if (this.dust.length <= 8) this.dust.push({ x: this.x + paw.x, y: paw.y - 2, life: .16, small: true });
    }

    setAsset(asset) {
        // Invalid presentation metadata is a cosmetic failure, never a gameplay
        // failure. Game selects a known Buddy fallback before reaching here.
        this.asset = normalizeCharacterAsset(asset, this.asset);
        this.createMotion();
        this.reset();
    }

    setState(state) {
        if (this.animationState === state) return;
        this.animationState = state;
        this.animationTime = 0;
    }

    stateDuration(state) {
        const definition = this.asset.states[state];
        const clip = this.asset.animations[definition.animation];
        return definition.frames.reduce((sum, frame) => sum + clip.durationsMs[frame], 0);
    }

    jump(mode = 'full') {
        // A late press just before touching down is consumed on contact.
        if (this.isJumping) {
            this.jumpBuffer = CONFIG.PHYSICS.JUMP_BUFFER_MS / 1000;
            this.bufferMode = mode;
            return;
        }
        if (this.planting > 0) return;
        // The dog first gathers itself over its paws. Whole physics steps, so every frame rate agrees.
        const step = CONFIG.PHYSICS.FIXED_STEP, ticks = this.body.fixed ? 0 : Math.round(DogBody.plantTime(this.body, this.momentum) / step);
        this.jumpBuffer = 0;
        if (ticks > 0) { this.planting = this.plantTime = ticks * step; this.plantMode = mode; }
        else this.leap(mode);
    }

    // Leave the ground now.
    leap(mode = this.plantMode) {
        const power = this.body.fixed ? 1 : DogBody.leap(this.body, this.momentum);
        this.planting = 0;
        this.velocityY = mode === 'hop' ? -640 : CONFIG.PHYSICS.JUMP_VELOCITY * power;
        this.released = mode === 'hop'; this.automaticLaunch = false;
        this.isJumping = true;
        this.jumpBuffer = 0;
        this.setState('takeoff');
        if (this.motion) this.motion.pendingTakeoff = true;
    }

    // A ramp, mushroom or other launcher throws the dog. It needs no push of its own, and
    // every dog gets the same flight, because the ledges ahead were built for that arc.
    launch(velocity) {
        this.leap('full');
        this.velocityY = velocity; this.automaticLaunch = true;
    }

    releaseJump() {
        if (this.jumpBuffer > 0) this.bufferMode = 'hop';
        if (!this.automaticLaunch && this.isJumping && this.velocityY < -640) this.velocityY = -640;
        this.released = true;
    }

    // Presentation reactions never alter the shared collision body or physics.
    react(kind) {
        this.reaction = kind;
        this.reactionTime = { bump: .30, impact: .16, compress: .12, launch: .15, finish: 1.2 }[kind] || .18;
        this.motion?.react(kind);
        this.runner?.rig.react(kind);
    }

    update(dt, gameSpeed = 0) {
        this.reactionTime = Math.max(0, (this.reactionTime || 0) - dt);
        this.previousY = this.y;
        this.animationTime += dt * 1000 * (this.animationState === 'run'
            ? Math.max(0.8, Math.min(1.65, gameSpeed / 6 * (this.powered ? 1.12 : 1))) : 1);
        this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
        this.sinceLanding += dt;
        if (this.planting > 0 && (this.planting -= dt) < 1e-6) this.leap();
        this.dust = this.dust.filter(particle => {
            particle.life -= dt;
            particle.x -= gameSpeed * 60 * dt * 0.6;
            particle.y -= dt * 15;
            return particle.life > 0;
        });

        if (this.isJumping) {
            const previousVelocity = this.velocityY;
            this.velocityY = Math.min(CONFIG.PHYSICS.MAX_FALL_SPEED,
                this.velocityY + CONFIG.PHYSICS.GRAVITY * dt);
            this.y += (previousVelocity + this.velocityY) * 0.5 * dt;

            if (this.y >= this.groundY) {
                const impact = this.velocityY;
                this.y = this.groundY;
                this.velocityY = 0;
                this.isJumping = false; this.sinceLanding = 0;
                this.setState('land');
                if (this.motion) this.motion.land(impact);
                const heavy = this.motion && impact > 1100 ? [-46, 52] : [];
                this.dust = (this.reducedMotion ? [] : [-28, 10, 36, ...heavy]).map(offset => ({
                    x: this.x + offset, y: this.groundY - 3, life: 0.28
                }));
                if (this.jumpBuffer > 0) this.jump(this.bufferMode);
            } else if (this.animationState !== 'takeoff' ||
                       this.animationTime >= this.stateDuration('takeoff')) {
                this.setState(Math.abs(this.velocityY) < CONFIG.PHYSICS.APEX_SPEED
                    ? 'apex' : this.velocityY < 0 ? 'rise' : 'fall');
            }
        } else if (this.animationState !== 'land' ||
                   this.animationTime >= this.stateDuration('land')) {
            this.setState(gameSpeed > 0 ? 'run' : 'idle');
        }
        if (this.motion) {
            if (this.isJumping && !this.motion.airborne && !this.motion.pendingTakeoff) this.motion.takeoff(this.velocityY, true);
            this.motion.step(dt, this, gameSpeed * 60);
            const painted = Boolean(this.shell);
            for (const event of this.motion.drainEvents()) {
                // Paw strikes kick up a little of the trail; reduced effects keep it still.
                if (painted || event.type !== 'footfall' || this.reducedMotion || this.dust.length > 8) continue;
                const s = this.size / 512;
                for (const fx of event.xs) this.dust.push({ x: this.x + (fx - 256) * s, y: this.groundY - 2, life: 0.16, small: true });
            }
        }
    }

    static frameAt(asset, state, elapsed) {
        const definition = asset.states[state];
        const clip = asset.animations[definition.animation];
        const duration = definition.frames.reduce((sum, index) => sum + clip.durationsMs[index], 0);
        let time = definition.loop ? elapsed % duration : Math.min(elapsed, duration - 0.001);
        for (const frame of definition.frames) {
            if (time < clip.durationsMs[frame]) return frame;
            time -= clip.durationsMs[frame];
        }
        return definition.frames[definition.frames.length - 1];
    }

    static drawPose(ctx, asset, state, elapsed, x, y, size) {
        const clip = asset.animations[asset.states[state].animation];
        const frame = Character.frameAt(asset, state, elapsed);
        Character.drawFrame(ctx, asset, clip, frame, x, y, size);
    }

    // A dog standing about: painted if it can be, otherwise from its idle sprites.
    static drawIdle(ctx, asset, elapsed, x, y, size) {
        const shell = typeof DogStage !== 'undefined' ? DogStage.shellFor(asset) : null;
        if (!shell || !DogShell.draw(ctx, shell, DogStage.idle(asset, elapsed), x, y, size)) Character.drawPose(ctx, asset, 'idle', elapsed, x, y, size);
    }
    // A pose kept in a finish photo. False when it cannot be drawn.
    static drawSaved(ctx, asset, saved, x, y, size) {
        const shell = saved && typeof DogStage !== 'undefined' ? DogStage.shellFor(asset) : null;
        return Boolean(shell) && DogShell.draw(ctx, shell, DogStage.unpack(saved), x, y, size);
    }

    static drawFrame(ctx, asset, clip, frame, x, y, size, motion = null) {
        const { w, h } = asset.frameSize;
        const presentation = characterPresentation(asset);
        const sourceScale = size / w;
        const scale = sourceScale * presentation.presentation.scale;
        const pawRoot = asset.pawRoot || presentation.pawRoot;
        const baselineOffset = presentation.presentation.baselineOffset * sourceScale;
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        const sheetScale = clip.sheetScale || 1;
        if (motion) {
            // Root at the paws: squash/stretch about the ground point, pitch about the body.
            const drawScale = scale * (motion.clipScale || 1);
            ctx.translate(x + motion.dx, y + motion.dy + baselineOffset);
            if (motion.rotation) { ctx.translate(motion.pivotX, motion.pivotY); ctx.rotate(motion.rotation); ctx.translate(-motion.pivotX, -motion.pivotY); }
            ctx.scale(motion.sx || 1, motion.sy || 1);
            ctx.drawImage(clip.image, (frame % clip.columns) * w * sheetScale,
                Math.floor(frame / clip.columns) * h * sheetScale, w * sheetScale, h * sheetScale,
                -pawRoot.x * drawScale, -pawRoot.y * drawScale, w * drawScale, h * drawScale);
            ctx.restore();
            return;
        }
        ctx.drawImage(clip.image, (frame % clip.columns) * w * sheetScale,
            Math.floor(frame / clip.columns) * h * sheetScale, w * sheetScale, h * sheetScale,
            x - pawRoot.x * scale, y - pawRoot.y * scale + baselineOffset, w * scale, h * scale);
        // Preserve the original expression; facial attachments failed visual review.
        ctx.restore();
    }

    draw(ctx, alpha = 1) {
        const y = this.previousY + (this.y - this.previousY) * alpha;
        const height = Math.max(0, this.groundY - y);
        const proximity = Math.max(0.25, 1 - height / 280);
        const shell = this.shell, pose = shell ? null : this.currentPose(y), long = Character.drawnLength(this.asset);
        ctx.save();
        ctx.fillStyle = `rgba(35, 38, 25, ${0.2 * proximity})`;
        ctx.save();
        if (shell) { // a shadow ends where the trail does
            const [back, ahead] = this.runner.brink.map(reach => Math.min(reach, 300));
            ctx.beginPath(); ctx.rect(this.x - back, this.groundY - 200, back + ahead, 400); ctx.clip();
        }
        ctx.beginPath();
        ctx.ellipse(this.x + 5 + (pose?.dx || 0), this.groundY + 3, 57 * long * proximity, 7 * proximity, shell ? this.runner.tilt : 0, 0, Math.PI * 2);
        ctx.fill(); ctx.restore();
        for (const particle of this.dust) {
            ctx.fillStyle = this.terrainColor || '#B39A7188';
            ctx.beginPath();
            if (particle.small) ctx.ellipse(particle.x, particle.y, 4 + 30 * (.16 - particle.life), 2.5, 0, 0, Math.PI * 2);
            else ctx.ellipse(particle.x, particle.y, 12 * (1 - particle.life), 5, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
        if (shell && DogShell.draw(ctx, shell, this.runner.pose, this.x, y, this.size)) return;
        if (pose) {
            Character.drawFrame(ctx, this.asset, this.asset.animations[pose.clip], pose.frame, this.x, y, this.size, pose);
            return;
        }
        let state = this.animationState, elapsed = this.animationTime;
        if (this.reactionTime > 0) {
            if (this.reaction === 'compress' || this.reaction === 'bump') { state = 'land'; elapsed = 65; }
            else if (this.reaction === 'launch') { state = 'takeoff'; elapsed = 65; }
            else if (this.reaction === 'impact' && !this.isJumping) { state = 'run'; elapsed = 100; }
            else if (this.reaction === 'finish') { state = 'idle'; elapsed = (1.2 - this.reactionTime) * 1000; }
        }
        Character.drawPose(ctx, this.asset, state, elapsed, this.x, y, this.size);
    }

    // The pose the motion layer would draw at render-interpolated height y, or null
    // when it is disabled (legacy presentation).
    currentPose(y = this.y) {
        if (!this.motion || !this.motionEnabled) return null;
        return this.motion.pose(this.x, y, this.groundY, this.asset);
    }

    getBounds() {
        // Collision and reach come from the dog's build (js/dog-body.js), never from the
        // art. No visual scale, crop, ears, tail, or fluff can alter physics.
        const body = characterContract(), scale = this.size / body.frameSize.w;
        const box = this.body.fixed ? body.bounds : DogBody.bounds(this.body, body.bounds);
        return {
            x: this.x + (box.x - body.pawRoot.x) * scale,
            y: this.y + (box.y - body.pawRoot.y) * scale,
            width: box.w * scale,
            height: box.h * scale
        };
    }

    getVisualBounds() {
        const presentation = characterPresentation(this.asset);
        const sourceScale = this.size / this.asset.frameSize.w;
        const scale = sourceScale * presentation.presentation.scale;
        const root = this.asset.pawRoot || presentation.pawRoot;
        const bounds = presentation.visualBounds;
        return {
            x: this.x + (bounds.x - root.x) * scale,
            y: this.y + (bounds.y - root.y) * scale + presentation.presentation.baselineOffset * sourceScale,
            width: bounds.w * scale,
            height: bounds.h * scale
        };
    }

    // The bubble a shield or Super Paws puts around the dog, wide enough for a long one.
    getBubble() {
        const focus = this.getFocusPoint();
        return this.shell ? { x: this.x + 4, y: this.y - 86, rx: 112 * Character.drawnLength(this.asset), ry: 92 } : { x: focus.x + 6, y: focus.y - 5, rx: 105, ry: 76 };
    }
    // How much longer than the sprites the painted dog looks, for what is drawn around it.
    static drawnLength(asset) { return typeof DogStage !== 'undefined' && DogStage.shellFor(asset) ? 1 + .6 * (DogBody.of(asset.assetId).trunk - 1) : 1; }

    getFocusPoint() {
        const presentation = characterPresentation(this.asset);
        const sourceScale = this.size / this.asset.frameSize.w;
        const scale = sourceScale * presentation.presentation.scale;
        const root = this.asset.pawRoot || presentation.pawRoot;
        return { x: this.x + (presentation.focusPoint.x - root.x) * scale,
            y: this.y + (presentation.focusPoint.y - root.y) * scale + presentation.presentation.baselineOffset * sourceScale };
    }

    reset() {
        this.y = this.groundY;
        this.previousY = this.y;
        this.velocityY = 0;
        this.isJumping = false;
        this.jumpBuffer = 0; this.bufferMode = 'full'; this.released = false;
        this.planting = 0; this.plantTime = 0; this.plantMode = 'full'; this.sinceLanding = Infinity;
        this.reaction = ''; this.reactionTime = 0; this.powered = false;
        this.animationState = 'idle';
        this.animationTime = 0;
        this.dust = [];
        this.motion?.reset(); this.runner?.reset();
    }
}
