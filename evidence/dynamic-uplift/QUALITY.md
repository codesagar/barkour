# Dynamic uplift — independent challenge review

This review distinguishes mechanical verification from visual evidence and human enjoyment. A passing scenario cannot establish delight, cue salience, physical iPad performance, or audible mix quality.

## Baseline assessment

The September 18 release candidate and current sources provide a useful approachable foundation: fixed full leap, deliberate buffering and input ownership, forgiving Explorer recovery, deterministic simulation, equal collision bodies, open destinations, and bounded historical storage. The RC report explicitly says its five-course refinement retained geometry and mainly changed communication. Its prior passing tests are compatibility evidence, not proof that the requested uplift exists.

Specific source defects at the preserved baseline:

- `Game.render()` follows airborne height, changes ground fraction by Texas beat, and applies global impact shake. Ordinary play therefore violates the new steady-view contract.
- Powered contact marks an obstacle hit immediately and emits a generic burst at fixed y=555. Material color alone does not show fracture, obstacle construction, contact height, or aftermath.
- Texas and Alpine rolling hazards are nearly the same translation with different art. Coast crab patrol is sinusoidal; surf does not determine a gameplay state. Forest springs have motion in the dog but no substantial reacting surface. Ember's binary phase is readable in text but needs visible anticipation and physically coherent growth/fracture.
- The old tests explicitly validate historical v3 geometry and v4 results. Those assertions and the fixed baseline fixture must remain intact; new production behavior needs additive tests and explicit provenance.

The lead owns baseline and final browser captures. No visual conclusion is inferred from this source review.

## Acceptance challenges

1. Run each dog/track/difficulty from the actual start. Measure successful deliberate leaps, misses, immunity, later recovery, actual acceleration, collected power, missed power, and expiration. Test phase offsets rather than one ideal arrival.
2. Identify a distinct state transition affecting response or collision reading on every trail, preceded by a visible tell. Reject a common translated hazard with five different palettes as insufficient.
3. Require sound-off safe/danger states to match collision bounds. A warning may not appear only after collision becomes possible. Missed optional routes and power must leave a reachable full-leap fallback and room to land.
4. Exercise stable camera at 1024×768, 1366×1024, 1280×720, 1920×1080 and portrait. Compare the actual transform across grounded, leap, automatic launch, powered hit, bump, and finish states; inspect apex containment in the browser.
5. Check real powered collision produces material-specific, bounded effects at contact. Remains must be harmless; repeated runs must not accumulate effects or change deterministic simulation.
6. Preserve old storage bytes/readers/awards. New layout/rules cannot compare against incompatible records. An archive-write failure must prevent replacement. Blocked persistence must still permit play and current-photo download.
7. Keep the unchanged historical suite and fixture. Add assertions for new mechanics; do not dilute old expectations to obtain a green suite.

## Evidence limits and open work

- Independent mechanical and final visual challenge complete. Lead owns final integrated suite and browser/real-input/performance report.
- Browser footage must show actual production rendering and recognizable Buddy/Neet expression at normal size. Enlarged source images alone cannot resolve the reported missing tongue.
- Real keyboard/pointer input and sustained RAF runs must be labeled separately from deterministic harness scenarios. Emulated viewports must not be described as physical iPads.
- Audio lifecycle tests do not establish that playback was heard.

## Independent implementation challenge

The first real-approach missed-power sweep found a consequential Alpine Trailblazer failure. The enlarged, advancing snowball met the dog on the forced powder-launch landing (t=17.458s, y=591.56, downward velocity=1107.5). A newly inserted avalanche ramp then forced a second descending collision with a bank (t=37.608s, y=515, downward velocity=860), ending the run. These were interactions between new geometry and automatic launches; changing the test's leap timing would not fix the underlying affordance.

Systems moved the post-launch snowball from 1.85 to 2.8 nominal seconds after its launch and removed the forced ramp inside the power sequence. The independent checks were strengthened to require **zero damage**, not merely completion. The corrected implementation passes every safe and missed-power combination below. The avalanche remains a distinct growing, advancing bank sequence.

## Additive mechanical verification

`tests/uplift-review.test.cjs` owns these checks. It loads the actual runtime, starts untouched courses from their origin, retains acceleration/collision/pickups/automatic launches/storage, and supplies deliberate full-leap inputs using the existing 0.57-second approach policy. It does not teleport into ideal encounter positions or grant protection. Environmental phase offsets affect only the course clock; they do not skip approach travel.

- **120 safe full runs:** both dogs × five tracks × three difficulties × four phase offsets (0, 0.9, 1.8, 2.7 seconds). Every run completes with zero damage, collects the real star, produces both powered signature contacts, expires power before finishing, and saves its own new-layout record/photo. Both dogs produce identical mechanical outcomes.
- **30 missed-power runs:** both dogs × five tracks × three difficulties. Every star is deliberately missed, no obstacle is smashed, and every run completes with zero damage using ordinary full leaps.
- **Timing margin challenge:** an additional diagnostic sweep of 105 missed-power runs (five tracks × three difficulties × seven lead times, 0.42–0.72 seconds in 0.05-second steps) completes with zero damage throughout. An enduring test retains both extremes, 150 ms either side of the central policy. This measures an achievable policy margin, not a human reaction-time result.
- **10 blocked-storage Explorer runs:** both dogs on every track, with no jump input. Mistakes register, hearts remain intact, all runs finish, saves report failure, and current finish-photo data remains in memory. Browser PNG download is a separate lead check.
- **Frame timing:** all five tracks match at 30/60/120/144 Hz and cap a two-second stall to the same simulation advance as a 100 ms frame.
- **Camera:** metadata from the actual render path is identical through ground/leap/automatic-launch/elevated-leap/boost/impact-field/finish states at 1024×768, 1366×1024, 1280×720, 1920×1080 and 768×1024. Both dogs' declared visual bounds fit vertically, including the elevated ordinary leap. This mathematical check supplements browser inspection; it does not certify a physical iPad.
- **Powered contact:** actual collision invokes material events inside the current obstacle bounds with forward speed, bounded lifetime, no global shake and no remaining collision. Both normal and reduced-effects modes retain events. Metal pistons, powder banks, water, driftwood, timber and crystal are exercised. Events expire and retries clear them.
- **Dynamic tells:** ordinary surf and crystal cycles expose safe and solid states with at least half a second of warning before becoming solid. The five signature identities remain distinct, with actual dynamic obstacle state and recovery zones.
- **Persistence fault injection:** failure to archive prevents even attempting destructive v4 replacement; after recovery, archive is written first, exact historical awards/metadata are retained, the new layout starts its own completion count, and photo buckets v1–v4 remain byte-identical while the dynamic album receives current photos.

