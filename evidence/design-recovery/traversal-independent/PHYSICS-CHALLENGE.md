# Recovery-3 physics challenge

Candidate source inspected:

- `js/tracks.js`: `42e19a27d5f54daf5bfdd4a64adaf6906c1fe8a1832b874e1d8240b690f1575e`
- `js/game.js`: `877a7efa7ef074263b6769483f3baa08cb1969aacee6f2d82fa94fe5633db07c`

`node --test tests/traversal-independent.test.cjs` passed 5/5 independent physical checks. The harness drives the production `Game` implementation and its collision/state transitions; it does not reproduce the collision equations.

The tested matrix covered both dogs, Texas/Alpine/Forest, and all three difficulties. A ground boost physically landed on the first 450-height support, then one deliberate edge jump landed on the second. An early ordinary jump bypassed each launcher and returned to continuous ground without damage, trapping, or power. Boosted apex stayed below the 70 px HUD at 1280x720 and 1024x768. Alpine's snowball remained inactive and noncolliding while descending, became active only on landing, and retained a grounded ordinary-jump clearing window. Missed-power full runs completed cleanly. Coast and Ember default geometry was byte-identical to explicit recovery-2 geometry.

Three continuous normal-`requestAnimationFrame` runs in Chromium 153 at 1280x720 used the production keyboard/pointer handlers with fewer effects enabled and sound disabled. State was read only to choose when to press; no clock stepping, teleporting, or state injection was used.

| Trail / dog | Layout | Game / wall time | Outcome | First-to-second input | Damage | Power contacts |
|---|---|---:|---|---|---:|---:|
| Texas / Buddy | texas-v3-recovery-3 | 51.525 / 51.531 s | Complete | pointer | 0 | 2 |
| Alpine / Neet | alpine-v3-recovery-3 | 49.817 / 49.831 s | Complete | keyboard | 0 | 2 |
| Forest / Buddy | forest-v3-recovery-3 | 49.808 / 49.815 s | Complete | keyboard | 0 | 1 |

Each recording reached completion with the deliberate ledge-gap input registered, no held input, page exception, console error, failed request, or load failure. Game time differed from wall time by at most 15 ms. I found no actual-play contradiction to the deterministic matrix and no unresolved traversal blocker.

Bounds: the recordings are a three-run integration sample; the deterministic harness supplies the full 36 dog/trail/difficulty route cases and two landscape viewport checks. Audio was disabled and not evaluated. Capture loaded the current workspace directly because port 8013 had no listener when capture began; the hashes above bind the evidence to the tested source. Videos and raw traces are alongside this report.
