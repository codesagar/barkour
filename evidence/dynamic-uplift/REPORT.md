# Barkour — complete dynamic trail uplift

The production game now has five distinct dynamic destinations, full-viewport steady framing, visible material destruction at powered contact, and Neet's missing tongue/expression restored. The one-button full leap, forgiving Explorer, open destinations, Canvas engine and deterministic simulation remain intact. Changes are integrated in the existing working tree; nothing was deployed or committed.

[Play locally](http://127.0.0.1:8013/) · [Before/after evidence gallery](http://127.0.0.1:8013/evidence/dynamic-uplift/index.html) · [Independent challenge](QUALITY.md)

## Each trail's uplift

| Trail | Dynamic progression and interaction | Signature and recovery |
|---|---|---|
| Texas Suntrail | Tumbleweeds accelerate and rotate with displacement. Striped pistons rise through moving industrial structures. An elevated pipeline contains a real traversable gap. | Super Paws breaks two pumping gates with split metal and pressure release. Ordinary leaps work without power; the floor below the optional route permits recovery. |
| Alpine Dash | Downhill snowballs grow and accelerate; powder launches react; an approaching snow front develops into advancing banks. | Power bursts banks into powder and collapses the front. Revised landing spacing gives a clean escape with normal jumps when power is missed. |
| Pacific Coast | Crabs crouch, scuttle and rest. Withdrawing water anticipates a solid surf crest; low foam is actually safe. Floating timber moves with its collision bounds. | A powered crest holds for contact, bursts into water, then gives way to splintering timber. Clear low-water states and ordinary leaps support missed-power play. |
| Mosswood Trail | Mushroom springs compress/rebound while applying their immediate launch. Canopy platforms support paws across a real gap. Rustling and ground footprints anticipate falling logs. | Powered logs split along their grain. Missing the canopy route drops to a clear floor; follow-up encounters retain breathing room. |
| Ember Ridge | Pressure warnings precede crystal growth, solid phases, venting and harmless outlined safe states. Ordinary cycles give at least half a second of warning. | Powered clusters hold until contact, fracture into facets and release surrounding pressure. Missed power remains solvable with ordinary leaps. |

Each course retains quiet intervals, optional souvenirs and its destination finish. Changes affect obstacle state, collision geometry, traversal or response timing. The independent reviewer challenged phase timing and missed pickups across all three difficulties.

## Character and powered impact

Neet's selected source pack lacked the tongue in all 26 poses: 12 running, eight jumping and six idle. This was an asset-expression omission, not a crop or scaling bug. Per-frame muzzle anchors now draw a derived mouth/tongue at actual gameplay size. Buddy keeps his original pant, floppy ears and dark markings; Neet keeps his pointed ears, tan coloring and proportions. Original raster files remain unchanged, and both dogs retain equal collision bodies and capabilities.

Powered cadence and brief local reactions strengthen running, bump recovery, launches and impact without altering the ordinary leap. Sprite selection continues through takeoff, rising, apex, falling and landing. Finish photos preserve the exact crossing frame and height. The expression sheet and normal-size gameplay images appear in the gallery; [presentation notes](PRESENTATION.md) document derivation.

Destruction starts at actual collision with the obstacle's current geometry. The original object splits along a jagged seam, then emits forward-moving material pieces and harmless low remains. Timber splinters, powder bursts, water droplets, metal, stone and crystal use distinct construction. Momentum exceeds world scroll so debris remains visible ahead of the muzzle. Effects render behind the dog, keeping the next threat readable. Reduced-effects mode retains object splitting and four material fragments.

Fractures last 1.05 seconds and are capped at 18; ambient particles are capped at 180. Material sound cues have cooldowns and a 24-voice bound. No hit causes global shake, zoom or simulation pause. The power ring, trail, countdown and expiry cue work with sound off. Audio lifecycle was tested; audible playback was not inspected.

## Full viewport and steady camera

During play, pause and results, the stage fills the available browser viewport with restrained HUD, Pause and Options overlays. Optional fullscreen remains available; spacious normal play does not depend on fullscreen permission.

Camera composition depends only on the viewport. Ground stays at 82% height. Landscape world width is `max(1400, 900 × aspect ratio)`, giving at least 900 world pixels vertically; portrait uses a 900-pixel world width. Uniform scaling preserves proportions. Jumps, launches, elevated leaps, boosts, impacts, recovery and finish do not change the transform. Resizing/orientation can.

Checks cover 1024×768 and 1366×1024 iPad landscape emulations, 1280×720 and 1920×1080 desktop, and 768×1024 portrait. The final elevated-route regression derives the highest actual support, simulates both dogs' complete ordinary leap, and requires eight CSS pixels between visual bounds and the HUD's bottom. Actual route screenshots confirm clearance. These are desktop browser viewports, not physical iPad tests.

## Compatibility and preservation

New results retain version 4, existing Explorer/challenge rules, course version 3 and equal-pet capability, with explicit `<track>-v3-dynamic-2` layout identities. Incompatible layouts never compare. Historical manifests/readers remain. Archive-before-replacement failure safety is preserved: a failed archive prevents destructive replacement, and old awards/metadata remain exact.

New photos use `barkour_finish_photos_v4_dynamic_2`. Older buckets remain separate, readable and byte-preserved during migration tests. The album includes the new dynamic group. With storage writes blocked, play still completes and both dogs' current 1200×1000 PNG finish photos download successfully.

The baseline preserved 223 source/document/test/asset files, dirty-tree status and 97 passing tests. Final hashes confirm all 223 baseline copies, 184 original character/source assets and seven original test/fixture files remain unchanged. New behavior has additive tests. See [preservation.json](preservation.json), [baseline hashes](baseline/source-hashes.json) and [final source hashes](source-hashes.json). Existing uncommitted work was never reset.

## Verification and resolved findings

**114/114 tests pass**, no failures or skips. `git diff --check` passes. Content-hashed JS/CSS references are refreshed. Full output: [final-tests.txt](final-tests.txt).

- 120 full runs cover two dogs × five tracks × three difficulties × four environmental phase offsets. Every run completes without damage, collects its real power pickup, makes both powered contacts and expires power before finishing.
- 30 missed-power combinations complete without damage with normal leaps. A separate 105-run diagnostic challenges leap lead times from 0.42–0.72 seconds; enduring tests retain both extremes.
- Ten no-input Explorer runs with blocked storage record mistakes and finish. Browser downloads validate export beyond the in-memory photo checks.
- Frame equivalence at 30/60/120/144 Hz, capped stalled frames, source ownership/buffering, bounded audio, dynamic tells, contact origin/lifetime and archive failure safety are covered.
- Thirty consecutive browser runs at 1024×768 alternate tracks, dogs and difficulties. Registered listeners stay at 52, DOM elements at 239–240, active input at zero on finish and fractures at zero after expiry. Post-GC heap samples range from 2.65–4.66 MB and end at 2.89 MB; no monotonic growth appears in this finite check. Sound is off; separate audio tests exercise voice lifecycle. See [browser-final.json](browser-final.json).

Review findings fixed before acceptance: forced Alpine landing collisions, fragments initially hidden by world scroll/the dog, Coast's background seam, an obstructed canopy fallback and Neet's ears crossing behind the HUD at the highest leap. Test success did not override the early failed destruction presentation. Final normal/reduced sequences visibly resolve it. [QUALITY.md](QUALITY.md) records challenge methods and limits.

## Final real-time browser runs

Five consecutive complete runs used local macOS headless Chrome 153.0.8010.52 at 1280×720, real requestAnimationFrame rendering and the production 120 Hz fixed simulation. An external Playwright controller polled every 40 ms and alternated keyboard Space with pointer clicks. Sound was disabled; dogs alternated. Each run started at the beginning, collected power naturally and finished with zero damage and no captured uncaught page errors or failed requests. Camera metadata is the final 1600×900 world view throughout.

| Full-run recording | Wall duration | Frame interval p95 | Canvas render p95 | Canvas render max |
|---|---:|---:|---:|---:|
| [Texas Suntrail](realtime/af99d8b202acef0bcb179dbd306f38c9.webm) | 55.16 s | 16.80 ms | 0.60 ms | 2.70 ms |
| [Alpine Dash](realtime/91f0fa37d5f06b37d37c9bdee3832aaa.webm) | 53.50 s | 16.80 ms | 0.50 ms | 2.20 ms |
| [Pacific Coast](realtime/1e1bfd66baba5c9fd8eb8820e9265659.webm) | 53.46 s | 16.70 ms | 0.50 ms | 2.10 ms |
| [Mosswood Trail](realtime/16908a4a6c109181b0edc9889ce1f15c.webm) | 53.48 s | 16.70 ms | 0.50 ms | 1.80 ms |
| [Ember Ridge](realtime/237282607ac9f09ce4ad6bdd78c30496.webm) | 53.45 s | 16.70 ms | 0.60 ms | 2.40 ms |

Total measured wall duration: **269.05 seconds** (about 4.5 minutes). Timing percentiles use each run's last 1,800 samples, not every frame; render time covers the instrumented render method, not end-to-end input latency or GPU completion. See [realtime/report.json](realtime/report.json) for sample counts, inputs, exact asset URLs and resource snapshots, and [realtime.cjs](realtime.cjs) for instrumentation. Video capture was active. Final in-app preview warning/error logs filtered to the final 8013 origin are empty ([console-final.json](console-final.json)); earlier 8012 development errors are historical. These measurements describe this local environment only.


## Evidence interpretation

[The gallery](index.html) places nine-second before/after clips side by side for every trail. They are **12 fps timed screenshot sequences**, generated from production courses advanced from the start at 120 Hz around natural power collection, actual contact and expiry. They are not real-time recordings. Full-course sheets sample every two simulated seconds to show progression/recovery; that cadence cannot establish brief fractures or warning transitions.

Separate full-course WebM files record real requestAnimationFrame runs with browser keyboard/pointer events driven by a timed controller. An additional in-app browser Texas run used native keyboard play and included forgiving bump recovery. Automated control and agent visual judgment do not establish first-time human comprehension or enjoyment. Earlier `intermediate-report.json` and `pre-clearance-report.json` are historical; the gallery and final table use `realtime/report.json` from the final camera revision.

Normal-size expressions, reduced-impact pairs, elevated Texas/Mosswood apex images, viewport captures, exported photos and album images are linked in the gallery. Source scripts and machine-readable logs retain the capture methods.

## Limits and local launch

No known critical/high-impact gameplay, persistence, performance or access defect remains within this validation. Physical iPad touch, Safari/GPU behavior, audible mix, screen-reader gameplay and human enjoyment/replay require hands-on evaluation. Local Chrome measurements do not promise other hardware performance or cover every possible input history.

From the repository root:

```sh
node evidence/dynamic-uplift/serve.cjs
```

Open [Barkour](http://127.0.0.1:8013/). The server binds to loopback and needs no build or account. Space, Up or a playfield press makes one full leap; Escape/P pauses. All five trails and both dogs are available immediately. Repeat checks with `node --test tests/*.test.cjs`; refresh versions after runtime edits with `python3 scripts/version-assets.py`.