These finite policies demonstrate achievable, forgiving rhythms and provenance safety. They do not establish that a first-time human will infer or time every response, or that the game is enjoyable.

The independent suite passed **10/10** after the final mechanical assertions (about nine seconds locally). The lead's final integrated output supersedes this intermediate targeted run.

## Independent visual inspection

Reviewed all five `after/contact-*.jpg` course contact sheets against baseline sheets and full-size frames `after/track-0-38.png`, `track-1-36.png`, `track-2-28.png`, `track-3-26.png`, and `track-4-12.png`.

- Full-viewport framing visibly restores space previously consumed by header, cards and outer margins. Ground stays at the same location across the sampled grounded/airborne frames.
- Texas has recognizable pumping structures and a broader elevated traversal; Alpine shows the building bank front; Coast now exposes a real low-foam safe state; Mosswood has a visible elevated canopy and gap; Ember visibly distinguishes outlined pressure from solid growth.
- Neet's tongue is plainly visible at normal gameplay size in Alpine36 running and Forest26 airborne. The all-frame derived-expression sheet also shows consistent muzzle registration. Original raster identity remains recognizable.
- The lead independently identified the Coast background rectangular seam also visible in the sampled frames; presentation is correcting it before final captures. This is a visual defect, not a collider defect.
- Review asked for narrower canopy fallback wording: the floor below the gap is safe, while a log exists under the earlier branch. Lead owns the wording refinement.
- The two-second capture cadence misses short powered fractures and rapid anticipation transitions. High-rate event captures remain necessary; broad course sheets alone are insufficient evidence for destruction quality.

### High-rate impact challenge

The initial 12 fps `impact/after-*` contact captures expose a visual acceptance failure despite mechanically correct events: shards are largely hidden behind the dog, so contact still reads as an obstacle disappearing. The lead identified the same issue. World scroll exceeds the early forward debris impulse. This must be refined and recaptured before asserting the requested powerful obliteration is delivered.

The reviewer requested visible material pieces ahead of/above the muzzle within roughly 80 ms, low harmless remains, displacement-derived rolling marks (the simulation rotation field was not yet rendered), and a visible release in the avalanche/crystal scene after impact. The canopy route and true surf safe/solid behavior are strong substantive changes; powered Texas/Ember contacts remain below the requested presentation bar in this intermediate evidence. Test success does not overrule this finding.

Presentation then added short-lived jagged original-obstacle halves and increased forward debris impulse above scrolling speed. Reinspection of all five `reduced-impact-*-contact.png` / `reduced-impact-*-aftermath.png` pairs shows visible metal fragments, powder, water droplets, timber splinters and crystal facets emerging ahead of Neet. The dog and next threat stay readable. This resolves the disappearing-effect finding in reduced mode. Final normal-mode recapture and latest background-release imagery remain the last visual checks; earlier contact PNGs should not be used to represent that refinement.

### Final visual disposition

Reviewed consecutive decoded samples from the final normal-mode `impact/after-0.mp4` through `after-4.mp4`, covering clip time 1.6–3.0 seconds at six samples per second. These are samples from the lead's 12 fps timed production sequences, not a claim of live video playback or audible inspection. The final sequences show approach, original-object split at contact, and visible forward material debris. Buddy/Neet remain readable, the next actionable obstacle is clear, and the ground line is steady. Alpine's front collapses after contact, Ember's pressure extinguishes, and Coast's rectangular background seam is absent.

The powered-destruction presentation blocker is resolved in both normal and reduced modes. The five distinct dynamic systems, substantial canopy/pipeline traversal, expressive dogs and visible contact payoff satisfy the requested implementation bar in the inspected evidence. No known consequential defect remains from this independent review. This conclusion does not establish human enjoyment, physical iPad performance, audible mix quality, or every possible input history.

### Final HUD clearance correction

Lead actual elevated-route play exposed a gap in the earlier camera check: remaining inside the viewport was insufficient when Neet's ears passed behind the HUD. The proposed 860-world-pixel minimum still left the declared visual top around 58.5 CSS pixels at 1280×720, below the HUD's 62-pixel lower edge. The lead chose a fixed 900-pixel landscape minimum for clearance without camera movement; tall tablet and portrait compositions remain unchanged.

An additional regression check now derives the highest support from the actual five dynamic courses, simulates the complete ordinary full leap with each dog's production character physics, projects its actual declared visual bounds through every rendered frame, and requires at least eight CSS pixels below the HUD at all five target viewports. Camera metadata must stay identical throughout. The targeted check passes. The final integrated suite after this correction passes **114/114**, including all 11 independent uplift review checks, with no failures or skips (18.76 seconds locally). `git diff --check` also passes.

No claim of heard audio, human enjoyment, physical-device readiness or direct real-time input execution is made by this independent review. The lead separately owns those browser checks that are available locally.
