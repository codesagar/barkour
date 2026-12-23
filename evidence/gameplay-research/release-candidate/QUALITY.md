# Release-candidate quality findings

This is an independent, deterministic QA record. It describes the working-tree
Stage A source before the v4 gameplay integration and the RC checks that target
the new contract. It does not claim human enjoyment, physical-device input, or
audio playback quality.

## Baseline

- Source: the current working tree, loaded from `js/config.js`, `js/tracks.js`,
  `js/character.js`, `js/game.js`, `js/storage.js`, and dependent runtime files.
- Method: Node VM harness at the production fixed step (120 Hz), with the same
  `Course`, `Character`, `Collision`, and `Game.updatePlaying` code used by the
  existing tests.
- Existing suite at the first QA pass: 80 passing / 1 failing. The failure was
  the historical unsupported-version assertion because the in-flight storage
  implementation already accepted version 4; the lead later reported the
  intended historical helper path as 81/81.
- Existing baseline tests and fixtures are retained under
  `release-candidate/baseline/`; `tests/game.test.cjs` is not edited here.
- The RC test file covers persistence success for every 5 × 3 × 2 completion
  and exact once-per-finish counters. The lead owns the final integrated suite
  count after the last browser and production pass.

## Measured approach limits

The JSON sweep was generated with `node evidence/gameplay-research/simplicity-first-course-check.cjs`.
It enumerates press leads against isolated authored geometry. These values prove
collision compatibility only; they do not prove cue readability or human
timing.

| Area | Measured result | QA interpretation |
| --- | --- | --- |
| Texas pipeline gap | Successful first-pipe takeoff leads span 0.783–0.897 s in Easy/Medium/Hard initial, max, and 1.2× max-speed stress cases. | Geometry has room, but the pipe cue and the gap rejoin still need real-arrival validation because the sweep isolates the support path. |
| Coast crab → driftwood | `tide-combination` driftwood is the minimum isolated Coast window: 0.600 s at Easy initial, 0.667 s at Easy max, 0.733 s at the 1.2× max stress speed. | This is the highest timing-risk authored beat. Cue persistence must survive the crab contact/landing transition. |
| Automatic springs | Grounded photo spring production trigger occurs 18.25–21.75 px from its world center; spring-to-gate distance is 288–384 px by difficulty. | Trigger is intentionally narrow and must retain a visible, non-audio cue. The final airborne photo remains measurable (about 166–172 px). |
| Mosswood / Alpine spring follow-through | Isolated constrained windows are 0.608 s (Alpine snowpile) and 0.617 s (Mosswood log) at Easy initial. | The automatic launch is mechanically compatible, but the post-launch landing cue and recovery timing remain integration risks. |
| Super Paws fallback | Existing deterministic checks clear both marked obstacles and leave at least 0.75 s on the power timer at the final smash. | This does not cover a missed pickup with a real approach, expiry notification competition, or the v4 Explorer recovery path. |

## High-impact checks for the RC

`tests/rc-gameplay.test.cjs` covers the new result/rules contract, all
5 destinations × 3 difficulties × 2 dogs, Explorer deliberate miss/recovery
and successful follow-up leap, challenge game-over, practice persistence, and
real-approach Super Paws event ordering. It intentionally does not rewrite the
historical Stage A assertions.

The integrated RC run also exercises untouched Explorer courses from the start
with no jump input, then a real later leap after a recorded miss. The Super Paws
scenario runs from the start, intentionally lets the runner smash both marked
obstacles, waits for expiry guidance, and separately jumps over the pickup to
verify the ordinary fallback.

The remaining evidence limits are concrete: deterministic VM stepping does not
measure whether a player notices a cue, physical touch latency, screen-reader
semantics, or the audible mix. Browser visual review is required for those.

## Final source review findings

### Resolved: Archived v4 records are surfaced in Trail records

`GameUI.showRecords()` now renders `Storage.getArchivedV4Records()` in a
separate “Earlier v4 records · not comparable” section. The rows remain
separate from current v4 results and preserve their archive reason.

### Resolved: v4 result comparison enforces the rules contract

`showResult()` now delegates comparison to `Storage.recordsComparable()`, and
`getV4Records()` rejects wrong-difficulty rules and cross-trail layout rows.
The narrow RC regression covers both rejection and strict comparator behavior.

## Final bounded review

The integrated v4 gameplay and storage checks passed 16/16 in the targeted
`rc-gameplay` + `rc-storage` run. That pass covered archive-write failure
preservation, malformed rule/layout exclusion, strict comparisons, practice
non-persistence, replay/next-run identity, selected-difficulty result/photo
identity, all 30 result/photo saves, and failed PNG-request reporting. No
remaining consequential blocker was found in these paths. Browser layout,
actual download opening, physical touch latency, and human/audio judgment
remain outside this source-level pass.
