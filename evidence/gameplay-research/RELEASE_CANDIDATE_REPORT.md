# Barkour release candidate — 18 September 2026

Barkour now delivers the complete simplicity-first journey locally: choose a dog and an open trail, press Go, take one predictable leap at a time, recover from Explorer bumps, and keep a selected-dog finish photo. All five workstreams are integrated. This is a locally playable release candidate with bounded automated and browser verification, not a claim of proven enjoyment or physical-device release readiness. Nothing was deployed.

## Player-visible changes and decisions

- Arrival centers Buddy or Neet, the destination and Go. The original trail world and dog art remain. Portrait keeps an identifiable selected dog. Difficulty, sound and fewer effects moved into Options, with saved choices and system reduced motion respected. The passport quota, performance checklist and obsolete power guide are gone.
- Explorer now records bumps and continues at the same position, with the existing 1.6-second recovery protection. It has no depleting-heart HUD. Adventurer and Trailblazer remain three/two-heart challenges with failure diagnosis and section practice. Practice cannot save full-run rewards or photos.
- The HUD prioritizes progress, treats, essential encounter preview and active Super Paws. Flow, score, stars and rosettes remain internally or in optional details. Essential guidance has priority and a lifetime: recovery/first teaching 100, expiry 90, power pickup/miss 80, local encounter 70, brief launch feedback 60, incidental scenery 20. First teaching retires after its encounter resolves.
- Completion centers the selected dog's actual crossing pose and an explicit finish message, including low-treat or bumped finishes. Next adventure advances and wraps Ember to Texas; Run again repeats the selection; Choose a trail returns to all five open destinations. Details begin closed. PNG feedback reports a download request rather than claiming the file was saved.
- The 120 Hz Canvas simulation, −960 px/s ordinary leap, 1650 px/s² gravity, 160 ms buffer, input ownership, dog frames/pixels/pivot, equal bodies and existing course geometry remain. No global physics, spacing, reward-position or scoring changes were necessary. No new mechanic, currency, gate, gesture or track was added.

## Five-course refinement

These changes address communication failures in production. The baseline source snapshot supplies the before state; the final screenshots and tests supply the after evidence.

| Trail | Before problem / retained rhythm | Implemented refinement and verification |
|---|---|---|
| Texas | Two forgiving fences, canyon, tumbleweeds, breathing room, pipe lift/gap, power, photo. A short toast could disappear before the pipe edge; surface warning targets could be wrong. | Persistent edge/safe-ground guidance, PIPE SPRING chevrons and LEAP arrow at the edge. Real arrival on elevated support, leap traversal and safe no-input drop remain valid. Portrait screenshot captures the edge cue. |
| Alpine | Powder launch, descent, rolling hazards, summit, power, photo. Grounded automatic launches needed matching advance information. | Exact spring target/symbol and grounded-launch text; subsequent launches use brief feedback. Portrait approach and landscape launch inspected. |
| Coast | Crab patrols, shore breath, sand reward, crab/driftwood combination, power, photo. Generic timing copy did not explain the landing transition. | Persistent crab → land → driftwood guidance. Real-approach Adventurer combination cleared; Trailblazer no-input ending and practice route inspected. |
| Mosswood | Chevron launch, quiet floor, canopy, spring/log and spring/stump, power, photo. Advance silhouette could name the adjacent obstacle instead of the spring. | Warning metadata binds to the actual surface; matching chevrons and grounded cue. Portrait spring/log approach inspected. |
| Ember | Outlined prism introduction, solid/returning phases, basalt, quiet shelf, reward, power, photo. Phase differences needed sound-off clarity. | Explicit solid/safe/returning text with outline/solid shape cues. Desktop solid phase inspected; all-difficulty real-contact phase tests retained. |

Super Paws on each trail now communicates approach, collection, active protection, missed-pickup leap fallback and expiry. Existing power timing and geometry remain: two marked obstacles fit inside protection, with at least 0.75 seconds remaining at the last smash in the retained stress tests. The real-approach RC scenarios collect/smash and separately miss the pickup on every trail. Historical full-leap fallback checks cover all 30 dog/trail/difficulty combinations. Timing sweeps in QUALITY.md are isolated mechanical measurements; they are not evidence that a person will notice or act on every cue.

## Persistence and compatibility contract

New results have `version: 4`, fixed control, `courseVersion: 3`, capability `equal-pet-v1`, and an exact layout: `texas-v3-elevation-1`, `alpine-v3-elevation-1`, `coast-v3-elevation-1`, `forest-v3-elevation-1`, or `ember-v3-elevation-1`. Explorer uses `explorer-recovery-v1`; Adventurer/Trailblazer use `heart-challenge-v1`. The frozen run context governs saving even if Options changes the next run's difficulty while paused.

