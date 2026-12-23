# Recovery gameplay engineering challenge

Date: 2026-09-18 CDT. Runtime ownership remained with the lead/gameplay implementer; this challenge changed only `tests/recovery-gameplay.test.cjs` and `evidence/design-recovery/technical-*` artifacts.

## What was exercised

The harness loads the actual `Game`, `Course`, character, collision, pickup, storage and finish code in an isolated VM. It starts production recovery runs for both dogs, all five trails and all three difficulties. Inputs are issued against live world positions and accelerating `gameSpeed`; conclusions do not come from manifest spacing alone.

- 90 missed-power runs: five trails × three difficulties × two dogs × early/central/late takeoff leads (`0.42`, `0.57`, `0.72` seconds of current approach speed). The star is deliberately missed, so every powered obstacle must have an ordinary-leap fallback.
- Optional rewards: each dog/trail/difficulty searches five discrete takeoff leads from `0.42` to `0.72` and must produce at least one complete, damage-free run that physically collects all three souvenirs. This is a reachability test through real pickup bounds, acceleration, obstacles and finish, not an arc-height estimate.
- 30 powered runs: each production-authored smash obstacle must receive actual powered contact; expiry must occur after the last contact with playable trail still remaining.
- 10 capped-long-frame runs: both dogs on all trails alternate 120 Hz, 60 Hz and 150 ms elapsed updates through the public `Game.update` accumulator and must finish without damage, then expire transient effects/fractures.
- Recovery elevated supports are exercised at 1024×768, 1280×720, 1366×1024, 1920×1080 and 768×1024. An actual ordinary leap begins on the highest authored support, full character bounds remain below a 70 px HUD boundary, and camera framing must remain byte-for-byte stable throughout the arc.

The standalone probe additionally records 210 full runs and detailed contact/jump/power/expiry traces in `technical-recovery-probe.json`; its compact output is `technical-recovery-probe-summary.json`.

## Defect found and resolved by the runtime owner

The first all-five run found a systematic Ember Hard collision for both dogs and every takeoff lead. At `t=17.033333`, distance `8584.7014`, `ember:returning-prism:2` became collidable under the grounded dog while still reporting `warning:true`; its world x was `8640`, width `84`, and growing height only `26.7467`. Because it had been inactive during advance reading, no legitimate leap target existed before contact. The fault affected missed-power, powered and optional-reward runs identically.

The runtime owner replaced that recovered encounter with one grounded basalt ordinary-leap variation while preserving historical manifests. The independent rerun passed all early/central/late leads, both dogs and all difficulties. This is the strongest evidence that the test rejected a real fairness defect rather than simply requiring one tuned controller timing.

## Current result

All five recovery gameplay tests pass. The combined recovery-course, recovery-gameplay, recovery-storage and explicit historical-dynamic regression selection passes 27/27 in 12.58 seconds. `git diff --check` passes for owned files.

The standalone probe's 210 runs all completed without damage:

- 150/150 missed-power runs completed with zero smash contacts, establishing real ordinary-leap fallback across five timing leads in the probe.
- 30/30 fixed-lead reward runs completed cleanly; 16 collected all three optional souvenirs at the single central `0.57` lead. The rigorous test intentionally searches a bounded timing range and finds a clean three-souvenir run for every dog/trail/difficulty combination. Optional rewards are therefore reachable but remain timing choices rather than automatic collection.
- 30/30 long-frame runs completed cleanly. Authored powered contact counts vary by course (one or two) and are asserted from each actual course rather than copied as a global constant.

## Limits and remaining challenge

- The controller reacts to exact live world state. It proves physical feasibility and timing tolerance, not that human players can visually infer the correct moment.
- The five discrete optional-reward leads establish bounded reachability; they do not prove every imperfect takeoff collects every optional item. The 16/30 result at one central lead confirms the rewards remain optional.
- VM simulation does not establish browser event delivery, physical touch latency, audio quality, GPU behavior or enjoyment. Separate normal-speed browser review remains necessary.
- The 150 ms long-frame input is capped by the production `MAX_FRAME_TIME` contract. It validates recovery after a stall, not simulation of the discarded wall-clock interval.
- Camera coverage applies to actual authored recovery platforms. Trails with no elevated platform do not fabricate one for the test; their ground-level ordinary leap is already below the elevated worst case.
