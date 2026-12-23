# Recovery-3 traversal art implementation

Status: source implementation evidence, pending independent normal-time acceptance.

`js/art.js` is frozen at SHA-256 `95c947f6f4b21d26f1f9c60f7ae8acaf865b598a0bfa0068611c5580cd3f599a`.

## Opt-in contracts

- `mountain-snowball`: one fixed-world filled foothill and a single snow-white chute edge. The edge samples the exact physics path (`x = originX + 140(1-u)`, `y = 365 + 235u²`) and remain fixed to `originX`; they never follow the rolling obstacle. The ordinary obstacle renderer draws the sole sphere. This mechanism has no plume, decorative sphere, attached triangle, or speed bars.
- `snow-ramp`: a directional natural powder ramp, flush on approach and rising to an approximately 40-unit right lip. Compression/rebound affects the lip without adding a mechanical trampoline.
- `snow-shelf`: a broad snow shelf whose bright upper edge equals the collision top, with a continuous grounded snow support beneath it.
- `log-ramp`: an inclined timber with a flexible leafy lip and small root contacts.
- `log-ledge`: a thick supported timber whose highlighted upper edge equals the collision top. It uses one trunk/root support per segment and no pipe or industrial construction.

Historical styles, Forest canopy/mushroom art, and Coast crabs were not changed.

## Evidence

Lead normal-time actual-start Texas evidence in `realtime/0-high-apex.png` and `realtime/0-supported-landing.png` shows clear headroom at the high reward apex and an unambiguous supported timber landing. The logs are deliberately broad and elementary; their top plane is exact and the open ground route remains visible. No phantom platform appears.

`1280x720-chute-low-controlled.png` and `1024x768-chute-low-controlled.png` are controlled production renders at mountain-snowball descent phase 0.762. They are diagnostic, not normal-time acceptance evidence. Before the final shoulder, two contours read as floating strokes. The first faint shoulder/two-rail revision was rejected because the rails still floated. The frozen revision uses a near-mountain blue foothill at 0.85 alpha. Its visible left snow edge exactly follows the physics path from `(originX,600)` to `(originX+140,365)`, then its rounded crest continues right to a broad fixed foot. The sphere bottom contacts that edge. The generic obstacle shadow is suppressed while `baseY<599` and returns after the sphere rolls on the lane. The terrain culls by fixed origin extent and never fades after impact, so it cannot travel or disappear with the ball.

A new normal-time Alpine run must load the frozen hash before acceptance. The earlier files under `realtime/1-*` were explicitly recorded from pre-shoulder source and must not be used to judge the final mountain connection.

Verification: `node --check js/art.js` and `git diff --check -- js/art.js` pass.
