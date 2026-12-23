# Barkour — The Great Pawventure

A locally playable, one-button dog adventure with five dynamic destinations, Buddy and Neet, forgiving Explorer play, and finish-photo keepsakes. Designed primarily for iPad and desktop landscape. No build step, account, unlocks or currency.

## Play locally

```sh
node evidence/dynamic-uplift/serve.cjs
```

Open [Barkour](http://127.0.0.1:8013/). This local-only server serves the repository. A conventional static server also works (`python3 -m http.server 8000`). All runtime assets are local; the preserved legacy account service is not loaded.

## Controls

- **Space, Up, or press the playfield:** one full leap. Holding neither changes the arc nor repeats. A deliberate press in the last 160 ms before landing can buffer the next leap.
- **Escape / P / Pause:** pause or resume. Focus loss pauses and clears input.
- **Options:** Explorer (bumps never end a run), Adventurer (three hearts), Trailblazer (two), sound and fewer effects. **M** toggles sound.
- Marked springs launch grounded paws automatically. Jumping before one bypasses it.
- Optional **Full screen** is available from the menu where supported. Ordinary browser play already fills the viewport.

All five trails are open. Runs take about a minute. Results offer Run again, Next adventure, Choose a trail and Save photo. Scores and awards live in optional Run details and records. Section practice is available after challenge failures and saves no result/photo.

## The dynamic trails

| Destination | What happens during the run |
|---|---|
| Texas Suntrail | Accelerating tumbleweeds, rising industrial pistons, an elevated pipeline gap, and a powered pressure-release breakthrough. |
| Alpine Dash | Growing downhill snowballs, powder launches, and advancing avalanche banks with a fair leap/landing rhythm. |
| Pacific Coast | Crouching/scuttling crabs, tide withdrawal before solid surf crests, and timber that floats with its collider. Low foam is safe. |
| Mosswood Trail | Compressing mushroom springs, actual canopy supports and a gap, rustling/falling logs, and powered timber splintering. The floor below the canopy is clear. |
| Ember Ridge | Pressure warnings, growing solid crystals, harmless outlined vents, and powered cluster shattering. |

Each retains breathing room, optional rewards and a finish that resolves its mood. Missed Super Paws pickups leave ordinary-leap solutions. Explorer records mistakes and continues.

## Dogs, power and camera

Buddy retains his dark markings, floppy ears and pant. Neet retains his tan coloring, pointed ears and short tail; a frame-registered derived expression restores the tongue omitted from his selected source pack. Original source/runtime raster assets are preserved. Both dogs have identical gameplay bodies and abilities.

Super Paws lasts six seconds with an eased 20% speed boost. Actual contact produces material-specific fracture, forward debris and harmless aftermath. Timber, powder, water, crystal and metal read differently. Effects stay behind the dog, expire quickly and remain legible in fewer-effects mode. The ring, trail, countdown and expiry cue work with sound off.

The stage fills the browser viewport. Camera scale, dog position and ground line stay fixed through jumps, launches, boosts, collisions and finishes. Only viewport/orientation changes recompute composition, using uniform scaling. Portrait retains advance hazard warnings and its established slower pace. Small phones remain supported as a secondary layout.

## Local history

New results retain version 4 with explicit Explorer/challenge rules and new `<track>-v3-dynamic-2` layout identities. Incompatible old layouts never compare. Replacing an old v4 record first archives it; failed archive writes prevent replacement. Historical awards are not recomputed.

New photos use a separate `barkour_finish_photos_v4_dynamic_2` bucket. Original v1–v4 records/photos, identities and readers remain available in records/album. Each photo freezes the selected dog's exact crossing frame/height and exports a 1200×1000 PNG. Blocked storage still permits play and downloading the current photo.

## Development

```sh
node --test tests/*.test.cjs
python3 scripts/version-assets.py
git diff --check
```

Refresh content-hashed JS/CSS URLs after runtime edits. Canvas and deterministic 120 Hz simulation are retained. No engine migration or deployment is involved.

| File | Responsibility |
|---|---|
| `js/tracks.js` | Immutable historical manifests, new dynamic manifests, moving collision geometry and route support |
| `js/game.js` | Fixed-step integration, input consequences, collision/destruction lifecycle and steady camera |
| `js/character.js` | Equal-body physics, sprite frame selection, derived expression and local reactions |
| `js/art.js`, `js/background.js` | Destination structures, material fracture and scenery |
| `js/game-ui.js`, `css/style.css` | Full-viewport stage, restrained overlays, menus, records and album |
| `js/storage.js`, `js/finish-photo.js` | Safe local history and exact-pose PNG keepsakes |
| `js/audio.js`, `js/input.js` | Bounded local sound and shared input-source ownership |

Historical tests and fixture files are preserved. Additive tests in `tests/dynamic-systems.test.cjs` and `tests/uplift-review.test.cjs` cover new timing/geometry, safe fallback, phase variation, camera stability, destruction lifetime and persistence separation. `new-assets/` holds original packs. [Presentation notes](evidence/dynamic-uplift/PRESENTATION.md) document the Neet derivation.

## Evidence and limits

[Final uplift report](evidence/dynamic-uplift/REPORT.md) covers implementation, validation, recordings, before/after sequences and remaining limits. [Milestone status](evidence/dynamic-uplift/STATUS.md) records milestones and decisions. Previous release-candidate reports remain historical evidence.

Browser emulation does not establish physical iPad touch/audio/GPU behavior. Deterministic completion and recorded desktop runs support bounded correctness and presentation judgments; they do not prove human enjoyment or voluntary replay. Audible mix and screen-reader gameplay require hands-on evaluation. Nothing is deployed.
