# Recovery souvenir and Forest implementation evidence

Status: **implementation evidence, not acceptance**. Runtime ownership was limited to `js/art.js` and `js/background.js`; source art was not changed.

## What changed

- `Art.souvenir(..., recovery = false)` keeps the historical path byte-for-byte inside the false branch. Recovery souvenirs use a still, restrained double-ring frame and five larger place silhouettes at the authored 28-world-unit size: Texas five-petal star rosette, Alpine six-arm snowflake, Coast ribbed fan shell, Forest capped acorn with nut and stem, and Ember three-face prism. There is no pulse or glow.
- `Background` now exposes `recovery` and `journeyProgress`. Only recovery Forest selects the new tree layout. Deterministic irregular spacing, height, crown overlap, trunk width, and branches break the repeated lollipop cadence. From journey progress `.82` to `1`, central trees fade and move outward gradually; edge trees and the existing ground remain. Historical Forest still uses its original branch.

## Production evidence

Matched controlled production renders at 86% course distance:

- `souvenir-forest/1024x768-before.png` and `souvenir-forest/1024x768-after.png`
- `souvenir-forest/1366x1024-before.png` and `souvenir-forest/1366x1024-after.png`

The after frames are visibly quieter than the before frames: crown sizes and tree intervals vary, and the middle opens without adding foreground silhouettes. These controlled stills manually place course distance and therefore should not be used as HUD/progression evidence.

All five actual recovery pickups were rendered by the production game at 1024×768, with each souvenir left at `size=28` and placed around screen x=430:

- `souvenir-forest/icon-0-texas.png`
- `souvenir-forest/icon-1-alpine.png`
- `souvenir-forest/icon-2-coast.png`
- `souvenir-forest/icon-3-forest.png`
- `souvenir-forest/icon-4-ember.png`

At this scale, the Texas petal rosette, Alpine snowflake, Coast shell, Forest acorn cap/nut, and Ember prism remain distinct. The frame stays close to the treat scale and does not compete with the dog.

Normal production `requestAnimationFrame` motion was reviewed for eight wall-clock seconds from 80% Forest progress. Captures at `1024x768-motion-mid.png` (about 87%) and `1024x768-motion-late.png` (about 94%) show a gradual opening rather than a pop. The final probe reached 95.1% with `background.recovery=true` and matching `background.journeyProgress`. Tree motion stayed deterministic; no shimmer, new foreground hazard silhouette, or busier finish composition was observed. The finish structure itself remains visually dominant at the right edge.

## Verification and limits

- `node --check js/art.js`
- `node --check js/background.js`
- `git diff --check -- js/art.js js/background.js`

The comparison establishes legibility and density at 1024×768 and 1366×1024. It is an implementation review, not owner acceptance. The controlled icon shots relocate the camera relative to the authored pickup but do not alter icon size or drawing code.
