# Phaser Texas spike references

Research date: 2026-09-18. This note supports the bounded Texas Suntrail experiment only. It does not change the production engine decision or imply physical-device validation.

## Repository contract

The product is a local-first Canvas 2D game with DOM UI, Web Audio, local storage, and a deterministic 120 Hz simulation. The spike must preserve that contract at its boundary and leave the shipping files playable. The relevant Texas manifest is in `js/tracks.js` (`texas`, version 3): the `bridge-run` beat starts at nominal 38 s, launches from a `pipeline` surface at `launchVelocity: -840`, uses top `y: 430`, and has two support segments `[.6, 2.25]` and `[2.65, 4.3]`. The missing interval is therefore intentional gameplay geometry. The finale is the `golden-arch` beat at nominal 55 s, and the course compiler adds a `photo` spring before the finish.

The canonical physics values are in `js/config.js`: fixed step `1/120` s, gravity `1650 px/s²`, full jump velocity `-960 px/s`, maximum fall speed `1400 px/s`, and ground `y=600`. The documented full leap is about 279 px high and 1.16 s airborne; an immediate release clamps upward velocity to `-640`. Automatic surface launch is `-1120` for ordinary springs, while the Texas pipeline surface is `-840`. Character rendering is a 512×512 frame contract at display size 224, with shared paw root `(256,456)` and equal gameplay body `(150,210,220,230)` relative to that frame. Buddy and Neet use authored atlas frame order and per-frame durations from `js/character-assets.js`; the selected dog and exact frame/height must survive finish capture.

The existing tests are the gameplay specification for the spike. In particular, `tests/game.test.cjs` covers Texas elevated support, the real gap, safe ground fallback, finish spring height, selected-runner-only finish photos, and both equal-pet identities. Parity should report measured values for apex, airtime, pipeline landing, gap landing/recovery, finish crossing height, distance, and finish time; avoid a broad tolerance that hides a discrete collision or timing change.

## Phaser version and official behavior

As of the research date, the latest stable Phaser release is **4.2.1 (Giedi)**. The official download page lists 4.2.1 as latest: <https://phaser.io/download>. The official npm package page reports package version 4.2.1 and documents installation with `npm install phaser`: <https://www.npmjs.com/package/phaser>. Phaser 4 launched in April 2026; the official v4 release archive records 4.2.1 on 9 July 2026: <https://phaser.io/download/phaser4>. The repository's `ENGINE_EVALUATION.md` predates that release and says “Phaser 4 + Arcade Physics” as a recommendation; the spike should pin the exact version rather than use a floating dependency.

Arcade Physics remains the appropriate first experiment. Official documentation describes it as fast AABB/circle collision suitable for 2D games, while warning that projection-based separation is less stable for multiple resting bodies: <https://docs.phaser.io/api-documentation/class/physics-arcade-arcadephysics>. Texas has a single player body, static ground/pipe rectangles, and discrete launch surfaces, so this limitation is testable before considering Matter.

The Arcade world supports fixed-step simulation. `fixedStep` defaults to true; `fps` controls the fixed physics rate; `World.setFPS(framerate)` sets it independently of render frequency and is documented as enabling a deterministic fixed update; `World.step(delta)` advances by seconds and `World.singleStep()` advances one step: <https://docs.phaser.io/api-documentation/class/physics-arcade-world>. Configure `fps: 120` and `fixedStep: true` for the experiment, then compare results with the custom engine at exactly 1/120 s.

Phaser also supports manual world updates. The official Arcade guide says `customUpdate` requires the caller to run `world.update(time, delta)` and exposes `world.step(delta)`/`singleStep()` for explicit stepping: <https://docs.phaser.io/phaser/concepts/physics/arcade>. The documented Scene ordering is: Scene `update` event updates Arcade bodies/colliders, then `scene.update`, then `postupdate` and render. That ordering matters: if the spike owns a replay accumulator, disable the automatic Arcade update and call one physics step per replay tick; otherwise the engine can advance once in the scene loop and again in the adapter. Record input before the physics call, apply collisions/launches during the step, and render from the post-step state with interpolation only for presentation.

