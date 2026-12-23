# Stage A validation — one predictable ordinary leap

September 18, 2026 · Local production Canvas game · Implementation and bounded validation

Stage A is implemented. New full runs, retries and practice always use the existing full leap, regardless of the preserved historical control preference. Keyboard, pointer and touch share one gesture policy. Release cannot change either an ordinary arc or an automatic launch; holding cannot repeat. The 160 ms deliberate-press buffer remains.

The menu choice and variable-height teaching are removed. Both Texas fences teach the same leap, with unchanged heights/contacts. Opening cues have bookkeeping independent of score sections; clears, contacts, launches and bypasses retire the introduction on every trail. Brief teaching feedback survives incidental celebration, and an empty hint hides. Failure advice describes timing. Manifest teaching intent, fallback hints, practice, the canvas accessible name, finish approach and empty album copy agree. The finish names GOOD DOG and the automatic photo, without a manual-jump challenge.

## Automated evidence

`node --test tests/*.test.cjs`: **81 passed, 0 failed** (15.83 s). Full output: `stage-a-tests.txt`.

- Handler-boundary tests cover release at 0/1/12/36/70/139 ticks and indefinitely held input for both dogs; complete vertical/animation traces match. Keyboard repeats and held pointers produce no second leap. Concurrent keyboard/pointer sources form one gesture in either order. Unrelated pointer IDs cannot cancel the active pointer; pointerup/cancel/lost capture clear the correct source without changing velocity.
- Released late presses buffer the full leap; early aerial presses expire. Pause/focus loss clears held/buffered input. Buffer duration remains 160 ms.
- Every authored spring, across all five trails × three difficulties × both dogs, triggers only from ground, survives release, and permits an ordinary-jump bypass—including the photo spring. No finish input exception was introduced.
- Existing 30-combination completion and reward tests pass. Another **30 full-course runs physically jump over Super Paws**, immediately release each ordinary press, miss the actual pickup, clear the obstacles, and finish without damage or smashes. Existing no-power tests also cover three imperfect timing offsets across all 30 combinations.
- Texas's pipe test runs from the real course start for every difficulty and both dogs: land on the first pipe, either leap onto the second or safely fall to the ground, then finish with no damage. Existing moving hazards, optional rosettes, power expiry and immunity tests pass.
- First-cue/lifecycle tests cover all destinations, successful and missed/bypassed opening encounters. Texas retains two free contacts. Initial notifications do not create extra score sections.
- Saved false/variable preference, variable records, fixed records, practice isolation, independent photo archives, unknown/incompatible provenance and blocked storage remain covered. No historical result is merged, relabeled or recomputed.
- Existing 30/60/120/144 Hz equality, stalled-frame caps, source asset timing/pixels/paw pivot, equal gameplay body and audio lifecycle tests pass.

## Fixed-record compatibility

No new course or record version was introduced. V3 fixed runs retain the same layout IDs, capability profile, physics, geometry, scoring, heart limits, power rules and recovery. `js/character.js`, `js/config.js` and `js/storage.js` are byte-identical to task start. Course edits change teaching metadata/copy only; authored geometry and primitive ordering are unchanged.

`tests/fixtures/stage-a-fixed-baseline.json` holds **30 pre-edit fixed-run snapshots**, one per trail/difficulty/dog, plus the SHA-256 hashes of the source copies used. These were captured from the working tree before Stage A edits, not from the much older Git HEAD. The policy is the existing `autoRun` helper in `tests/game.test.cjs`: full leap at .57 seconds of current speed before the next obstacle, grounded springs permitted, no manual gap leap. Tests reproduce and exactly match score, time, damage, treats, rosettes, stars, section scores, layout, capability and finish pose.

This is finite regression evidence combined with the source diff, not proof over every possible input history. Input-source overlap/cancellation is normalized without altering the ordinary leap's capability. Historical variable categories and labels remain separate and readable; old settings remain stored but no longer control new-run policy. Unknown/incompatible records remain non-comparable. A later recovery/rules change must have a separate compatibility contract.

## Production browser inspection

Inspected the local production `index.html` in the Codex in-app browser at **1280×720** and **390×844**. These are desktop browser viewport/emulation checks, not physical phones. Screenshots were inspected in the tool session; no older screenshots are presented as new evidence.

| State | Observed result |
|---|---|
| Arrival, both sizes | Full-leap instruction, no control toggle, existing dog/trail/difficulty/effects choices reachable. Buddy on desktop and Neet in portrait. |
| First success | Real browser Space press on desktop and pointer click in portrait reached −960 px/s and left no held source after release. Frozen-RAF stepping through the first fence showed “Clear! One press, one full leap.” |
| Forgiven miss | Intentionally omitted the second Texas leap. Contact showed timing guidance plus “No heart lost,” with all three hearts retained. |
| Ordinary miss/recovery | Omitted the first tumbleweed leap after a safe opening. One heart lost, specific no-jump advice, state stayed PLAYING in both layouts. |
| Non-Texas first encounters | Alpine displayed its grounded powder cue before launch; Alpine/Mosswood launch feedback replaced opening guidance. Coast showed clear feedback; Ember retired the opening with the outlined-prism safe-state message. |
| Finish/completion | Texas complete with Buddy on desktop and Neet in portrait. Exact selected-dog photo rendered. Portrait finish approach said “GOOD DOG arch ahead · Your finish photo is automatic.” |
| Replay | Clicked the existing replay action in both layouts. Fresh fixed run, 0.6-second retry countdown. The broader result/replay wording remains later scope. |
| Practice | Reached game-over through omitted input and clicked “Practice this section.” Runtime was practice/fixed and timing advice contained no hold-duration instruction. |
| Access | Sound off throughout gameplay checks; portrait additionally used system reduced-motion emulation. Text teaching remained visible, including launches/crystal states. Inspected launch state had zero voices, dust and effects. Portrait teaching text was 12 CSS px; header actions including Pause were 44 px high. |

No page-width overflow was measured in the inspected states; browser warning/error logs were empty. The frozen-RAF `tests/browser-scenarios.js` harness and production simulation advanced most scenes deterministically, so these are **scripted simulation plus visual inspection**, not real-time human full runs. The harness suppresses record/photo writes; the visible “could not be saved” status was intentionally induced. The completed portrait Texas harness run reported 54.95 simulation seconds / approximately 61.06 active portrait seconds. Partial-step harness timestamps were not treated as measured wall duration.

The browser emulation was reset, the temporary tab closed and the local server stopped. No deployment occurred.

## Scope and limitations

`PRODUCT.md`, `GAME_DESIGN.md` and `README.md` now distinguish Stage A from later proposals. Original reviews, measurement JSON and historical conclusions remain untouched. Runtime asset hashes were refreshed with `python3 scripts/version-assets.py`; `git diff --check` passed.

The Impeccable detector returned the same 24 broad incumbent-style warnings (6 tiny text, 5 tracking, 3 border/shadow, 1 kicker, 1 repeated text, 6 nested cards, 1 palette, 1 glow), all attributed imprecisely to `index.html:0`. Stage A did not redesign that UI. The actual modified instruction text was visually inspected; existing menu/HUD/results hierarchy, old power-guide presentation and broader cue priority remain later work.

Not established: physical iOS/Android touch or latency, sustained phone performance, audio mix, screen-reader playability, low-vision comprehension, downloaded PNG opened from disk, enjoyment or voluntary replay. No fixed-versus-variable A/B experiment or preference-study gate was added. No engine migration, new mechanics, course geometry, animation, non-ending Explorer recovery or later redesign was implemented.
