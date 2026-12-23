# Illustrated world pass

> September 15 update: the owner preferred the earlier quiet backgrounds. The game now uses procedural scenery only; these painted assets and their provenance are retained as an archive and are not loaded at runtime. See [finish-photo follow-up](FINISH_PHOTOS.md).

## Origin and integration

The integrated world combines five original generated painted panoramas with code-native Canvas 2D hazards, ground, shadows and effects in `js/art.js` and `js/background.js`. No purchased assets or external fonts were added. See [asset provenance, exact prompts and export contract](../assets/scenery/ASSETS.md). Buddy and Neet retain their original source pixels, identities, authored frame order/timing and common paw pivot. The runtime now uses the existing 256px run/jump exports with 512px idle art; source rectangle scaling does not change world-space frame geometry.

Texas establishes the material direction: warm sandstone strata, fine fixed brush marks, straw layers in the tumbleweed, cactus surface flecks, a narrow light band on the trail, and short contact shadows. Upper-left highlights and a left-side sun provide a consistent light direction. Remote scenery is softened with an atmospheric veil; background hazard-shaped plants use low opacity and sit behind the trail.

The same direction carries across destinations: layered snow and frosted rolling snowballs for Alpine; warm wood grain and shell highlights beside quiet water for Coast; bark, moss and shaded trunks for Mosswood; faceted mineral surfaces and restrained ember particles for Ember. Fine ground marks remain below the paw line so they do not imply holes, platforms, or collisions.

## Additive drawing API

- `Art.material(type, track)` returns the material colour for small gameplay particles. `track` accepts an id or track object.
- `Art.obstacle(...)` retains its interface and adds `snowball` plus `phaseCrystal` as a crystal drawing alias.
- `Art.launch(ctx, x, ground, width = 110, kind = 'spring', ready = true)` draws a low launch surface with upward chevrons. Use only for simulated launch surfaces.
- `Art.phaseCue(ctx, x, ground, width, height, active, warning = false)` draws a stable state outline and symbol. It does not choose or animate collision state.
- `Art.souvenir(ctx, x, y, size = 28, track = 'texas', time = 0)` draws a scalloped destination seal visually distinct from treats and power icons.

Phase information uses geometry as well as colour. Souvenirs and launch chevrons remain readable without animation or audio. The unused `time` argument on souvenirs is retained for caller consistency; the seal is deliberately stable.

## Motion and rendering budget

`Background.reducedMotion` freezes both explicit draw offsets and internally accumulated parallax/weather time. `Background.lowQuality` reduces stars, clouds, scenery, water rows and weather particles, and disables sandstone strata and fine foreground grain. Gameplay objects are not removed by this fallback.

The five scenery WebPs total 554,940 compressed bytes. Each is approximately 3.26MiB decoded; the two-image cache retains about 6.52MiB. Character decode estimates fell from 52MiB to 22MiB by choosing the original smaller gameplay exports. The final portrait backing canvas was 640×899 (about 2.2MiB RGBA), uniformly mapped to the visible 370×520 playfield. GPU copies and browser caches are additional. Procedural illustration uses gradients and bounded loops. Full quality adds approximately 200 tiny ground marks, 10 ground strokes and up to 15 sandstone strata paths; low quality omits these. Obstacle grain is fixed and bounded (at most 40 marks per textured obstacle), avoiding random shimmer. Ground grain repeats in continuous 160-world-pixel tiles so crossing a scroll wrap does not reshuffle it.

## Validation and limits

`node --check js/art.js` and `node --check js/background.js` pass. These checks establish parse validity only. The integrated pass inspected native desktop, portrait and landscape screenshots, moving collision bounds, launch visibility and reduced-motion behavior. Final independent review found no blocking visual defect in its inspected scope. Measured browser timing and asset limits are in [validation](VALIDATION.md). Real-device frame times, cross-browser rendering and a listening assessment remain unestablished.
