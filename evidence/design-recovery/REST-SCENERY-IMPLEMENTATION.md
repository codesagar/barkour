# Recovery rest scenery playable experiment

Status: implementation evidence for independent review, not acceptance.

## Source change

Only `js/background.js` changed. The pre-experiment A source is preserved as `rest-scenery/background-A.js`.

Recovery Texas now draws a deterministic two-pocket maximum of short wind-bent grass blades. Recovery Forest draws a deterministic two-pocket maximum of soft fern fronds with two low fallen leaves. Both use a 1600-world-unit repeat with two irregular offsets, remain 16–34 units high at the ground horizon, and are painted by the background before every gameplay entity. They have no collision, gameplay shadow, independent animation, glow, or gameplay state. Historical courses and the other three recovery destinations do not enter the branch. Low quality reduces blade/frond detail.

## Comparative evidence

`rest-scenery/{1366x1024,1024x768}-{A,B}-t{0,3}-{25,55}.png` is a controlled A/B diagnostic. A was supplied by intercepting the preserved `background-A.js`; B loaded current production source. Each page used normal `requestAnimationFrame` for 900 ms after controlled distance/time placement. These images contain countdown/toast artifacts and are **not ordinary full-run evidence**.

The clean comparison shows the intended delta: A has an uninterrupted horizon; B adds no more than two muted, low pockets. Texas remains very sparse—the five parallel grass curves are visible mainly as a slow ground-scale cue. Forest fern fans read more clearly but stay below the paws and far below mushrooms, canopy supports, and obstacle height.

## Actual-start normal-time evidence

`rest-scenery/{1366x1024,1024x768}-B-full-t{0,3}-{early,late}.png` comes from four production pages started at the real course origin. They ran continuously under normal `requestAnimationFrame`; Playwright sent real Space key presses on a varied cadence. There was no teleport, state mutation, time stepping, or simulation stepping. `full-run.json` records source method and state.

Captured states:

- Texas early: 26.0%, 14.64 game seconds, 0 bumps.
- Texas late: 56.0%, 30.64 game seconds, 2 recoverable bumps.
- Forest early: 25.5%, 13.90 game seconds, 0 bumps.
- Forest late: 55.8%, 29.54 game seconds, 0 bumps.
- Every capture was `PLAYING`, countdown 0, at the production 1200-world-unit landscape camera. Both viewport sizes completed without page errors.

## Comparative visual finding

B improves ground scale without making the rests dense. The dog, hills/trees, and next authored reward remain the first readable layers. Grass is deliberately weaker than the existing Texas agave/landmark vegetation, so it does not become a jump cue. Forest ferns are recognizable at both sizes, but their soft paired leaves and 34-unit maximum height do not resemble a mushroom cap, log, or platform. During continuous motion the pockets translate with background distance and do not flicker or pulse.

The late Forest frame can place a fern beneath the dog's broad screen region. Because the fern is behind the dog, lacks an outline/shadow, and remains below paw height, it reads as ground cover in this implementation review; this remains a useful focus for the independent reviewer. The Texas grass is visually subtle enough that a reviewer may reasonably prefer slightly fewer or stronger blades, but increasing height would raise hazard ambiguity and is not recommended before fresh review.

Verification: `node --check js/background.js` and `git diff --check -- js/background.js` pass.
