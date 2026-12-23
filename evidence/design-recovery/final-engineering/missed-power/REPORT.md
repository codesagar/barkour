# Visual missed-power fallback check

Two continuous normal-`requestAnimationFrame` production runs were recorded at 1024×768 in isolated Chrome 153 contexts. Texas used Buddy; Ember used Neet. Fewer effects was on and sound was disabled. The controller alternated actual Space and pointer presses, reading live state only to cue input. There was no stepping, teleport, time acceleration or runtime injection.

Both runs visually leap over the Super Paws star and then ordinary-leap the authored breakables:

| Run | Star miss input / confirmed | Ordinary fallback input | Breakable outcome | Result |
|---|---:|---:|---|---|
| Texas / Buddy | 40.025 s / 40.925 s | 41.942 s | Both compact brush obstacles `passed:true`, `hit:false` | Complete, 0 damage |
| Ember / Neet | 37.408 s / 38.308 s | 39.625 s | Prism breakable `passed:true`, `hit:false` | Complete, 0 damage |

For both runs, maximum observed star power was exactly `0`, the star ended `collected:false, missed:true`, smash count stayed `0`, and no expiry event occurred. The absence of an expiry cue is correct for a power that was never acquired; the videos show the ordinary-control state continuing without a false power countdown or expiration signal. Simulation and wall time remained aligned: Texas 52.725 / 52.731 seconds, Ember 51.008 / 51.015 seconds.

Artifacts:

- `video/track-0-dog-0.webm`: Texas/Buddy continuous run.
- `video/track-4-dog-1.webm`: Ember/Neet continuous run.
- `report.json`: every input, star-missed event, final power state and per-breakable hit/passed state.
- `run.cjs`: reproducible procedure.

No console errors or failed network requests occurred. This establishes the exact visual fallback for these two representative recovery-2 power sequences; the wider physical suite covers both dogs, every trail and difficulty across multiple takeoff timings.
