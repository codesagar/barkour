/* Real Phaser Arcade Physics boundary for the Texas slice. */
(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (root) root.BarkourPhaserArcade = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    const WORLD_CONFIG = Object.freeze({
        gravity: Object.freeze({ x: 0, y: 1650 }),
        fps: 120,
        fixedStep: true,
        customUpdate: true
    });

    class PhaserArcadeBodyAdapter {
        constructor(scene, options = {}) {
            if (!scene?.physics?.world || !scene?.physics?.add) {
                throw new Error('BarkourPhaserArcade.create requires a Scene with Arcade Physics');
            }
            this.scene = scene;
            this.world = scene.physics.world;
            this.factory = scene.physics.add;
            this.engine = 'phaser-arcade';
            this.integration = options.integration || 'compensated';
            this.body = null;
            this.supportBodies = [];
            this.collider = null;
            this.world.fixedStep = true;
            this.world.setFPS(120);
            this.world.gravity.set(0, 1650);
            // The slice owns its 120 Hz accumulator. Remove the Scene update hook
            // even if customUpdate was already supplied in the Game config.
            scene.physics.disableUpdate?.();
            this.arcadeWorld = {
                fixedStep: this.world.fixedStep,
                fps: this.world.fps,
                customUpdate: true,
                gravity: { x: this.world.gravity.x, y: this.world.gravity.y },
                manualStep: true,
                phaserVersion: typeof Phaser !== 'undefined' ? Phaser.VERSION : null
            };
        }

        static worldConfig() {
            return { gravity: { ...WORLD_CONFIG.gravity }, fps: WORLD_CONFIG.fps,
                fixedStep: WORLD_CONFIG.fixedStep, customUpdate: WORLD_CONFIG.customUpdate };
        }

        configure(config) {
            this._clearBodies();
            this.config = config;
            this.integration = config.integration || this.integration;
            this.platforms = config.platforms || [];
            const contract = config.body;
            const scale = config.displaySize / contract.frameSize.w;
            const box = contract.bounds;
            this.bodyWidth = box.w * scale;
            this.bodyHeight = box.h * scale;
            this.bodyLeftFromPaw = (box.x - contract.pawRoot.x) * scale;
            // Production support geometry is paw-root based. Its canonical AABB
            // ends 7 px above the root at display scale, so the physics-only body
            // is shifted down to put its bottom on the authored support y.
            this.supportCompatibilityOffset = -((box.y + box.h - contract.pawRoot.y) * scale);
            this.body = this.factory.body(config.startX + this.bodyLeftFromPaw,
                config.startY - this.bodyHeight, this.bodyWidth, this.bodyHeight);
            this.body.setMaxVelocity(Number.MAX_SAFE_INTEGER, config.maxFallSpeed);
            this.body.setAllowGravity(this.integration === 'native');
            this.body.pushable = false;
            this.body.immovable = false;

            const ground = this.factory.staticBody(-1000, config.groundY,
                config.courseLength + 3000, 800);
            ground._barkourSupport = { id: 'ground', y: config.groundY,
                worldStart: -1000, worldEnd: config.courseLength + 2000 };
            this._makeOneWay(ground);
            this.supportBodies.push(ground);
            for (const platform of this.platforms) {
                const support = this.factory.staticBody(platform.worldStart, platform.y,
                    platform.worldEnd - platform.worldStart, 400);
                support._barkourSupport = { ...platform, id: `pipe-${platform.segmentIndex}` };
                this._makeOneWay(support);
                this.supportBodies.push(support);
            }
            this.collider = this.factory.collider(this.body, this.supportBodies, null,
                this._allowSupportCollision, this);
            this.grounded = true;
            this.support = 'ground';
            this.body.velocity.set(0, 0);
            this.body.prev.copy(this.body.position);
            this.body.prevFrame.copy(this.body.position);
            return this;
        }

        _makeOneWay(body) {
            body.checkCollision.up = true;
            body.checkCollision.down = false;
            body.checkCollision.left = false;
            body.checkCollision.right = false;
        }

        _allowSupportCollision(dynamic, support) {
            const staticBody = dynamic === this.body ? support : dynamic;
            const data = staticBody._barkourSupport;
            if (!data || this.body.velocity.y < 0) return false;
            const pawX = this._pawX();
            if (pawX < data.worldStart - 1e-7 || pawX > data.worldEnd + 1e-7) return false;
            const previousBottom = this.body.prev.y + this.body.height;
            return previousBottom <= data.y + Math.max(2, Math.abs(this.body._dy || 0) + 0.5);
        }

        _pawX() { return this.body.position.x - this.bodyLeftFromPaw; }
        _pawY() { return this.body.position.y + this.body.height; }

        _supportAt(x, pawY) {
            const platform = this.platforms.find(item => x >= item.worldStart && x <= item.worldEnd && pawY <= item.y + 12);
            return platform ? { id: `pipe-${platform.segmentIndex}`, y: platform.y } :
                { id: 'ground', y: this.config.groundY };
        }

        setVelocityX(value) { this.body.setVelocityX(value); }
        setVelocityY(value) {
            this.body.setVelocityY(value);
            this.grounded = false;
            this.support = null;
        }

        step(dt) {
            const predictedX = this._pawX() + this.body.velocity.x * dt;
            if (this.grounded) {
                const nextSupport = this._supportAt(predictedX, this._pawY());
                if (nextSupport.id !== this.support || Math.abs(nextSupport.y - this._pawY()) > 0.01) {
                    this.grounded = false; this.support = null;
                }
            }

            this.body.resetFlags(true);
            let endpointVelocity = this.body.velocity.y;
            if (this.integration === 'compensated') {
                this.body.setAllowGravity(false);
                if (!this.grounded) {
                    const startVelocity = this.body.velocity.y;
                    endpointVelocity = Math.min(this.config.maxFallSpeed,
                        startVelocity + this.config.gravity * dt);
                    this.body.setVelocityY((startVelocity + endpointVelocity) * 0.5);
                } else this.body.setVelocityY(0);
            } else {
                this.body.setAllowGravity(true);
            }

            this.world.step(dt);
            const pawX = this._pawX(), pawY = this._pawY();
            if (this.body.blocked.down) {
                const landed = this._supportAt(pawX, pawY);
                this.grounded = true; this.support = landed.id;
                this.body.setVelocityY(0);
            } else if (this.integration === 'compensated' && !this.grounded) {
                this.body.setVelocityY(endpointVelocity);
            }
            return this.state();
        }

        state() {
            return { x: this._pawX(), pawY: this._pawY(), velocityX: this.body.velocity.x,
                velocityY: this.body.velocity.y, grounded: this.grounded, support: this.support };
        }

        _clearBodies() {
            if (this.collider) { this.collider.destroy(); this.collider = null; }
            if (this.body) { this.world.remove(this.body); this.body.destroy?.(); this.body = null; }
            for (const body of this.supportBodies) { this.world.remove(body); body.destroy?.(); }
            this.supportBodies.length = 0;
        }

        destroy() { this._clearBodies(); }
    }

    return {
        VERSION: 'phaser-4.2.1-arcade-spike-v1',
        WORLD_CONFIG,
        PhaserArcadeBodyAdapter,
        worldConfig: PhaserArcadeBodyAdapter.worldConfig,
        create(scene, options) { return new PhaserArcadeBodyAdapter(scene, options); }
    };
});
