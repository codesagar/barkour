# Independent traversal verification

Verified the recovery-3 candidate at source hashes:

- `js/tracks.js`: `42e19a27d5f54daf5bfdd4a64adaf6906c1fe8a1832b874e1d8240b690f1575e`
- `js/game.js`: `877a7efa7ef074263b6769483f3baa08cb1969aacee6f2d82fa94fe5633db07c`

## Deterministic physical coverage

`node --test tests/traversal-independent.test.cjs` passed 5/5 checks in 2.12 seconds. The harness uses the production `Game` implementation and recovery defaults, rather than duplicating its collision equations.

- Both dogs, Texas/Alpine/Forest, and all three difficulties: boost from the ground launcher landed on the first 450-height support; one deliberate jump from its edge landed on the second support.
- The same 18 combinations: an early ordinary jump bypassed the launcher and returned to continuous ground without damage, trapping, or unintended power.
- Both dogs and all three changed trails: boosted apex stayed below the 70 px HUD at 1280x720 and 1024x768.
- Alpine, both dogs, all difficulties: the mountain snowball was inactive while descending, then became active only after landing; a grounded ordinary jump cleared it without damage.
- Both dogs, all three changed trails, all difficulties: missed-power full runs completed without damage or unintended smash. Coast and Ember default manifests remained byte-identical to explicit recovery-2 manifests.

## Normal-time integrated runs

Chromium 153 at 1280x720, fewer effects enabled, sound disabled. Three continuous `requestAnimationFrame` runs used ordinary keyboard and pointer input through the production handlers. The controller read game state only to choose when to press; it did not step time, change position, or inject game state. Videos and structured traces are in this directory.

| Trail / dog | Layout | Game / wall time | Result | Deliberate first-to-second gap input | Damage | Power contacts |
|---|---|---:|---|---|---:|---:|
| Texas / Buddy | texas-v3-recovery-3 | 51.525 / 51.531 s | Complete | pointer | 0 | 2 |
| Alpine / Neet | alpine-v3-recovery-3 | 49.817 / 49.831 s | Complete | keyboard | 0 | 2 |
| Forest / Buddy | forest-v3-recovery-3 | 49.808 / 49.815 s | Complete | keyboard | 0 | 1 |

All runs ended with no held input, page exception, console error, failed request, or loading failure. Game time stayed within 15 ms of wall time in each run.

## Challenge result and limits

I found no integrated-play contradiction to the deterministic physics checks. The changed routes were traversable in real time, and the ledge transitions did not require frame stepping or position injection. In the recordings, the launchers and first supports are visually legible, though the exact takeoff edge is easier to judge from motion than from a still frame.

The three normal-time recordings are a targeted integration sample, not the complete 36-case matrix; the deterministic harness supplies the full dog/trail/difficulty and two-viewport coverage. Audio was disabled and was not evaluated. Runs loaded the current workspace directly because the preview listener was unavailable when capture began; the report hashes bind the evidence to the tested source.
