# Barkour engine evaluation

## Current architecture

Barkour does not currently use a game engine. It has a custom Canvas 2D renderer, a fixed 120 Hz simulation stepped from `requestAnimationFrame`, hand-authored gravity and collision, procedural course art, DOM-based menus/HUD, Web Audio, and local browser storage.

That architecture is still appropriate for the current web-polish phase: the game is small, deterministic, well tested, and its course manifests are already independent from most drawing code. An engine migration now would replace working systems without automatically improving the art direction or game feel.

## Best-fit options

### Phaser 4 + Arcade Physics + Capacitor — recommended migration path

Phaser is the closest match for this 2D auto-runner. Its scene graph, cameras, sprite animation, input, asset loading, and lightweight Arcade Physics cover the systems Barkour currently owns by hand. Arcade Physics intentionally targets simple platformers and uses rectangle/circle bodies, which matches Barkour's canonical body contract. Capacitor can later package the web build for iOS and Android while preserving the JavaScript game and allowing native APIs where required.

This is the lowest-risk way to keep one gameplay implementation across web and mobile. It is still a migration, not a dependency swap: rendering, input, physics integration, audio lifecycle, and screenshot composition would need staged replacement.

### PixiJS — strong renderer, incomplete game-engine answer

PixiJS would materially improve GPU-accelerated rendering, scene organization, filters, and batching. It does not replace the game's physics and gameplay architecture, so Barkour would still own collision, deterministic stepping, scene flow, and mobile packaging. Choose PixiJS only if visual throughput becomes the main bottleneck while the custom simulation remains desirable.

### Godot — strongest native-first rewrite, wrong fit for the current phase

Godot can export to Web, iOS, and Android and provides a complete editor and 2D engine. It would require rewriting the current JavaScript/DOM application and rebuilding the browser shell, persistence, tests, and finish-photo pipeline. It becomes attractive if the product later prioritizes a native-first production workflow, editor-authored levels, or substantially richer 2D mechanics over continuity with the current web code.

## Recommendation

Do not migrate the shipping web game during the current quality pass. Keep the deterministic course data and gameplay tests, and prepare a bounded Phaser vertical-slice spike when the next mechanic is stable:

1. Separate the simulation state from Canvas drawing and DOM UI behind small adapters.
2. Rebuild one Texas section in Phaser using the existing pet atlases and course manifest.
3. Replay the same input history through both implementations and compare timing, collisions, finish poses, frame rate, memory, and touch latency.
4. Wrap only the successful spike in Capacitor and test on physical iOS and Android devices.
5. Migrate the remaining trails only if the spike improves iteration speed or mobile reliability without changing gameplay feel.

## Official references

- [Phaser Arcade Physics](https://docs.phaser.io/phaser/concepts/physics/arcade)
- [Capacitor documentation](https://capacitorjs.com/docs)
- [PixiJS renderer guide](https://pixijs.com/8.x/guides/components/renderers)
- [Godot export documentation](https://docs.godotengine.org/en/stable/tutorials/export/)