Current results live in `barkour_adventure_records_v4`. The key selects trail, difficulty and fixed control; the reader validates that the key matches rules/layout. Comparison additionally requires known matching version/rules/course/layout/capability. Unknown provenance is never compared. Variable-control v4 writes are rejected. Historical v1/v2/v3 records are neither relabeled nor compared with v4, including heart challenges whose geometry is unchanged. Their keys, readers, category labels and stored star values remain intact.

The historical `getRecords(2/3)` dispatch is deliberately preserved; v4 uses explicit `getV4Records()` / `saveV4Course()` and `saveCourse()` dispatch. `recordsComparable()` checks provenance within the selected record key. Incompatible v4 replacement first writes its own `barkour_adventure_records_v4_archive` (48 entries); archive failure prevents replacement. The original corpus is never pushed into that archive or the old same-v3 replacement archive. Readable historical groups and incompatible archives are exposed in Trail records.

Photo buckets `barkour_finish_photos_v1` through `_v4` retain their own 24-entry bounds and readers. V4 validates the rules/layout/difficulty and fixed control, captures the actual selected dog's frozen pose, and preserves unavailable historical pet identity with explicitly marked fallback art. Storage failure leaves the current in-memory photo downloadable. No cloud service is loaded.

## Correctness evidence

The working tree was inventoried and preserved, not replaced with Git HEAD. At the start, all 11 Stage A review hashes matched and **81/81 baseline tests passed**. `release-candidate/baseline/` contains 21 source/test snapshots, SHA-256 hashes, the original dirty-tree inventory and baseline test output. The historical fixed fixture remains byte-identical; the historical test helper explicitly selects its supported legacy rules instead of changing expected outcomes.

Final `node --test tests/*.test.cjs`: **97/97 passed**, no failures or skips. Output: `release-candidate/final-tests.txt`. Coverage includes 30/60/120/144 Hz equivalence, stalled-frame caps, both pets and sprite/pivot provenance, release/hold/cancel/overlap/buffer input, grounded spring ownership and bypass, all 30 full completions with actual records/photos, Explorer misses/immunity/later successful leaps, no-input finishes on all five trails, power collect/miss/expiry, pipe support/fallback, challenge endings, practice isolation, historical bytes, malformed/unknown provenance, archive failure and blocked PNG encoding. Finite test policies do not cover every possible input history.

The named Sol/Terra/Luna specialists handled presentation, persistence and independent QA. Lead integration rejected the initial generic card restyling, corrected a layout whitelist that rejected real saves, tightened result comparisons, surfaced the v4 archive, restored portrait ETA, awaited PNG outcomes, and fixed landscape Options access. Luna's final bounded review passed 16/16 RC gameplay/storage cases and found no consequential blocker. Its source-level review is recorded separately in `release-candidate/QUALITY.md`; intermediate agent counts are superseded by final output.

## Browser journey matrix

Available device: Codex in-app desktop browser, local origin `http://127.0.0.1:8011/`. Viewport sizes are emulations, not physical phones. `tests/rc-browser.js` is a development-only harness, never loaded by the game. It cancels RAF for deterministic scenes, starts untouched courses at their origin, and advances actual simulation at 120 Hz; it does not teleport to an ideal encounter or suppress storage. Real UI clicks/keys are called out below.

| Viewport | Verified paths |
|---|---|
| 1280×720 | Arrival; real Go and keyboard leap; complete real-time Explorer runs; Neet Coast challenge combination; Buddy Ember solid-phase cue; completion, records and album. |
| 390×844 | Neet selection by click; saved difficulty/sound/effects reload; Options keyboard focus trap; real pointer full leap clearing first fence; later Explorer miss; real Escape pause and resume with distance/input cleared; Texas pipe edge and safe fall; finish/details/Next adventure; Alpine and Mosswood spring previews. |
| 320×568 | Arrival and Go in viewport; all trail choices reachable by scroll; blocked-storage Coast Explorer finish; photo and fixed actions reachable; inner result scroll reaches warm message and details. No horizontal overflow observed. |
| 844×390 | Alpine Trailblazer launch; Pause and Options remain reachable; Options sound control corrected and rechecked; Coast challenge ending and real Practice this part action. |

Sound off, fewer effects and emulated system reduced motion retained essential text and hazard shapes. Normal-effects runs are measured separately below. Keyboard focus trapping and pointer input were exercised; touch-specific cancellation/ownership is covered by handler tests, not by physical fingers. Contrast/readability were visually inspected, with gameplay text at least 12 CSS px and primary targets at least 44 px. The smallest result uses an explicitly focusable scrolling region, keeping its actions accessible. A full screen-reader gameplay audit remains unverified.

Representative images are in `release-candidate/screenshots/`: arrival-1280, arrival-320, options-390, first-success-390, pipe-edge-390, alpine-spring-390, mosswood-spring-390, coast-combination-1280, ember-prism-1280, landscape-844, finish-neet-390, details-390 and blocked-storage-320. `explorer-bump-390.png` is an intermediate milestone image before the final ETA wording was restored; do not use it as final warning-copy evidence.

