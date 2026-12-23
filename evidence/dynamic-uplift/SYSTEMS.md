# Dynamic systems implementation

## Contract

- Production creates `new Course(track, difficulty, { dynamic: true })`. Bare construction and `dynamic:false` preserve every original v3 manifest and elevation-1 layout for historical deterministic playback.
- New layout identity is `<track>-v3-dynamic-2`. Compiler/course version remains 3, result version remains 4, equal-pet-v1 capability and Explorer/challenge rule identifiers are unchanged. Layout identity separates scores and awards.
- `Course.update` owns deterministic geometry. Dynamic obstacles expose `mechanism`, `state`, `active`, `warning`, `phaseProgress`, `baseY`, `width`, `height`, and `worldX`. Bounds and rendering must use the same current geometry; inactive wave foam and outlined vents are harmless.
- Global cycles depend only on simulation time. Approach-triggered movement uses an interpolated preview-boundary activation time. Reduced effects never modify gameplay states.
- `triggerSurface(surface,time)` returns true once, sets used/usedAt and physical presentation compression/rebound. It does not delay launch or modify buffered-input ownership.
- `drainEvents()` consumes anticipation, safe/solid, and launch events; unread events cap at 48. No timers, listeners, or asynchronous simulation mutation are introduced.

## Distinct physical sequences

- Texas: tumbleweeds accelerate and roll into the approach; a rising/retracting striped piston introduces the machinery; longer elevated pipeline/gap; two pumping gates form the powered breakthrough. All gate heights remain ordinary-leap clearable. Ground below the pipeline remains a continuous fallback.
- Alpine: snowballs gather size and accelerate; launch-variation snowball is moved to 2.8 nominal seconds after the ramp to provide landing and another deliberate leap; the avalanche front grows and advances two substantial snowbanks. Banks stay separated for a missed-star fallback. No automatic launch is inserted into the powered banks.
- Coast: crabs crouch then scuttle inside a marked patrol; timed surf changes between harmless foam and solid crests; driftwood floats vertically and horizontally with its collider. The powered wave builds on approach and holds a crest for reliable physical contact, followed by timber.
- Mosswood: spring compression/rebound leads into actual elevated canopy supports with a gap and continuous ground fallback. Rustling logs fall under gravity-like acceleration, settle well before contact, then can be leapt or splintered by power.
- Ember: pressure rings precede crystal growth, followed by full solid growth, venting, and safe outlines. Powered clusters build on approach and hold a solid state for reliable shattering; ordinary leaps clear them without the star.

Existing inviting first encounters, route options, relaxed recovery beats, and photo-spring finishes remain. Dynamic layouts modify authored primitive geometry without mutating historical manifests.

## Persistence

- The v4 record reader recognizes both exact historical and dynamic layout patterns. Records compare only with matching rules, course/layout, and capability.
- Saving a dynamic result over an incompatible old v4 result archives the original first. An archive write failure leaves the original record bytes intact and returns an unsaved result. Old awards are not carried into the new layout.
- New photos use `barkour_finish_photos_v4_dynamic_2`, independently capped at 24. `getDynamicFinishPhotos()` and `getFinishPhotoBuckets().dynamic` expose them. `getV4FinishPhotos()` remains the untouched original-v4 reader; old photo bytes and caps remain intact.

## Validation and challenge fixes

- `tests/dynamic-systems.test.cjs`: six targeted tests cover legacy/new dispatch, five distinct mechanics, geometry/collider agreement, real safe states, frame-partition approach equivalence, bounded events, canopy support/fallback and one-shot springs, archive-before-replacement, blocked archive safety, independent photo buckets.
- Independent review found two Alpine forced-landing collisions. Fixed by increasing the post-launch snowball spacing and removing the avalanche ramp. Missed-power runs then completed across all tracks, difficulties and dogs.
- Existing powered-contact test revealed a phase-dependent Ember cluster could be harmless during Super Paws. Powered surf/crystal signature obstacles now use an approach-triggered build that holds solid through contact. Their introductory timing cycles remain time-dependent.
- Visual and physical-device judgments belong to lead playtesting, not these automated proofs.

- Visual challenge found the old second-rebound low log remained under the new canopy despite instructions promising safe ground. Removed it from the dynamic manifest only; canopy launch/support/gap remains the interaction. Updated canopy cues and added an explicit obstacle-free floor assertion alongside preservation of the historic log.
