# Barkour — dynamic trail design

## Direction

The trail is the attraction. Landscape iPad/desktop play fills the viewport with a steady world, expressive dogs, readable environmental movement and material contact. Quiet stretches remain part of the rhythm. The interface recedes while playing; no new combat or movement inputs exist.

## Leap, ownership and recovery

The ordinary leap is immediate −960 px/s under shared 1650 px/s² gravity (about 279 px high and 1.16 seconds airborne). Holding never changes or repeats it. Intentional 160 ms buffering, concurrent-source ownership and automatic-surface ownership remain. Grounded paws trigger marked launch surfaces; an ordinary leap can bypass one. Compression/rebound animation does not add an input delay.

Explorer continues through damaging bumps with 1.6 seconds of immunity. Bumps still count against the clean-run award. Adventurer and Trailblazer retain three/two hearts and optional section practice. Practice saves no records or photos. All five trails remain open.

## Five authored journeys

| Trail | Introduction and build-up | Signature interaction | Fallback, recovery and finish |
|---|---|---|---|
| Texas Suntrail | Forgiving fences establish the full leap; tumbleweeds accelerate into the marked approach. A striped pumping gate introduces a rising/retracting collision silhouette. | A spring reaches elevated pipeline supports and a leapable gap. Super Paws breaks two industrial gates; housings release pressure at contact. | Missing the pipe returns to continuous ground. Every gate clears at its full stroke with one ordinary leap. Big-sky release and the golden arch give space. |
| Alpine Dash | Blue powder ramps show automatic lift. Snowballs visibly gather size while accelerating downhill. | A developing snow front advances two substantial banks; Super Paws bursts them into powder, or the player leaps their escape rhythm. | The snowball after a ramp leaves landing plus a deliberate leap window. No forced spring redirects the powered-bank approach. Summit ribbon and flags resolve the climb. |
| Pacific Coast | Crabs crouch, scuttle, then rest within a marked patch. | The tide draws back before a solid crest; low foam is harmless. After landing, clear timber that floats both horizontally and vertically. The powered sequence splits surf and timber. | One ordinary leap clears the largest crest; a separate leap clears timber. Long shore-breath and sunset-pier stretches remain. The background sea is scenery; only explicit foreground blue crests collide. |
| Mosswood Trail | Mushroom surfaces compress/rebound, carrying grounded paws upward. | Actual suspended canopy supports have a gap. Later branches rustle and logs fall onto marked spots, settle, then can be leapt or splintered with power. | The floor under both canopy branches and gap is obstacle-free. Falling logs settle before normal approach. Forest opening leads to the photo arch. |
| Ember Ridge | Pressure rings warn before crystals grow from harmless outlined vents. | Growth, solid hold and venting change the collision silhouette. Super Paws shatters two growing clusters and releases their pressure. | Full-height crystals remain ordinary-leap clearable. The optional high prize has a safe main route. Ember rest and prism resolve restore quiet. |

The powered surf and crystal clusters build on approach and hold solid through contact so the signature cannot silently disappear during power. Earlier surf/crystal encounters retain simulation-clock cycles and real safe states. This exception is authored, deterministic and included in the new layout identity.

## Dynamic simulation contract

`Course(track, difficulty, {dynamic:true})` selects the production dynamic manifest. Bare construction and `legacyRules` replay original layouts. Rendering reads current `worldX`, `baseY`, `width`, `height`, `active`, `warning`, and `phaseProgress`; collision uses the same geometry. Approach activation interpolates its preview crossing. Cosmetic settings never change simulation states. Course events are bounded and consumed for local audio cues.

Original v3 manifests remain unchanged. New geometry, automatic route supports, growth and timing belong to `<track>-v3-dynamic-2`. Deterministic simulation remains 120 Hz with capped stalled frames and render interpolation. No new timers or per-run event listeners are introduced.

## Camera and stage contract

Outside the menu the stage covers the browser viewport, including pause/results. The ground is always at 82% of stage height. Landscape view width is `max(1400, 900 × aspect)`; portrait view width is 900. World-to-screen scaling is uniform. Dog x remains 260 world units; only viewport/orientation changes recompute the view.

Ordinary leaps, maximum automatic launches, pipe/canopy leaps, boosts, collisions, expiry, recovery and finishes cannot alter camera scale or translation. No screen shake or time stop accompanies impacts. Existing portrait pacing/advance warnings remain, with iPad/desktop space taking priority.

## Character and material feedback

Original dog source and runtime raster files remain intact. Neet's original pack has a closed mouth throughout; each source action frame now has an inspected muzzle anchor for a derived Canvas pant/tongue. It follows the sprite's uniform transform, preserving anatomy, identity and root. Buddy retains his existing expression. Run cadence modestly increases with power; launch, landing, bump and contact use short local pose reactions. Equal gameplay bodies remain independent of presentation.

Power impacts originate at actual body/obstacle overlap. Fracture events carry material, momentum, dimensions and world contact coordinates. Timber splinters, snow/powder, water spray, crystal facets, metal/stone and brush have distinct shapes and sound envelopes. Debris is harmless, bounded to 18 simultaneous events and 1.05 seconds each, and drawn behind the dog. Reduced effects keep compact material fragments/contact marks. No per-hit camera movement or simulation pause is permitted. Power's ring, trail, timer and ending warning communicate its state without sound.

Audio is synthesized locally, gesture-unlocked, optional and suspended on pause. Impact/event cooldowns and a 24-voice cap limit repetition. A master limiter catches overlapping transients where supported. Playback requires hardware listening judgment; automated tests cover lifecycle and bounds only.

## History and keepsakes

Result v4 retains `explorer-recovery-v1`/`heart-challenge-v1`, fixed input and `equal-pet-v1`; layout provenance separates this uplift from previous v4 runs. Strict comparisons require matching track/difficulty/control/rules/course/layout/capability. Archive-before-replacement failure safety remains. Historical stars and values are read as recorded.

New photos use `barkour_finish_photos_v4_dynamic_2`, independently capped at 24. Original v1–v4 buckets and readers survive. The album labels each group. The finish records the selected dog's exact animation frame and height at crossing. PNG download remains available from memory when persistence is blocked.

## Quality decisions and evidence

The independent reviewer rejected two Alpine automatic-launch descents that intersected hazards. More post-launch spacing and removal of an unnecessary signature spring fixed them. Visual review rejected a rectangular Coast water patch and the old log under the promised safe canopy floor; both were removed. Contact-motion review requires destruction to be visible beyond the dog's silhouette, not just mathematically present.

See `evidence/dynamic-uplift/STATUS.md`, `QUALITY.md`, `SYSTEMS.md`, `PRESENTATION.md` and final `REPORT.md`. Before/after sequences, actual contact traces, real-time runs, camera metadata, persistence failures and source hashes provide bounded evidence. They do not certify physical-device performance or human enjoyment.
