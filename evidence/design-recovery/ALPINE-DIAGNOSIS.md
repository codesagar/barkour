# Alpine movement and silhouette diagnosis

Status: read-only diagnosis and experiment recommendation; no runtime files changed.

## Evidence reviewed

- Production source: `js/art.js` (`launch`, recovery Alpine landmarks, `destinationEvent`, `dynamicCue`, `obstacle`) and `js/tracks.js` dynamic state/manifest definitions.
- Existing normal-time challenge stills at 25%, 55%, and 85%.
- Six frames extracted without alteration from `final/realtime/alpine-neet.webm` at 16, 18, 29, 31, 38, and 40 seconds into `alpine-diagnosis/`.

## What is collidable and what is decorative

The current screen does not make this distinction reliably:

- **Collidable snowball:** the single shaded round sphere drawn by `Art.obstacle(type='snowball')`. `snowball-growth` moves it left up to 200 units, grows it from 36 to 96 units, and rotates it. Its collision remains in the ground lane.
- **Decorative snowball slope:** `Art.destinationEvent` draws a 470-unit-wide filled triangular snow chute behind every visible Alpine snowball or avalanche obstacle. It is anchored to the obstacle's current `x`, so it travels horizontally with the snowball rather than remaining attached to a mountain origin.
- **Decorative speed cue:** `Art.dynamicCue` adds three horizontal strokes beside any snow/avalanche mechanism. These move with the obstacle and resemble another small surface or motion object.
- **Collidable cornice banks:** the two ground snowpiles in `cornice-break`; these are the actual smash/leap targets.
- **Decorative avalanche bulk:** for each bank, `destinationEvent` adds the same large moving triangle plus seven overlapping snow ellipses. Because there are two banks, the scene can show two triangles, fourteen cloud shapes, two collidable snowpiles, and two sets of speed bars.
- **Decorative ground landmark:** `cornice-break` also draws a 420-unit-wide low snow ridge touching the ground plane. It has no collision but looks more traversable/collidable than the actual banks.
- **Traversable powder surface:** the recovery `snow` launch is a real auto-launch trigger, but its visible lip is only about 22–31 units high and roughly symmetrical. At normal size it reads as a low drift rather than an exciting directional ramp.

## Specific failure

At video frame 29 seconds, the collidable ball first appears as a small sphere at the foot of a very large clean triangular slope. By 31 seconds the sphere has grown and moved left, but the entire triangular slope has moved left with it. There is no stable source point on a background mountain and no continuous descent: the mountain-shaped decoration materializes with the ball and follows it along the flat lane. This produces the owner's “random spawning” reading.

At 38–40 seconds, the power-bank sequence is more ambiguous. The actual low bank is surrounded by a large triangle, pale crescent/ellipse clouds, a separate ground ridge, and horizontal bars. Several shapes touch the same ground line while only one has collision. The decorative plume is visually larger than the object the player must understand.

## Recommendation

Do **not** try to solve the current behavior by adding another decorative ball, more powder particles, or a denser mountain. A true mountain descent needs one object with one continuous path. The lowest-risk release correction is to simplify the current snowball and restore traversal emphasis; a true descent can be tested as one bounded encounter.

### Preferred bounded experiment: one true descent encounter

Apply this only to the `snowball-carry` beat first:

1. Give its single snowball a source notch fixed at `originX + 220`, approximately `y=365` in world coordinates. The source must remain fixed in world space while the camera moves.
2. Move the **same sphere** down one cubic path over about 1.25 seconds: from `(originX + 220, 365)` through a shallow side-slope curve to `(originX, ground - radius)`. Grow it from about 28 to 76–90 units during descent.
3. Keep collision inactive while it is above the lane. On landing, enable the existing collision silhouette and roll the same sphere left about 170–200 units over roughly 1.5 seconds. No handoff to a second sphere.
4. Behind it, draw only two thin, low-contrast powder-groove contours from the fixed source notch to the landing point. Do not fill a triangle. The groove is scenery; the shaded round sphere is the only solid object.
5. Remove the snow/avalanche horizontal speed bars for this encounter. Rotation, ground shadow after landing, and a short powder wake behind the sphere are enough to show motion.

Acceptance evidence should show a normal-time sequence at approach, upper slope, mid-descent, landing, and roll at both 1366×1024 and 1024×768. Reject it if the sphere can hurt the dog before landing, if two sphere silhouettes appear, if the path slides with the sphere, or if the groove reads as a platform.

This is coherent but crosses art and dynamic gameplay state. It should remain a single-encounter prototype until collision timing and player comprehension pass.

### Safer simplification if the trajectory prototype is not clean

Remove the `destinationEvent` triangle from `snowball-growth` and keep the ground snowball alone with its existing rotation, shadow, and a short 60–90-unit powder wake contained behind it. It will read as an incoming rolling obstacle rather than a mountain avalanche. This is less ambitious, but materially clearer than the current false origin.

For `cornice-break`, simplify regardless of the snowball choice: remove the per-bank triangles and ellipse clouds, remove the ground-touching decorative `cornice-break` ridge, and let the two collidable snowpiles be the only snow walls. The star aura and fracture already communicate powered impact.

## Restoring traversal excitement

The current recovery ramp is too shallow and symmetric. A follow-up art-only experiment should make the real 132-unit powder trigger visibly directional: flush with the ground on approach, rising in one broad curve to a 34–42-unit right lip, with one cool-blue underside and a soft landing shadow. Keep its authored trigger and launch velocity unchanged. This restores a readable ramp/launch action without reintroducing machinery or inventing another collision plane.

A strong Alpine sequence would then be: obvious powder ramp → airborne reward line → one coherent descending/rolling snowball → two clean powered snow walls. Crabs should remain unchanged.
