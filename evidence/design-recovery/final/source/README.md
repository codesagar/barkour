# Barkour — The Great Pawventure

A local, one-button dog adventure with five open trails, Buddy and Neet, forgiving Explorer play, and finish-photo keepsakes. Made primarily for iPad and desktop. No build step, account, unlocks or currency.

## Play locally

```sh
node evidence/dynamic-uplift/serve.cjs
```

Open [Barkour](http://127.0.0.1:8013/). The local-only server serves this repository. A conventional static server also works (`python3 -m http.server 8000`). All runtime assets are local; the preserved legacy account service is not loaded.

## Controls

- **Space, Up, or press the playfield:** one full leap. Holding neither changes the arc nor repeats. A deliberate press in the last 160 ms before landing can buffer the next leap.
- **Escape / P / Pause:** pause or resume. Losing focus pauses and clears input.
- **Options:** Explorer (bumps never end a run), Adventurer (three hearts), Trailblazer (two), sound and fewer effects. **M** toggles sound.
- Powder lips and mushrooms launch grounded paws automatically. Jumping before one bypasses it.
- Browser fullscreen is optional. Ordinary play already fills the viewport.

All five trails are open and take roughly a minute. Results offer the next destination, Run again, Choose a trail and Save photo. Scores, stars and souvenirs live in optional Run details and records. Section practice is available after challenge failures and saves no result or photo.

## Five places to explore

| Destination | Trail character |
|---|---|
| Texas Suntrail | Fences, rolling tumbleweeds, open sky and an optional reward leap across the dry wash. Super Paws scatters a compact brush cluster. |
| Alpine Dash | Powder lifts, growing snowballs and two spaced snowbanks that burst apart under Super Paws. |
| Pacific Coast | Pausing and scuttling crabs, timber on the sand, optional high treats and a driftwood breakthrough. All water is scenery. |
| Mosswood Trail | Mushroom rebounds, rooted branches with a real gap, optional acorn rewards and fallen timber. The floor beneath the branches remains clear. |
| Ember Ridge | Quiet and solid crystal phases, visible basalt leaps and one powered crystal fracture. |

Missing Super Paws leaves ordinary-leap solutions. Optional high rewards are safe to miss. The last leap is the player's choice; there is no automatic photo launcher.

## Dogs, power and framing

Both dogs use their original raster expressions and animation frames. Buddy retains his integrated pant; Neet has an alert closed muzzle. The rejected Canvas tongue overlay is removed. Original source sheets, manifests, pivots and equal gameplay bodies are preserved.

Super Paws lasts six seconds with an eased 20% speed boost. Contact produces material-specific fragments and harmless aftermath. The dog stays visible and the camera stays steady. Reduced effects retain the essential contact response; the ring, timer and expiry cue also work without sound.

Camera scale, dog position and ground line remain fixed during play. Viewport changes recompute a uniform scale. The recovery view is modestly closer than the rejected build, with a lower supported forest route to retain headroom. Portrait retains slower pacing and advance hazard warnings.

Each photo preserves the exact crossing frame and height. Its still composition fits airborne poses without cropping ears and exports a 1200×1000 PNG.

## Local history

Current results use version 4, explicit Explorer/challenge rules, and `<track>-v3-recovery-2` layout identities. Earlier elevation-1, dynamic-2 and recovery-1 geometry remains selectable for historical verification. Incompatible results never compare. Replacement first archives the old record; failed archive writes prevent replacement. Historical awards are not recomputed.

Current photos use the separate `barkour_finish_photos_v4_recovery_2` bucket. Earlier buckets and readers remain available in the album. Blocked storage still permits play and downloading the current photo.

## Development

```sh
node --test tests/*.test.cjs
python3 scripts/version-assets.py
git diff --check
```

Refresh content-hashed JS/CSS URLs after runtime edits. Canvas and deterministic 120 Hz simulation are retained. No engine migration or deployment is involved.

| File | Responsibility |
|---|---|
| `js/tracks.js` | Historical and current manifests, moving collision geometry, branch support |
| `js/game.js` | Fixed-step integration, collisions, effects and steady camera |
| `js/character.js` | Equal-body physics, original sprite selection and local reactions |
| `js/art.js`, `js/background.js` | Natural materials, contact fragments and scenery |
| `js/game-ui.js`, `css/style.css` | Menus, overlays, results, records and album |
| `js/storage.js`, `js/finish-photo.js` | Provenance, safe local history and exact-pose keepsakes |
| `js/audio.js`, `js/input.js` | Bounded local sound and input ownership |

Historical fixtures are preserved. The historical uplift suite explicitly selects its earlier dynamic layout; the current power test follows each trail's authored contact count instead of requiring the rejected identical pair. New `recovery-*.test.cjs` coverage checks current physics, history separation and photo framing. Original art remains under `new-assets/` and `assets/characters/`.

## Evidence and limits

The [recovery report](evidence/design-recovery/REPORT.md) gives the final decisions, verification and limits. [Before/after motion](http://127.0.0.1:8013/evidence/design-recovery/index.html) includes all five trails, with separate tablet-viewport recordings. The [fresh integrated critique](evidence/design-recovery/FINAL-CHALLENGE.md) and [rest-scene A/B challenge](evidence/design-recovery/REST-CHALLENGE.md) retain concrete objections and their disposition. [Status](evidence/design-recovery/STATUS.md) preserves the work history. Reports under `evidence/dynamic-uplift/` are historical; their positive tongue and machinery assessments are superseded by the owner's rejection.

Browser viewport emulation does not establish physical iPad touch/audio/GPU behavior. Deterministic checks and recorded desktop runs do not prove human enjoyment or voluntary replay. Audible mix and screen-reader gameplay require hands-on evaluation. Nothing is deployed.
