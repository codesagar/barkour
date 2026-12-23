# Traversal correction after owner play

The owner correctly identified two product failures in the preceding recovery: Alpine effects implied objects appearing without a physical source, and decluttering had removed the stronger ramps and elevated traversal. The previous completion assessment does not override that feedback. This correction preserves the praised Coast crabs and all existing work/history.

## What changed

Texas now has a directional timber ramp into two supported logs across the dry wash. Alpine has a high powder launch and a later snow-shelf route. Mosswood’s mushrooms rebound much higher into its rooted branch route. All three routes land the dog on the first support and offer a deliberate leap across a short gap; the floor beneath remains safe. Launch velocity is −1240 versus an ordinary −960 with unchanged gravity: approximately 466 versus 279 world units of height. High rewards follow those arcs. Both dogs keep equal physics and their original art.

Alpine has one constant-size snowball. It starts on a fixed foothill, descends continuously along that hill’s snowy edge, then rolls into the trail and becomes collidable. The two power snowbanks are static, legible obstacles. Their former growth, attached slopes, plume blobs and the extra cornice mound are removed. The ball’s hillside remains stationary and does not disappear on contact.

Changed trails gain fixed landscape headroom, without shrinking the dogs or following their jumps. Coast and Ember retain byte-identical recovery-2 course geometry. Changed trails carry recovery-3 provenance and a separate photo bucket; all prior layouts, comparisons, records and photo readers remain available.

## Decisions that changed after inspection

| Observation | Experiment | Evidence and decision |
|---|---|---|
| Random-looking snow growth and overlapping Alpine shapes | One descending sphere, remove duplicated effects and moving banks | Keep one physically connected encounter and two static power banks. |
| Removing clutter also removed exciting traversal | Stronger natural launchers, first support, short gap, high reward and safe fallback | Production Game tests and normal-time runs confirm landings and reward reachability. Keep. |
| First revised source still resembled floating rails | Faint fixed shoulder behind two contour lines | Lead rejected normal-time frames in `alpine-final/`. Superseded, not acceptance evidence. |
| Source needs to read as actual terrain | Solid fixed foothill; one snowy edge matching the descent; remove airborne shadow | Final source and descent are visible in `alpine-foothill/`. Keep after frame inspection; independent visual challenge is recorded separately. |

## Playable evidence

[Before/after motion](http://127.0.0.1:8013/evidence/traversal-revision/index.html) compares the three changed trails. Root recordings use Chrome, 1280×720, real requestAnimationFrame and production keyboard input chosen near obstacles/platform edges. They do not step simulation time or teleport. Texas and Forest are in `realtime/`; the final Alpine is **`alpine-foothill/`**. All three complete with zero damage and zero page exceptions. The harmless console 404 was the browser’s unprovided favicon; five separate browser checks report no failed asset requests.

The earlier Alpine clips in `realtime/` and `alpine-final/` are retained rejected/intermediate evidence. Controlled chute PNGs are diagnostic production renders and are not represented as normal-time videos. The Forest comparison uses Neet before and Buddy after, explicitly labeled; their capabilities are equal. These captures are automated play, not human enjoyment evidence.

An independent physics reviewer ran the same production game using keyboard and pointer at normal time, with fewer effects, and found no contradiction between the physical tests and actual traversal: [physics challenge](../design-recovery/traversal-independent/PHYSICS-CHALLENGE.md). Its Alpine run predates final visual-only foothill changes and is used for physics, not final art acceptance.

## Verification

- `tests-final.txt`: **147 tests passed**, including both dogs, every difficulty, all five trails, imperfect timing, high reward reachability, supported landing/gap jumps, launcher bypass, missed power, expiry, input ownership, frame-rate behavior and persistence. Historical geometry expectations now explicitly select their preserved revision; obsolete expectations were not simply removed. The first run’s single reward-placement failure remains in `tests-first.txt` and was corrected before the final pass.
- Independent production-Game matrix: both dogs × three changed trails × three difficulties for first landing/gap, bypass and missed-power fallback; Alpine descent is noncolliding with a fair ground-leap window. Boosted poses stay beneath the HUD at 1280×720 and 1024×768.
- `browser/report.json`: 1024×768, 1366×1024, 1280×720, 1920×1080 and 768×1024 menu/options/pause/hold/photo/album checks, no overflow, exceptions or failed requests. One held press yields one leap; pause freezes distance. Actual PNG downloads succeeded at every size. Finish advancement in this UI check is controlled fixed-step diagnosis, not real-time play evidence.
- Final art syntax and `git diff --check` pass. Asset version URLs refreshed; `final-hashes.json` confirms all 16 JavaScript files served by the preview match local source. The full 147-test pass preceded the final visual-only foothill refinement; the refined art was separately syntax checked, served-hash checked and captured in normal-time play.

Local preview: [Barkour](http://127.0.0.1:8013/). No deployment or original asset replacement. The local preview server was restored after connection resets/no listener interrupted the first recordings; successful final recordings used the restored server.

The fresh [visual challenge](CHALLENGE.md) inspected both dogs at 1280×720 and 1024×768 on the final foothill art and kept the correction. Its concrete reservation is retained: at 1024 the beginning of the descent is partly offscreen; the connected hill, sphere and subsequent ground roll become legible as they enter. The lead accepts this bounded limitation without calling the encounter perfect.

## Limits

This addresses the specific causal-obstacle and lost-traversal feedback. Tests and automated recordings cannot establish human excitement, voluntary replay or final owner acceptance. Physical iPad touch/GPU behavior, hardware audio mix and screen-reader gameplay remain unverified. The art is deliberately stylized; fixed background foothills describe a source behind the running lane, not a new climbable 3D mountain system.