A real-approach Ember run bypassed the photo spring with one full leap 0.7 seconds before it, then crossed grounded: Buddy `run` frame 0, normalized height 0, spring unused, both saves successful. See `grounded-buddy-1280.png`. Real Next adventure wrapped to Texas with Buddy/Explorer retained. Real Run again retained Alpine/Neet and reset the result. The reloaded album displayed saved Neet photos and current records showed only fixed leaps; historical groups remain separate. Active/expiry portrait screenshots show protection, both smashes and the explicit get-ready-to-leap warning.

The actual browser downloaded two PNGs, copied into the evidence directory and opened for visual verification: `finish-neet-downloaded.png` and `finish-buddy-blocked-download.png`, both 1200×1000. They show the correct selected dog, readable GOOD DOG arch, trail/date/difficulty/time and actual airborne crossing pose. The Buddy export succeeded while native localStorage writes deliberately threw; play still completed with both save flags false. Browser download-event automation timed out, but the real files appeared in Downloads and were opened; file existence and visual inspection are the evidence.

The Impeccable design detector ran once; output is `release-candidate/design-detection.json`. Its warnings include the preserved warm palette, label tracking, hidden legacy login markup, container heuristics and incumbent small decorative labels. These are not substituted for visual assessment or used to erase the established visual character. Essential gameplay/readability and actual access defects were corrected during the browser pass.

## Sustained performance

Three consecutive real-time Texas Explorer runs with Neet, normal effects, no reduced-motion emulation and sound off lasted **169.502 seconds** including countdowns. First Go was a real UI click; a diagnostic interval started the next two retries after completion. RAF and the production fixed-step loop ran normally. There were no jump inputs: each run recorded three bumps and saved its record/photo. Raw 500 ms resource samples, runtime script URLs and browser identity are in `release-candidate/performance.json`.

| Run | Active simulation time | Frame p50 / p95 / p99 | Render p95 |
|---|---:|---:|---:|
| 1 | 54.95 s | 16.7 / 18.5 / 18.6 ms | 1.7 ms |
| 2 | 54.95 s | 16.7 / 17.3 / 17.6 ms | 1.5 ms |
| 3 | 54.95 s | 16.7 / 17.2 / 17.6 ms | 1.6 ms |

Frame/render quantiles use each run's bounded last 1,800 playing frames. All 339 resource samples held 220–242 DOM elements, at most 60 effects and zero audio voices (sound off). Approximate JS heap ranged 6.84–8.23 MB, ending 7.75 MB; this short observation shows no upward run-to-run trend, not a proof of no leaks or total GPU memory. Diagnostic interception counted 13 listener registrations during initial use and no additional registrations over subsequent retries. The first result creates additional result nodes; subsequent runs did not keep growing the DOM.

The available CDP surface rejected the requested native performance/memory-counter API, so the measurements use the game's existing frame/render arrays, web `performance.memory`, DOM counts and application voice/effect sets. Audio tests cover bounded voices and lifecycle; this sound-off measurement cannot establish audible mix or active-audio performance. After measurement, reload removed all instrumentation.

Two later final refinements rejected unsupported variable v4 records/photos and removed empty tap/hold rows from current v4 records (historical rows remain). These affect validation/records UI, not the measured playing loop or rendering. The final source was then reloaded for records/album, grounded finish, power, replay and last-destination checks and the entire suite rerun. Captured runtime script URLs distinguish the performance snapshot from the final source hashes.

Final reload resource timing showed no HTTP failures; browser error logs contain two earlier stale-asset startup errors from the in-flight integration only. Content-hash refresh and reload resolved them; no new startup/runtime error appeared in the final checks. The local preview requires no third-party runtime requests.

## Readiness and hands-on follow-up

No known critical/high-impact gameplay, persistence or access defect remains in the verified paths. Ready for local hands-on release-candidate evaluation; not deployed and not certified across devices. Source inspection and automated audio lifecycle/mix bounds passed, but no claim is made to have heard the audio. Physical touch latency, mobile GPU/battery behavior, screen-reader gameplay, subjective cue salience, delight and voluntary replay remain unverified.

A short hands-on pass should: play once with each dog without instructions; miss and recover in Explorer; try the Texas pipe and Coast landing transition; try a heart challenge and practice; compare sound on/off and reduced effects; download a favorite photo; and try the smallest target phone in both orientations. These are concrete follow-up judgments, not a fabricated user study or a blocker to the independent work completed here.

Launch with `python3 -m http.server 8011 --bind 127.0.0.1` from the repository and open [the local preview](http://127.0.0.1:8011/). The task's preview server is left running. Use `python3 scripts/version-assets.py` after runtime JS/CSS changes. Final source/asset hashes and whitespace validation are saved alongside this report's artifacts.
