# Recovery art implementation note

Owned runtime file: `js/art.js`. Original sheets, pivots, manifests, historical art branches, and character rendering remain unchanged.

Recovery-only rendering now supplies:

- Texas tumbleweed gusts and bent sage, natural `dry-wash` / `wind-brush` / `golden-hour-finish` landmarks, with the industrial piston station restricted to historical non-recovery courses.
- Alpine launch surfaces as curved wind-packed powder lips without pads, chevrons, or labels.
- Mosswood launch surfaces as mushroom caps, and canopy platforms as thick branches rooted visibly to the floor at the authored y=500 support. The highlighted upper edge is flat at the real collision plane.
- Coast tidal drift cues as a quiet waterline around clearly solid driftwood rather than an enclosing ring.
- Ember warnings as low warm fissures and a restrained volcanic seam. Recovery removes the old large pressure mound, smoke ellipses, dashed inactive silhouette, and warning triangle; historical rendering remains available.
- Recovery landmark treatments for the exact Alpine, Coast, Mosswood, and Ember style names, using low material silhouettes without runtime labels.

Evidence:

- `evidence/design-recovery/texas-target/` — controlled Texas target frames.
- `evidence/design-recovery/recovery-visuals/` — controlled production scenes for dry wash, powder, driftwood, canopy, and Ember warning. HUD text can be stale because distance is positioned directly for diagnosis.
- `evidence/design-recovery/natural-surfaces/` — isolated shape checks.

Validation:

- `node --check js/art.js` and `git diff --check -- js/art.js js/background.js` pass.
- Historical/dynamic suites: 89/89 pass (`game`, `dynamic-systems`, `uplift-review`).
- Recovery suite at handoff: 12/16 pass. The four failures are gameplay geometry/timing cases (final optional photo, Ember hard missed-power damage, Ember souvenir timing, Ember powered contact) and were reported to the gameplay owner; Canvas art does not participate in their simulation.

Known visual limit: the dry wash is deliberately shallow and safe, so its present landmark is subtle. It avoids inventing a collision ledge but may not yet create a memorable place moment. Full-course independent review should decide whether to strengthen it through non-colliding bank silhouettes and material contrast or keep the quieter treatment.
