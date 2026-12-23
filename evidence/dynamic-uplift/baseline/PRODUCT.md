# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Barkour is for casual players and dog lovers who want a friendly game in a short break. Desktop and mobile-browser play, including portrait, require no account or prior platform-game experience.

## Product Purpose

Barkour — The Great Pawventure is a simple, welcoming dog adventure with the energy of a race. Choose Buddy or Neet and an open destination, then enjoy the run: one deliberate press makes one predictable leap. Readable encounters, breathing room, playful scenery, sound and the dogs carry the excitement. A finish photo makes a keepsake. Another run is an invitation, never an obligation. Simplicity is a positive design choice.

## Positioning

Five authored, deterministic trails give an automatic runner a journey and a recognizable finish. Players can enjoy the dogs without studying hold duration or optimizing several systems. All destinations remain open, with no accounts, currency, grinding or unlock gates.

## Operating Context

- Choose a dog and destination; Go works immediately. Options contains difficulty, sound and fewer effects. Every new full run, retry and section practice uses the same full ordinary leap; there is no control-mode selection.
- Press Space, Up, or the playfield once to leap immediately. Holding neither changes height nor repeats jumps. Another deliberate press within 160 ms before landing can buffer the next full leap.
- Texas has ten authored beats; the other four destinations have seven. Encounters include ordinary hurdles, marked automatic springs, rolling/patrolling hazards and readable crystal phases, with quiet stretches between them.
- A run takes about a minute, depending on trail, difficulty, pickups and portrait pacing. Landscape is optional; portrait retains advance hazard previews.
- Arrival centers the selected dog, destination and Go. During a run, progress, treats, essential cues and active power state take priority. Scores, stars, rosettes and comparisons are optional Run details and records.
- Explorer is the welcoming default: bumps register and preserve 1.6 seconds of immunity but never end the run. Adventurer has three hearts and Trailblazer two; these optional challenges retain section practice.
- Local records and independent finish-photo buckets preserve history. Players can download a 1200×1000 PNG keepsake. Audio is optional and stops while paused.

## Capabilities and Constraints

- Static HTML5 Canvas, CSS and vanilla JavaScript; local assets, no bundler or engine migration. The preserved legacy authentication/leaderboard service is not loaded and there is no cloud sync.
- Five open destinations: Texas Suntrail, Alpine Dash, Pacific Coast, Mosswood Trail and Ember Ridge.
- Full ordinary leap: −960 px/s, gravity 1650 px/s², deterministic 120 Hz simulation. Destination and dog do not change the ordinary arc.
- Marked springs launch only grounded paws. An ordinary leap can bypass a spring. Releasing input cannot cut an automatic launch, including the photo spring. Finish input uses the same rules as the rest of the course.
- Texas's first two fences teach the same leap at their existing heights; contacts cost no hearts. Other trails retire opening guidance after their first encounter resolves. Practice uses brief contextual guidance and saves no rewards, records or photos.
- Active v3 courses contain Super Paws: temporary protection and a speed boost. Shield/magnet support remains for older content; current courses do not spawn them. Only Super Paws is taught by the current experience.
- Three stars reward finishing, collecting at least 60% of all treats and avoiding damaging bumps. All three rosettes in a completed run earn the destination souvenir. A damaging Explorer bump counts against the clean-run star even though no hearts deplete.
- New results use v4, fixed leap, explicit Explorer-recovery or heart-challenge rules and v3 course layout/capability provenance. Only matching v4 contracts compare. Original v1/v2/v3 results retain their independent keys, labels and values; no historical stars are recalculated.
- `barkour_adventure_records_v4` is current; v3/v2/classic v1 keys remain intact. Photos use independent v1–v4 buckets. The old `barkour_assisted_v2` setting remains stored but cannot restore variable controls for a new run.
- Storage failure must never prevent play or downloading the current finish photo. Unknown or incompatible records remain non-comparable.

## Brand Commitments

Buddy and Neet remain central. Preserve their original pixels, proportions, authored animation timing, common paw pivot and equal gameplay body. Speak warmly, briefly and specifically about what happened and when to press. Teach at the encounter, without a tutorial screen or hold-duration advice.

## Product Principles

1. **One action to learn.** Automatic running and one predictable leap.
2. **Teach in the encounter.** Timely text, a clear result and breathing room; sound is optional.
3. **Let the journey provide excitement.** Familiar actions, scenery, rhythm and occasional marked launches are enough.
4. **Friendly, specific consequences.** A bump gives understandable timing feedback and Explorer continues under its own rules contract.
5. **Completion is an accomplishment.** Celebrate the dog and finish keepsake; further runs belong to the player.
6. **Local-first and open.** No accounts, progression economy or locked trails.

## Accessibility & Inclusion

Keyboard, pointer and touch share the same one-press policy. Concurrent held sources form one gesture until all are released; key repeat never jumps again. Pointer cancellation ends that source without shortening the arc. Menus remain keyboard navigable; dialogs retain focus. Focus loss pauses and clears buffered input.

Reduced effects and system reduced motion limit decorative animation without hiding necessary hazard movement. Teaching remains textual with sound off. Browser zoom stays available, pause targets are at least 44 CSS pixels, and portrait hazard previews are retained. Physical-device and screen-reader playability are not established by browser emulation.

## Release candidate evidence

Current implementation and bounded verification: `README.md`, `GAME_DESIGN.md`, tests, and `evidence/gameplay-research/RELEASE_CANDIDATE_REPORT.md`. Stage A and older research remain dated history. No fixed-versus-variable study, engine migration or new platform is part of this release candidate. Physical-device play, audible mix, screen-reader playability, enjoyment and voluntary replay need hands-on judgment; deterministic tests and browser emulation cannot establish those claims.
