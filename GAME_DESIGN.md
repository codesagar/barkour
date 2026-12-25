# Barkour — a dog's afternoon adventure

## Direction

Choose a companion, discover a place, make satisfying leaps and bring home a photograph. The dogs are the emotional center. Quiet procedural scenery, natural material silhouettes and a restrained cream/forest interface support them. Remove an unconvincing addition instead of compensating with more labels, particles or mechanisms. Clean must still have anticipation, action, consequence and rest.

The picture is drawn at the screen's own sharpness, up to 3840 pixels wide (1000 with Fewer effects). Far scenery is solid and flat: no pale veil over the hills, nothing see-through behind the trail, and sunbeams stay behind the trees.

Owner feedback rejected the prior Neet tongue and Texas machinery. Those decisions and the favorable older reports are superseded. The current game uses original dog expressions and removes the industrial Texas interaction entirely.

## Leap, ownership and recovery

An average dog's full leap is −960 px/s under shared 1650 px/s² gravity (about 279 px high and 1.16 seconds airborne). Holding never changes or repeats it. Intentional 160 ms buffering, concurrent-source ownership and automatic-surface ownership remain. Grounded paws trigger timber ramps, powder lips or mushroom launches at −1240 px/s (about 466 px high and 1.50 seconds airborne); jumping before them bypasses them.

What a leap depends on (`js/dog-body.js`), kept to subtle differences:

- **Gathering.** A press starts a 0.26 s take-off that grows out of the running stride. The dog hurries the rest of that stride along to the next landing of its hind paws, gathers low over them while the front already rises, and springs nose up. The body tips over at the top of the leap and comes down nose first. The wait is the same wherever in the stride the press comes: if it changed with the stride, some take-off moments could not be reached at all. Pressing again meanwhile does nothing. If the ground ends first, at a ledge or cut bank, the dog leaps from the edge. A ramp, lip or mushroom reached meanwhile takes over.
- **Build.** Each dog has a trunk length, leg length and mass around 1. Lighter and longer-legged dogs leap higher. Neet reaches about 106% of the average height and Buddy 94%. A longer dog has a longer collision body, and a taller one carries its belly higher. Any numbers are clamped so a trail stays fair.
- **Momentum.** It is gone on landing and back after 0.62 s of running, about one stride. A leap asked for before landing takes 0.29 s to leave the ground and reaches about 13% less height, so it is also shorter.
- **Launchers** throw every dog on the same arc, because the ledges ahead are built for it.

Measured on recovery-4 with Super Paws missed and one fixed press timing per run, the unbroken range of clean timings averages 565 ms for Neet and 447 ms for Buddy, against 561 ms with the old equal, instant leap. The tightest is Buddy at the first patrolling crab on Coast Explorer, 280 ms. The press comes about 0.26 s earlier than for an instant leap.

### The dog you see

The physics moves one point. A skeleton (`js/dog-rig.js`) follows that point and the shape of the trail, and the dog's painted parts are stretched over it (`js/dog-shell.js`). It never feeds back: with it or without it, a run is the same to the last digit, and a test holds that.

The forelegs hang where a real dog's do: the point of the shoulder sits at the front of the chest, a still dog's forepaws stand under it, and the elbow stays close to the ribs. The upper arm folds back as the legs gather but doesn't reach level at a run.

Chest and leg are one skin. Trunk and legs come from one painting of the standing dog, and the top of each leg hangs on the ribs and hands over to the leg's own bones on the way down, so the throat runs into the breast and the breast into the foreleg as one line in every pose. The trunk under it gives way with the legs. Buddy's coat hangs over the join; Neet's is short, so the shape itself has to be right.

- Paws stay where they land until they leave the ground. They land on trail only. Past the end of a ledge or ramp a leg reaches out into the drop.
- The last half second of the countdown is the dog's start. It waits about 70 px behind the line, crouches, pushes off and crosses the line at full speed as play begins. The clock, trail and records start at the line as before.
- Landings, ramps and hills move the body over several steps, never in one.
- Where WebGL2 is missing, or while it is lost, the earlier sprite dogs are drawn and the countdown ends without a run-up.

