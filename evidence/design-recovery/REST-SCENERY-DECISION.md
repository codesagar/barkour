# Recovery rest scenery decision

Status: read-only design recommendation; no runtime files changed.

## Finding

Choose **B: one restrained near-ground vegetation layer for recovery Texas and Forest**. The four cited normal-play frames confirm a composition issue rather than a gameplay gap:

- Texas 25% and 55% leave almost the full 1200-world-unit playable horizon empty. The distant cactus silhouettes are low contrast and belong to the hill layer; the single tiny plant at the far right of the 55% frame is too isolated to establish foreground depth.
- Forest 25% and 55% have ample tree mass above the route, yet the entire strip from the dog's shadow to the horizon is blank. At 55%, that empty strip makes the airborne pose feel less spatially grounded because no small-scale material passes beneath it.

A keeps the screen calm, but it also repeats the same empty lower-third composition twice per course. B can preserve the rest if the vegetation remains a sparse scale cue rather than a new subject. It should not animate independently, glow, cast a gameplay shadow, form a continuous edge, or rise to obstacle height.

## Proposed composition

Draw this only when `Background.recovery` is true, after the ground/horizon surface and before all gameplay entities. Every mark remains non-colliding and behind the dog, pickups, obstacles, and effects.

**Texas — wind-bent grass pockets**

- Show at most **two pockets** in a 1200-world-unit landscape view, separated by roughly **430–560 world units**; avoid even spacing.
- Each pocket spans **44–72 units**, with **3–5 tapered blades** rising only **16–28 units** from a baseline at `y=598`.
- Bend all blades in the same wind direction by **10–18 units**. Use two quiet values sampled from the scene, approximately `#8A7656` and `#68765B`, at **0.38–0.50 alpha**, with 2–3-unit strokes. A tiny ochre seed head is acceptable on one blade, never on every cluster.
- Keep the nearest pocket at least **150 world units ahead of the dog** in the sampled rest composition and avoid placing a cluster directly under a pickup arc. The irregular low fan must read as grass, not a spike strip or jump marker.

**Forest — fern and fallen-leaf pockets**

- Show **two fern pockets** per 1200-world-unit view, separated by roughly **360–520 units**, with one small two- or three-leaf scatter between them.
- Each fern spans **55–82 units** and rises **22–36 units** from `y=598`. Use one curved stem per frond with paired soft leaf ellipses; no pointed continuous silhouette.
- Use `#526F58` and `#718A64` at **0.42–0.56 alpha**. Fallen leaves should be 5–10-unit muted ellipses close to `y=594`, never outlined or arranged as a trail.
- Leave at least **180 units of clear horizon** around authored mushrooms, canopy supports, the acorn, and the finish. Ferns should sit below the dog's belly and never resemble a spring cap or log.

Both materials should parallax with the ground/background distance but remain deterministic. Reduced effects may reduce the count from two pockets to one; it does not need motion. These dimensions are deliberately below the current smallest obstacle silhouettes and below the 40–70-unit pickup arcs.

## Simplest playable experiment

Add one recovery-only near-ground helper in `background.js` with a track-specific branch and a fixed irregular spacing table. Do not change tracks, collision data, camera, or course timing. For the first experiment:

1. Render Texas with exactly two grass pockets and Forest with exactly two fern pockets at 1366×1024 and 1024×768.
2. Run normal `requestAnimationFrame` playback and capture three-frame sequences at Texas 15.9/16.9/17.9 and 31.9/32.9/33.9 seconds, and Forest 15.2/16.2/17.2 and 30.8/31.8/32.8 seconds.
3. Compare against the existing `final-challenge` frames. Accept B only if the vegetation provides slow lateral depth while the eye still lands first on the dog and next authored choice.
4. Reject or reduce a pocket if a new player could plausibly read it as collidable, if more than two clusters occupy the view, if it overlaps an authored object, or if the rests stop feeling visually quiet.

This is a small reversible art experiment. It addresses the repeated empty lower third without filling rests with hazards, rewards, prose, or decorative background detail.
