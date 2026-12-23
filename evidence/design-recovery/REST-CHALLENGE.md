# Texas and Mosswood rest-scenery challenge

## Decision

**Keep B.** The sparse grass and fern pockets are a small, visible improvement to the quiet beats at both 1366x1024 and 1024x768. They give the ground plane a passing near-field layer and make the rests feel slightly more authored. They remain subordinate to the dog, pickups, and real hazards, and I did not mistake them for collision objects during normal play.

This does not fully resolve the original integrated-review objection. The rests still devote most of the frame to backdrop, and the player still has no new action during them. B improves composition without changing course rhythm; it should be described as a modest refinement rather than a transformed beat.

## Method

I reviewed production B from actual course starts at normal `requestAnimationFrame` timing, using real Space keyboard events. I ran Texas and Mosswood with Buddy at both CSS viewports, 1366x1024 and 1024x768. Each course completed normally in 53.1-56.0 seconds.

For a direct A/B, isolated browser contexts intercepted only `js/background.js` and served the preserved `evidence/design-recovery/rest-scenery/background-A.js`. Production files were not changed. A and B used the same repeating 1.45, 1.85, 2.20, 1.65, 2.50 second input cadence. Captures were taken on first progress at or above 25% and 55%; no teleport, simulation stepping, or time scaling was used.

## Findings

### Texas

At 1366x1024, the 25% `Canyon bend` frame was captured at 17.2 seconds in both variants. A has a completely unbroken sand edge. B adds two low, muted grass pockets behind the dog's collision plane. At 55% `Big sky`, captured at 33.1-33.2 seconds, B again adds a few narrow blades near the lower horizon.

The change helps because the marks cross the screen at a nearer parallax depth than the cactus silhouettes. They visually connect the ground to the landscape without filling the open sky. They do not read as hazards: they have no collision shadow, outline, warning cue, vertical mass, or treat relationship, and their height stays well below the dog. The 1024x768 frames preserve that distinction; the clusters remain sparse and do not crowd the reduced width.

The improvement is limited. Texas at 25% and 55% is still an intentionally quiet dog-plus-landscape composition. B removes the most sterile edge but does not create a visible route decision or consequence.

### Mosswood

At 1366x1024, the 25% `Mossy hollow` frame was captured at 16.6-16.7 seconds. B adds small fern pockets along the back edge of the trail. At 55% `Living canopy`, captured at 32.0-32.2 seconds, a fern pocket passes beneath the airborne dog and supplies a plausible near-ground depth cue.

The ferns belong to the forest palette and are more successful than the Texas grass because their clustered silhouette adds place identity as well as parallax. They remain clearly scenic: low contrast, no shadow, no warning treatment, and positioned behind the playable baseline. At 1024x768 they stay separated from the visible treat arc and do not suggest a jump target.

The 55% airborne pose can still look uncaused in a single frame because the rebound source has already left the view. B helps the ground feel inhabited but does not solve that motion-context limitation.

## Evidence

Normal-time A/B frames are in `evidence/design-recovery/rest-scenery/final-challenge/`:

- `A-texas-{1366x1024,1024x768}-{25,55}.png`
- `B-texas-{1366x1024,1024x768}-{25,55}.png`
- `A-forest-{1366x1024,1024x768}-{25,55}.png`
- `B-forest-{1366x1024,1024x768}-{25,55}.png`

All eight runs reached `Good dog, Buddy.` results. The evidence is viewport emulation, not a physical tablet.