To add a dog, give it a build in `js/dog-body.js`, a part sheet, a painting of it standing and one of its trunk without legs, and their fit in `scripts/build-dog-shells.py` and `js/dog-shell-data.js`. It then runs, leaps and lands with no code of its own.

Replays under older rules (`legacyRules`, `historicalDynamic`) keep the equal body and the instant leap.

Explorer continues through bumps with 1.6 seconds of immunity. Damage still counts against the clean-run award. Adventurer and Trailblazer retain three/two hearts and optional section practice. Practice saves no records or photos. All five trails remain open.

## Five journeys

| Trail | Teaching and variation | Place moment and resolution |
|---|---|---|
| Texas | Forgiving fences teach the leap; three rolling tumbleweeds vary their approach speed. | A timber ramp launches into an elevated log route with a deliberate gap leap and a safe wash floor beneath. Super Paws scatters two closely grouped tumbleweeds. Big sky separates the phrases; a voluntary final leap can make an airborne photo. |
| Alpine | A powder lip lifts grounded paws into a high reward arc; a later launch lands on a snow shelf with a deliberate gap leap. | One constant-size snowball descends continuously from a fixed mountain shoulder before rolling across the trail. Two spaced static low snowbanks have a leap fallback and a compact powder burst under power. Snowfield quiet follows the early teaching moment. |
| Coast | Crabs pause and scuttle; driftwood remains visibly solid on the sand. | Optional treats invite a leap along the shore. One powered timber break resolves the sequence. Water never collides in the recovery course. |
| Mosswood | Mushrooms rebound grounded paws. An acorn line invites a deliberate leap. | One rooted branch route has a real gap and a clear ground fallback. Fallen timber supplies the power moment; the canopy opens toward the finish. |
| Ember | Quiet crystals and solid crystals establish changing states, with ordinary basalt leaps between. | One powered crystal cluster fractures. A returning crystal that could grow under the player was removed from the recovery layout after a repeatable HARD collision trace. Warm-stone quiet leads to the last optional reward. |

Optional rewards are three souvenirs per trail and extra treats, without an economy. They are safe to miss and must be readable as invitations. The final photo captures the player's actual pose; no automatic finish spring substitutes for the final input.

The midpoint critique found long empty intervals after decluttering. Recovery-2 trims four nominal seconds from the common final wait while retaining the collectible-to-finish relationship. It moves Texas's wash and Mosswood's reward/canopy episodes earlier and adds a short optional coastal treat arc. This is a pacing change with separate provenance, not a higher hazard count. Exact research, rejected alternatives and acceptance evidence are in `evidence/design-recovery/`.

Sparse grass and fern pockets add near-ground depth in Texas and Mosswood without collision or extra input. A fresh A/B review found a modest improvement, not a new gameplay beat. The remaining quiet rests are intentional; the shared course structure is a replay-variety limitation rather than a reason to add more systems.

The owner’s next playthrough rejected Alpine’s apparent random spawning and clutter, and the loss of exciting ramps/log traversal. Recovery-3 restores materially higher launches and raised landings on Texas, Alpine and Mosswood. Alpine now has one constant-size sphere with a fixed downhill source; its power snowbanks no longer grow or carry moving plumes. Coastal crabs and Ember geometry are unchanged. Historical variants remain intact.

Recovery-4 (terrain-1) re-authors all five trails around how the dogs move. The ground is no longer one flat line: each trail has benches, banks, dunes or terraces the dog climbs and descends on foot, and cut banks it drops from. Timber, powder and dune ramps are climbed and launch from their lip, so the motion layer has real inclines, step-offs and landings of different heights to express. Hazards sit only on level ground and never within 0.9 nominal seconds after a drop, so a landing always leaves a full ordinary-leap lead. Clock-phased hazards (crabs, crystals, drifting timber) keep their tuned times; each trail still has three souvenirs, one Super Paws moment with an ordinary-leap fallback, and a final leap through the finish.

## Deterministic course contract

