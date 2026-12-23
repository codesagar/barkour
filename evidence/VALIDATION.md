# Barkour v2 validation

> Follow-up: quiet procedural backgrounds restored and exact-pose finish photos added. Current suite: **36/36 passing**. See [latest changes and validation](FINISH_PHOTOS.md). The original painted-background screenshots/performance below document the prior iteration.

Validation conducted September 14–15, 2026 in the local workspace and Codex desktop browser. No human participants or physical phones were available. This evidence supports specific implementation properties, not fun, retention, chart position or universal 60fps.

## Regression results

Baseline: **12/12 passed** before edits. Final: **34/34 passed**, zero failures/skips, approximately 11 seconds. Command: `node --test tests/*.test.cjs`. [Full output](test-results.txt).

Coverage includes:

- Both dogs × five destinations × three difficulties: 30 ordinary no-damage completions.
- 90 no-power runs with early/late timing offsets of ±0.12s; 60 full mastery runs across variable and fixed-leap controls. Mastery runs earn three stars, three rosettes and two smashes.
- Bounded rolling/patrol collision positions, phase states, real launch surfaces, released buffered hops, automatic-launch release immunity, low/high treat-route differences, shield trade and practice forgiveness.
- Power expiry and exit clearance, deliberate heart-loss recovery, combo misses, versioned record validation and preserved legacy data.
- Refresh-rate equivalence at 30/60/120/144Hz; restart, pause/resume and stalled-frame handling.
- Source character WebP bytes, original authored timings/order, common pivot, and half-resolution source rectangle/world geometry consistency.
- Seven procedural audio tests: no pre-gesture context, mute/pause/resume, stalled-update suppression, source cleanup, material feedback, Game speed units and 450 simulated seconds across all themes with bounded voices.

Obsolete baseline expectations were updated only where design changed: authored spacing replaces a uniform cadence; all treats now form the star denominator; record keys distinguish v2 difficulty/control categories. Additional tests retain ordinary jump clearance and imperfect-input/recovery checks.

### Quantitative fairness

- Conservative desktop sightline minimum: **1.423s** at the tested maximum boost/closing-speed endpoint.
- Moving signature and paired-hurdle full-leap timing sweep: smallest contiguous successful interval **0.550s**, above the 0.250s gate. This sweep spans both dogs, all difficulties and maximum boosted speed; it is not a human reaction-time measurement.
- Portrait close-view visibility alone is less than one second at the maximum-speed endpoint. It therefore relies on the advance HUD preview, not only the scenery.
- Actual portrait DOM preview appeared at the trigger and remained until an incoming hard boosted tumbleweed reached contact after **1.6583 simulation seconds / 1.8426 equivalent wall seconds** at 90% pace. Its label read approximately 1.8s. This used fixed-step developer advancement, not measured touch latency. [Raw check and method](portrait-preview-check.json).
- Final smash retains >=0.75s of protection in tested initial-speed scenarios; expiry leaves >=1s of clear trail. Missed powers remain normally jumpable.

## Browser and input checks

Actual Codex browser keyboard and pointer actions were used for menu selection, Space press/release, a pointer tap, Escape pause/resume, Tab/Shift+Tab focus traversal, records entry/exit, legacy disclosure activation, mute and fullscreen. Keyboard and pointer taps reached the actual input handler and produced the released-hop velocity of −640, with no held source left behind. Held-duration and buffering correctness were tested in simulation; no physical touchscreen latency was measured.

A final keyboard check caught Enter on the legacy `<summary>` being handled as Start. After the fix, Tab → Enter opens the archive while state remains START; Tab wraps to Close, and Escape restores the Records button. Results have a focusable scrolling summary and separate always-visible actions; Shift+Tab then End reveals the goals without hiding navigation.

Inspected viewports: **1280×800 desktop, 390×844 portrait, 320×568 small portrait, 844×390 landscape**. No horizontal page overflow was measured. Visible gameplay text was >=12px and control targets >=44px in the inspected phone layouts. Small screens can scroll the page/menu; the 320×568 stage extended about two pixels below the viewport in the inspected browser. Native screenshots show actual viewport pixels, not a stitched/full-page capture.

System reduced-motion emulation set the game flag; background distance, dust and decorative particles stayed zero in the inspected scenario. Necessary hazard movement and collision phasing remain. Sound-off preserved visual instruction/power cues; an actual muted browser state had zero retained voices. Fullscreen entered and exited successfully. Viewport rotation/resizing preserved the course geometry and changed the camera as designed. Fewer effects and reduced motion are also covered by implementation inspection/simulation; no low-end GPU or battery test was performed.

