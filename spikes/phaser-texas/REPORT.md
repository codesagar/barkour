# Texas Phaser vertical slice — decision

**Recommendation: retain the custom engine for production.** This experiment proves that Phaser 4.2.1 can host the Texas sequence and reproduce its gameplay with explicit compatibility code. It does not demonstrate better performance, simpler implementation, or mobile reliability. No production migration or Capacitor installation is warranted by this evidence.

## Scope and gameplay parity

The playable excerpt preserves Texas v3 coordinates from 1.25 nominal seconds before the pipeline spring to the real finish. Explorer starts at 13,230 and finishes at 22,320 world px: **9,090 px**, about **22.967 simulation seconds** with the ground-collected Super Paws burst. Entry speed/powers/score reset as an isolated checkpoint; these are not the accumulated state of a full run. Both dogs, all three difficulties, original atlas metadata, controls, authored gap, fallback ground, intervening pickups/fences, scoring and photo spring remain available.

Arcade is configured with `fixedStep: true`, `fps: 120`, `customUpdate: true`; the slice owns the accumulator, including production's 100 ms frame cap and 90% portrait pace. No Matter dependency was necessary. Native Arcade uses endpoint velocity for position integration. Production uses the average of old/new velocity. Default **compensated** mode supplies that midpoint velocity to actual Arcade movement/collision, then restores the endpoint velocity. It also retains one-way, paw-root support eligibility: a dog's collision silhouette cannot bridge the gap early, and the physics support body's bottom is shifted 7 world px to the original paw pivot. Canonical obstacle/pickup bounds remain unchanged.

The test oracle executes the current unmodified production `Game`/`Character`, rather than comparing the spike with copied expected constants. Identical fixed-tick press/release logs compare jump apex/airtime, pipe/gap landing, safe recovery, course travel, finish time/height and frozen animation identity. Focused trajectory tests remove unrelated pickups/hazards from both sides; a separate **unstripped full-excerpt** replay verifies the intervening power, collection, score, damage and finish. The Node body is only a labeled preflight surrogate; actual Phaser browser runs provide the engine evidence. See [parity-results.json](evidence/parity-results.json) and [native-comparison.json](evidence/native-comparison.json) for exact values and deviations.

For the default no-input recovery route, production and compensated Arcade finish with **1,363 points, 10 treats, 2 smashes and 0 damage**. The finish pose is the selected Buddy or Neet, `jump` frame **4**, **151.770833 px** above ground. Native Arcade crosses **5.385417 px lower** and reaches the first pipe **one tick (8.333 ms) earlier**. These are real changes in feel, not accepted broad tolerances. Compensation is therefore required for the current course contract.

Measured trajectory differences (actual Phaser; tick equality is strict, floating-point comparisons use 1e−6 px/s tolerance):

| Replay metric | Production / compensated | Native Arcade | Native delta |
| --- | ---: | ---: | ---: |
| Full-leap apex | 279.270833 px | 275.281250 px | −3.989583 px |
| Full-leap airtime | 140 ticks / 1.166667 s | 139 ticks / 1.158333 s | −1 tick |
| Tap apex, release after one tick | 132.052083 px | 129.354167 px | −2.697917 px |
| Same tap airtime | 96 ticks / 0.800000 s | 95 ticks / 0.791667 s | −1 tick |
| First pipe landing, trigger checkpoint | tick 90 | tick 89 | −1 tick / −3.006750 px along course |
| Missed-gap ground recovery | tick 331 | tick 330 | −1 tick / −3.030800 px |
| Player leap second-pipe landing | tick 390 | tick 389 | −1 tick / −3.036700 px |
| Isolated finish-spring crossing height | 113.192708 px | 107.291667 px | −5.901042 px |
| Full-excerpt finish height | 151.770833 px | 146.385417 px | −5.385417 px |
| Full-excerpt travel / finish time | 9,090 px / 22.966667 s | same | 0 |

Native and compensated preserve the selected finish frame in these replays. The isolated finish fixture starts with fresh speed at the photo trigger, explaining its different crossing height from the full excerpt. An immediately released hop differs from the one-tick tap shown above; no physics constants were retuned. Full-excerpt section output omits the oracle's zero-score pre-excerpt section; no section record is persisted.

## Rendering and physics feel

Phaser renders the selected dog as a real atlas sprite. The original per-frame timing remains driven by deterministic simulation state, with uniform size 224 and origin `(256/512, 456/512)`. Scenery, pipe art and the GOOD DOG finish use the original procedural routines through a CanvasTexture; this preserves identity but retains Canvas drawing work and adds a composition/upload boundary. It is not a fully GPU-native scene optimization.