Production constructs `Course(track, difficulty, {recovery:true})`, selecting recovery-4 (`<track>-v3-recovery-4`) for all five trails. Explicit `recoveryRevision:1`, `2` or `3` selects the preserved earlier geometry, which compiles byte-identically to before terrain existed. Terrain is a list of `[nominal seconds, height]` knots above the base ground (y=600), eased with smoothstep; an equal pair of times is a drop-off. The validator rejects step-ups and slopes steeper than 0.62 rise per run at Explorer pace. Grounded paws follow terrain that falls up to `TERRAIN_FOLLOW` (8 px) per step; any larger drop becomes a fall. `{dynamic:true}` selects historical dynamic-2; bare construction selects historical elevation-1. Rendering and collision read the same current obstacle geometry. Cosmetic settings cannot change hazard phase or support geometry.

The simulation uses a fixed 120 Hz step, caps stalled frames and interpolates rendering. Course events, fragments and particles are bounded. No per-run event listeners, new combat input or engine migration are introduced.

## Framing and expression

The stage fills the browser viewport during play, pause and results. Ground remains at 88% of stage height on recovery-3 and recovery-4 landscape trails, 82% on unchanged trails and portrait. Recovery landscape view width is `max(1200, 820 × aspect)`; portrait is 900. Scaling is uniform. Dog x stays 260 world units. Only viewport/orientation changes recompute this composition; jumps, boosts, bumps and launches do not.

The closer framing keeps the dogs readable. The three revised traversal routes have supports at y=450; their boosted arcs and ordinary leaps from a ledge fit the fixed landscape camera. Both dogs retain all original run/jump/idle frames and stable roots. Buddy's pant is in the source art; Neet's muzzle is closed. No facial attachment is drawn. The run cadence and brief landing/bump reactions remain; no frame culling was justified by the continuity review.

Routine gameplay instructions and route diagrams are removed. Brief opening, bump, collection and power feedback remain. Progress labels use place names. Results highlight an actual moment from the run and name the next destination.

## Contact and sound

Super Paws gives six seconds of protection and an eased 20% speed boost. Missing it leaves ordinary-leap solutions. Destruction originates at body/obstacle contact, with brush, timber, powder and crystal fragments. Debris is harmless, capped at 18 events and 1.05 seconds per event, and drawn behind the dog. Reduced effects retain compact fragments. No screen shake or simulation pause accompanies contact.

Audio is local synthesis, gesture-unlocked, optional and suspended on pause. Cooldowns and a 24-voice cap limit repetition. Lifecycle checks are engineering evidence; audible mix quality remains unverified without hardware listening.

## Keepsakes and history

Version-4 results carry explicit Explorer/challenge rules, course layout and body capability: `dog-bodies-v1` now, `equal-pet-v1` for runs from before the dogs had their own builds. Comparisons require matching provenance. Replacement must archive the exact incompatible record successfully first. Historical stars and values are read as recorded.

Current photos use `barkour_finish_photos_v4_recovery_4`, independently capped at 24; earlier recovery-3 and recovery-2 photos appear together as earlier trail memories. Every earlier bucket and reader remains available. A photo freezes the actual animation frame and normalized height at crossing, plus, when present, the motion layer's drawn pose (frame, pitch, squash); malformed motion data is dropped and the sprite frame renders instead. A painted dog also stores its whole pose as a short list of numbers, checked the same way, so the picture shows the exact stride or leap. Photos from before the painted dogs keep their sprites. The static composition adds headroom for a high pose without changing its recorded height or live camera. Export is 1200×1000 PNG and remains available when persistence is blocked.

## Evidence and acceptance

Tests reject physics, timing, input, framing and storage regressions. They do not establish natural expression, artistic cohesion or enjoyment. The recovery workflow combines actual normal-time keyboard/pointer runs, production-size frame inspection, controlled diagnosis and independent critique. Timed frame sequences are labeled separately from real-time videos.

`evidence/traversal-revision/REPORT.md` records the subsequent owner-directed correction; `evidence/design-recovery/REPORT.md` preserves the earlier decision/evidence index; `STATUS.md` preserves the milestone record. The baseline source, hashes and videos are preserved there alongside decision notes, the rejected midpoint, browser/resource checks and the later candidate. Physical iPad behavior, audible mix quality and human replay appeal remain outside what browser automation can prove.