Initial cache-mixed builds logged missing Background/Art/TRACKS symbols. Content-hashed script/style URLs resolved the stale mix; the final loaded build produced no new console errors or observed failed assets. The development scenario harness suppresses record writes and is never loaded by `index.html`; final preview is reloaded without it.

## Measured performance and loading

Five sequential real requestAnimationFrame courses used a development input driver calling the normal jump API. All finished with three stars and all rosettes. Active course time totaled approximately **260.6 seconds**; the 412.2s recorded session elapsed also includes countdowns and idle time. Samples are capped at 1800 frames, so each row summarizes approximately the last 15 seconds of its run, not every frame or startup spike.

| Course / viewport | Active seconds | Frame interval p95 | Render p95 | Maximum render |
|---|---:|---:|---:|---:|
| Texas / 1280×800 | 48.96 | 10.2ms | 1.0ms | 3.3ms |
| Alpine / 1280×800 | 48.96 | 10.2ms | 0.9ms | 3.0ms |
| Coast / 390×844 | 53.87 | 10.2ms | 0.9ms | 5.8ms |
| Mosswood / 390×844 | 54.40 | 10.2ms | 1.0ms | 2.9ms |
| Ember / 390×844 | 54.40 | 10.2ms | 0.9ms | 2.8ms |

Coast was resized shortly after its run began; its wall duration therefore mixes portrait/desktop pace. Maximum frame interval in these samples was 10.5ms. Retained effects peaked at 33, scenery cache at two, and observed JS heap was about 6.74MB. Heap excludes decoded textures/GPU resources. [Original repeated-run sample](browser-performance.json).

After the final atlas/backing-canvas optimization, a separate **20-second portrait sample** measured p95 frame interval **8.5ms**, p95 render **0.7ms**, maximum render **1.6ms**, using the last 1800 frames. Its canvas was 640×899 for a 370×520 CSS playfield, preserving uniform scale. [Final sample](browser-performance-final.json).

Memory estimates from loaded image dimensions:

- Character sheets: **54,525,952 → 23,068,672 decoded bytes (52 → 22MiB)** using original smaller gameplay exports; idle remains 512px.
- Two scenery images: **6,835,200 bytes (~6.52MiB)**; compressed five-scene total 554,940 bytes.
- Final portrait backing canvas: about 2.2MiB RGBA. DOM canvases, compositor/GPU copies and browser caching add memory.

Final localhost asset requests took 8.4–13.0ms apiece, with all character/Texas responses complete by 53.2ms after navigation. This is local transfer timing, not total interaction readiness, cold-device decode time or an Internet loading benchmark. No comparable pre-change sustained performance sample was captured; do not interpret these measurements as a controlled FPS improvement experiment. These desktop-browser measurements are comfortably below a 16.7ms frame budget in the sampled intervals but do not certify a physical-phone 60fps target.

## Visual evidence

- [Texas integrated art target](texas-art-target.png), [menu](texas-menu.png)
- [Alpine](alpine-gameplay.png), [Pacific Coast](coast-gameplay.png), [Mosswood](forest-gameplay.png), [Ember](ember-gameplay.png)
- [Portrait gameplay](texas-portrait.png), [small portrait](texas-small-portrait.png), [landscape](texas-landscape.png), [portrait menu](portrait-menu.png)
- [Mastery results](mastery-results.png), [keyboard-scrolled portrait results](mastery-results-portrait.png), [reduced motion/procedural fallback](reduced-motion-portrait.png)

Still frames verify framing/readability and expose contact/rendering defects; they are not motion-quality or collision proofs. Independent reviewers inspected milestones and final native frames. Mechanics and simulations supplement the stills. [Iteration findings and fixes](RECOMMENDATION_TRACKER.md).

## Remaining gates

1. Conduct the [8–12-person counterbalanced playtest](PLAYTEST_PROTOCOL.md): unprompted retries, remembered moments, first jump, route/power understanding, failure explanation, small-phone and sound-off use. Run the separate later-return study before discussing retention.
2. Audition the original sound through speakers/headphones, including overlapping music, contacts, powers and final hits. Procedural audio was not listened to in this session.
3. Test physical iOS/Android touch, sustained low/mid-range GPU performance, heat/battery, interrupted audio, real orientation changes and browser compatibility.
4. Test with screen-reader users, browser text scaling/zoom, reduced-motion preferences and users who need the no-hold option. ARIA and keyboard checks do not establish that a real-time visual runner is screen-reader playable.
5. The shared seven-section structure and portrait advance-preview comprehension need player evidence before further content expansion. No market or retention outcome is promised.