Desktop 1280×720 and phone-layout 390×844 screenshots were inspected, then confirmed again after fixes. The spring, pipe run, player-controlled gap leap, safe miss, arch, tape and checked stripe are visible. The selected frozen runner stays below the overhead title and separate from the result panel. Keyboard/pointer ownership, fixed leap, blur pause, touch input, no horizontal overflow, and finish texture/frame/origin are checked. Software-WebGL confirmation also passes both layouts. Camera framing uses the existing widths/ground fractions but omits production's eased airborne camera follow and decorative particles/shake; that presentation difference is deliberate and not a physics-parity claim.

## Measurements and limits

Measured on **macOS arm64, headless Chromium 145, DPR 1**; phone means viewport/touch emulation, not a phone. Default auto renderer selected **Canvas fallback**. An additional **SwiftShader software-WebGL** run checks compatibility only. There is no hardware GPU, Safari, Android WebView or physical-device performance claim.

| Observation | Desktop | Phone layout |
| --- | ---: | ---: |
| Spike callback cadence, ~7.9 s sample | 120.00 fps | 120.00 fps |
| Production callback cadence, ~6.5 s sample | 119.85 fps | 120.00 fps |
| Spike frame interval p95 | 8.43 ms | 8.46 ms |
| Procedural render submission mean | 0.319 ms | 0.321 ms |
| Production Canvas render mean | 0.305 ms | 0.282 ms |
| Extra course CanvasTexture RGBA | 2.87 MiB | 1.01 MiB |

These are short host/browser observations, not a controlled engine benchmark: scenes and active-run windows differ; spike submission timing excludes Phaser's final composition and GPU execution. Similar cadence does not establish a speedup. The two original dog atlas sets decode to **22 MiB** in both implementations; browser/GPU copies, backbuffers and compositor memory are additional and unmeasured.

The pinned full Phaser build adds **1,375,976 bytes raw / 352,441 bytes gzip**. Complete served assets are about **3.65 MB raw / 2.46 MB gzip**, including shared source and both dogs. Gzip is a calculated per-file transfer estimate; the local server does not compress. See `bundle-size.json` for the exact inventory.

One synthetic touch sample took **59.3 ms event timestamp → render submission**, of which **5.1 ms** was handler → submission. Keyboard was **8.3 / 1.3 ms** respectively. These include automation/event dispatch scheduling and stop before pixels reach a display; they are neither touch-to-photon latency nor robust percentiles. No physical-device latency claim is made.

## Mobile readiness, accessibility, cost and risks

The boundaries can support a later Capacitor wrapper: one local web entry point, explicit browser input/lifecycle, optional audio, no production persistence and viewport-independent course geometry. First replace the private `Function`/fetch bridge with normal modules and a self-contained asset build, then test safe areas, WebGL/context loss, app backgrounding, memory pressure, touch cancellation and gesture-gated audio on real iOS/Android hardware. Capacitor cannot itself establish parity or performance. The existing custom engine is also wrappable.

DOM controls retain keyboard access, 44 px targets, browser zoom, live guidance, fixed leap, reduced effects and pause on focus loss. Progress has an accessible value. The canvas does not provide an equivalent nonvisual spatial game; precise trajectory, gap timing and finish composition remain visually dependent. Screen-reader playability, human comprehension, subjective feel and audio-mix quality remain unvalidated.

Implementation cost is about **970 lines of spike browser JavaScript**, plus tests, styles, server and documentation. It includes a manual simulation clock, midpoint-velocity compensation, custom one-way support filtering, deterministic animation, a CanvasTexture art bridge and a private legacy-runtime adapter. Several gameplay methods are reused, while orchestration is currently duplicated. Expanding this without careful consolidation would create two gameplay implementations to maintain. There is no measured development-time saving to offset that cost and the engine payload.

Production remains byte-for-byte unchanged from the starting working tree, verified with recorded SHA-256 hashes; **71/71 production tests and 15/15 spike tests pass**. Existing uncommitted files were preserved. Remaining risks include untested high-DPR hardware paths, long sessions, native lifecycle, all non-Texas courses, full album/export integration, and sparse edge-case input coverage outside the replay matrix. No records, albums, scoring rules, difficulty rules or course manifests were redesigned.

Keep this bounded experiment as evidence. A future rendering-only experiment would need to show a concrete benefit from static texture baking or batching before expanding scope. This report does **not** recommend migration, so no staged migration has begun.

Official version, Arcade stepping and Capacitor references are linked in [REFERENCES.md](REFERENCES.md). Reproduction commands and file boundaries are in [README.md](README.md).