Arcade bodies are axis-aligned rectangles or circles, and static bodies are intended for fixed level geometry. Phaser's official v4 body documentation confirms that body size and offset are explicit: <https://docs.phaser.io/phaser-editor/v4/scene-editor/arcade-physics/arcade-physics-properties>. Set the player body from the Barkour equal-pet contract rather than from opaque sprite bounds. A sprite's texture origin is a rendering concern; use a 0.5/0.5 or explicit origin plus the paw-root offset so the world pivot remains `(x, y=groundY)` for both dogs. Do not independently resize frames: existing production code intentionally preserves authored proportions and frame timing.

The official v4 package page reports a full minified build around 1.29 MB raw and 345 KB gzip, while the Arcade-only build is around 1.18 MB raw and 313 KB gzip: <https://www.npmjs.com/package/phaser>. Treat those as package-level reference figures, not the finished spike bundle. Measure the actual generated JavaScript, atlas files, and compressed transfer size in the report.

## Capacitor later, not in this spike

Capacitor's official documentation describes a web-focused native runtime for iOS and Android and says it can be added to an existing modern JavaScript project: <https://capacitorjs.com/docs>. The official homepage's setup is `npm install @capacitor/cli @capacitor/core`, `npx cap init`, then platform packages `@capacitor/ios` and `@capacitor/android` followed by `npx cap add ios` and `npx cap add android`: <https://capacitorjs.com/>.

The spike structure is wrap-friendly if it keeps asset URLs local, avoids assumptions about DOM viewport dimensions, routes storage/audio/fullscreen through adapters, and has one web entry point with a build output directory. A later wrapper still requires native platform projects, signing/provisioning, iOS/Android build tooling, app lifecycle handling, safe-area/viewport checks, and real-device touch/audio/performance tests. Capacitor's “works in the browser” positioning is not evidence that a 120 Hz game loop or touch latency is acceptable on a particular phone. No physical-device claim is made here.

## Risks and accessibility implications

The main migration risk is behavioral drift at the simulation boundary: Arcade collision resolution, launch ordering, world-step accumulator behavior, and sprite origin/body offsets can change gap recovery, landing frames, and finish height even when the scene looks right. A 120 Hz Arcade setting also costs more physics work than its default 60 Hz; the report must measure actual frame rate and missed-step behavior on the inspected desktop and browser phone layout. Texture memory is dominated by decoded dog atlases (the production notes say about 22 MiB before browser/GPU copies), so Phaser's texture cache and duplicate atlas uploads need measurement.

Keyboard, pointer, and touch should enter the same input adapter and retain press/release semantics: press starts a full leap immediately, release clamps to the hop, and multiple held sources release only after the last source ends. Touch controls need a sufficiently large target, prevent accidental page scrolling, and should not depend on hover or audio. The DOM pause/focus behavior and keyboard focus trapping remain outside the canvas scene. Portrait still needs advance hazard preview because the close camera alone provides less than the required warning window. Reduced-motion mode can freeze decorative motion while leaving necessary pipe/gap movement and feedback readable without color or sound alone.

## Recommendation boundary

The evidence supports **continue the experiment** until parity and measurements are complete. Phaser 4.2.1 plus Arcade Physics is a valid bounded rendering/physics candidate, but the repository currently has no evidence that it improves feel, mobile reliability, or iteration speed. Stop at the Texas slice and use its measured deviations, bundle/memory data, visual inspection, and input-latency observations to choose among migration, Phaser-only rendering, or retaining the custom engine.

## Primary sources

- Phaser current downloads: <https://phaser.io/download>
- Phaser 4 release archive: <https://phaser.io/download/phaser4>
- Phaser npm package and bundle-size notes: <https://www.npmjs.com/package/phaser>
- Phaser Arcade Physics guide: <https://docs.phaser.io/phaser/concepts/physics/arcade>
- Phaser Arcade World API (`fixedStep`, `fps`, `setFPS`, `step`): <https://docs.phaser.io/api-documentation/class/physics-arcade-world>
- Phaser Arcade Physics API and stability caveat: <https://docs.phaser.io/api-documentation/class/physics-arcade-arcadephysics>
- Phaser v4 body geometry guidance: <https://docs.phaser.io/phaser-editor/v4/scene-editor/arcade-physics/arcade-physics-properties>
- Capacitor documentation: <https://capacitorjs.com/docs>
- Capacitor homepage/install flow: <https://capacitorjs.com/>
