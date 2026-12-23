# Final browser engineering pass

Date: 2026-09-18 CDT. Candidate: production recovery build served at `http://127.0.0.1:8013/`. Browser: headless Chrome 153.0.8010.52 on the local Mac. All work used fresh isolated Playwright contexts; no existing browser profile or user storage was accessed. This pass did not duplicate the lead's viewport/UI-size matrix.

## Blocked storage and literal photo downloads

An accelerated fixed-120 Hz harness completed every combination of five trails × two dogs with `Storage.write` forced to return `false` inside the isolated page. All ten runs reached `COMPLETE`; each reported `{recordSaved:false, photoSaved:false}` while retaining `game.finishPhoto` in memory.

The browser download button was then clicked for every run. Ten actual files were received through Playwright's download event and saved under `evidence/design-recovery/browser-engineering/blocked-<track>-<dog>.png`. Independent filesystem inspection reports each as a 1200×1000 RGBA PNG. Sizes range from 364,526 to 426,490 bytes; every file begins with the exact PNG signature `89504e470d0a1a0a`. Each has a distinct recorded SHA-256 in `technical-browser-engineering.json`. The UI reported “Photo download requested. Check your browser’s downloads.”

This establishes that persistence failure does not prevent play or the current in-memory photo download. Archive-before-replacement failure preservation remains covered by the storage VM tests; it was not redundantly induced in this browser pass.

## Repeated-run bounds

Thirty accelerated production runs cycled both dogs, all five recovery layouts and all three difficulties in one page:

- All 30 reached `COMPLETE`.
- Registered listener count remained exactly 52; no run added another listener.
- DOM count stayed between 239 and 240 nodes.
- Held input and audio voice counts ended at zero on every run.
- Finish effects stayed at exactly 60 and fractures at zero. A subsequent restart explicitly reset effects and fractures to zero, so the 60 finish particles are a bounded current-scene population rather than cross-run accumulation.
- Forced-GC heap samples at runs 5/10/15/20/25/30 were 5.56, 3.90, 4.08, 3.91, 4.69 and 3.65 MB. The final sample was below the first and there is no monotonic retained-growth signal. `performance.memory` in headless Chrome is approximate, so this is bounded diagnostic evidence rather than a leak proof.
- No console page errors or failed network requests occurred.

## Sound, pause, restart and focus ownership

The browser exercised actual keyboard handlers:

- `M` changed the sound preference from enabled to disabled.
- `P` paused from `PLAYING` and a second `P` resumed; held-source count remained zero.
- Space was held and a window blur event was dispatched. The game entered `PAUSED`, held-source count became zero, and jump buffer became zero.
- Resume followed by retry started in `PLAYING` with no held sources, effects or fractures.

This validates toggle and lifecycle state. Audio was muted for the real-time playthrough and no audible-quality claim is made.

## Normal-time performance and input run

One complete Texas Explorer run used real `requestAnimationFrame` wall time at 1280×720. A software controller alternated actual keyboard Space and pointer clicks, polling the next active collider every 40 ms. No simulation stepping or time acceleration was used.

- Result: `COMPLETE`, `texas-v3-recovery-1`, zero damage.
- Simulation time 54.950 s; wall time 54.964 s; five input gestures.
- 1,800 retained frame samples: median 16.7 ms, p95 16.7 ms, max 283.4 ms.
- Render samples: median 0.5 ms, p95 0.8 ms, max 3.4 ms.
- End state: zero held inputs, zero voices, zero fractures; record and photo persistence succeeded in the isolated context.
- No page errors or failed requests occurred.

The single 283.4 ms frame is a real headless scheduling outlier and should not be hidden by the good p95/render costs. One local headless run cannot characterize physical iPad/GPU latency or guarantee absence of visible stutter. The fixed-step/long-frame engineering tests cover simulation recovery separately.

## Evidence

- `technical-browser-engineering.cjs`: reproducible Playwright procedure.
- `technical-browser-engineering.json`: browser version, methodology, lifecycle samples, control states, download metadata/hashes and real-time performance data.
- `browser-engineering/blocked-*.png`: ten literal downloads under blocked persistence.
- `browser-engineering/realtime-finish.png`: final normal-time run frame.

No physical iPad, touch hardware, audible mix or screen-reader behavior was tested in this pass.
