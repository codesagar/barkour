# Texas dry-wash comparison

## Method

Captured the real recovery Texas run at normal speed in isolated Chrome contexts at 1280×720 and 1024×768. Neet ran from the start with ordinary keyboard leaps under the same obstacle policy; both A and B arrived damage-free at the matched wash distances around 34.8 seconds. No runtime source was changed.

- A: current low wash strokes and two sage clumps.
- B: isolated override adding one broad rear bank, about 830 world units wide and 95 units high, faded before the continuous ground line. It used the existing Texas palette, one light crest, no collision, labels, platform, or new mechanics.

Matched frames are in `evidence/design-recovery/dry-wash-experiment/`, especially:

- `1280x720-{A,B}-approach.png` and `1280x720-{A,B}-arrival.png`
- `1024x768-{A,B}-approach.png` and `1024x768-{A,B}-arrival.png`

## Observation

A is unambiguous but barely establishes a place. At the 56% approach, only a sage clump and two nearly horizontal scratches enter from the right. At 58%, they remain below the dog's body and do not visually connect to the optional reward line. The ground is clearly continuous, but “dry wash” is mostly conveyed by HUD copy.

B improves anticipation: its crest enters before the reward arc, gives the middle distance a local silhouette, and survives both viewport sizes. The dog and rewards remain unoccluded because the bank is drawn behind them. However, the light continuous crest is the strongest part at displayed size while the filled mass blends into the existing hill. The result resembles a long traversable ledge or a collision boundary despite being non-colliding. At 1024×768 this ambiguity increases because the crest compresses into a single clean line close to the route. B therefore replaces emptiness with a false affordance.

## Recommendation

Do not ship prototype B. Keep A for the current candidate unless there is time for one more small visual experiment. A is honest and safe; B's platform-like crest conflicts with the one-button spatial language.

If refined, use a split-bank B2 rather than a continuous rear ledge: one low eroded bank occupying the far-left third and a second occupying the far-right third, each 35–55 screen pixels high at desktop, with a visibly open central channel at least 420 screen pixels wide. Use filled shapes with soft broken tops and no traced continuous crest. Place the optional rewards over the open channel/rim transition, not directly along an edge. Keep the foreground ground color uninterrupted across the entire screen. This would add a memorable wash silhouette while preserving a clear safe floor and avoiding platform or hazard ambiguity.

Uncertainty: these are browser viewport captures, not a physical tablet. The conclusion is strong at both tested sizes because the same misleading continuous edge remains the dominant B feature.
