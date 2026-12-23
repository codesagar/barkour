# Frozen recovery-2 engineering recheck

Date: 2026-09-18 CDT. This checkpoint predates the final recovery-only grass/fern addition. Current served hashes are in `../final-source.json`; final scenery recordings are under `../final-rest/realtime/`. Physics, input, storage and export logic did not change after this checkpoint. Production source was loaded from `http://127.0.0.1:8013/` in fresh isolated Chrome contexts. Final served files matched the working tree byte-for-byte:

- `index.html` `fe9f10a597a73250aebb89f2389ec7e3b34aed2a9f3c4b834430146ea50996bb`
- `css/style.css` `160b839f3e7c3141b6b71382d63546a9c28b22f0c9a5c4b21fc5bf2e303de667`
- `js/game.js` `9795af22ded3886d8151b9964dde8426b7e02fbb5ddc53698c99b5dae39c4071`
- `js/tracks.js` `d641996ace97357c81dca9e568c32bf1d38f3082dcf13f2fdee84c14ec41e8fa`
- `js/storage.js` `9ee4490af4ced07c50aa567735ef8a438d288510d102d0110102986a63cae9f5`

Host: Apple M1 Pro, macOS 27.0. Browser: headless Chrome 153.0.8010.52. No runtime or test files were edited by this pass.

## Result

No release-blocking engineering failure was found.

- Thirty accelerated runs covered both dogs, five trails and three difficulties. Every run completed on an exact `<track>-v3-recovery-2` layout. Listener count stayed 52, DOM nodes 239–240, held inputs/voices/effects/fractures ended at zero with Fewer effects enabled, and forced-GC heap samples stayed within 2.75–3.01 MB.
- Blocked `Storage.write` still allowed all ten dog/trail combinations to complete and retain a current photo. Ten literal browser downloads are valid 1200×1000 PNG files, 330,725–434,635 bytes, with PNG signatures and SHA-256 values recorded in `report.json`.
- The scoped recovery suites passed 20/20, including recovery-2 pacing isolation, recovery-1 archive/photo-bucket preservation, missed-power fallbacks, optional Coast pearls, final airborne photo reachability, expiry margin, long frames and elevated-camera clearance.
- `git diff --check` passes for this evidence directory. There were no page errors or failed network requests in accelerated or real-time browser contexts.

## Five normal-rAF production runs

Neet completed every trail at 1024×768 with Fewer effects on, sound disabled, and real alternating Playwright keyboard/pointer gestures. Each trail was recorded as a full WebM plus finish PNG. The software controller polled every 40 ms; simulation time closely matched wall time.

| Trail | Layout | Sim / wall time | Damage | Power contacts | Frame p95 / max | Render p95 / max |
|---|---|---:|---:|---:|---:|---:|
| Texas | `texas-v3-recovery-2` | 51.525 / 51.531 s | 0 | 2 | 16.7 / 16.8 ms | 0.6 / 2.5 ms |
| Alpine | `alpine-v3-recovery-2` | 49.817 / 49.831 s | 0 | 2 | 16.7 / 16.8 ms | 0.5 / 3.8 ms |
| Coast | `coast-v3-recovery-2` | 49.817 / 49.831 s | 1 | 1 | 16.7 / 16.8 ms | 0.5 / 3.0 ms |
| Mosswood | `forest-v3-recovery-2` | 49.808 / 49.815 s | 0 | 1 | 16.8 / 16.8 ms | 0.5 / 2.6 ms |
| Ember | `ember-v3-recovery-2` | 49.817 / 49.831 s | 1 | 1 | 16.7 / 16.8 ms | 0.6 / 11.9 ms |

The Coast run preserves a normal bump/recovery state at 31.342 seconds and the current-copy Ember rerun preserves one at 19.642 seconds; both still finish. These are imperfect software-controller runs, not collision failures: the bounded physical timing suite separately passes early, central and late policies without damage. All five runs contain ordinary jumps and actual Super Paws contacts. End-state effects, fractures, voices and held inputs were zero.

The first four recordings were made before a copy-only Ember cue adjustment; their geometry, physics and art were unaffected. Ember was re-recorded after the cue changed to “Leap over solid crystals. Quiet ones are safe,” so every visible track uses its current copy. The later CSS result-wrapping fix does not affect these 1024×768 landscape gameplay recordings.

Performance sampling overlapped other final capture activity on the same host, so these numbers are shared-load evidence, not an isolated hardware benchmark. They nevertheless show no frame outlier in the retained 1,800-sample window of any run. No physical iPad, touch hardware or audible mix was tested, and no audio-quality claim is made.

## Artifacts

- `report.json`: complete metadata, inputs, state events, resources, errors and hashes for downloads.
- `realtime/track-0.webm` through `track-4.webm`: full normal-time Neet runs (53–55 seconds including countdown/result capture).
- `realtime/finish-0.png` through `finish-4.png`: final frames.
- `downloads/blocked-<track>-<dog>.png`: ten literal current-photo downloads with persistence blocked.
- `run.cjs` and `rerun-ember.cjs`: reproducible procedures.
