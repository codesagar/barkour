# Barkour — The Great Pawventure

A local, one-button dog adventure with five open trails, Buddy and Neet, forgiving Explorer play, and finish-photo keepsakes. Made primarily for iPad and desktop. No build step, account, unlocks or currency.

## Play locally

```sh
python3 -m http.server 8013
```

Open [Barkour](http://127.0.0.1:8013/). Any static server works. All runtime assets are local. There are no accounts, logins or network requests.

Web comes first and a mobile app comes later. See [docs/PLATFORM.md](docs/PLATFORM.md) for the platform decisions and [AGENTS.md](AGENTS.md) for working rules.

## Controls

- **Space, Up, or press the playfield:** one full leap. Holding neither changes the arc nor repeats. A deliberate press in the last 160 ms before landing can buffer the next leap.
- **Escape / P / Pause:** pause or resume. Losing focus pauses and clears input.
- **Options:** Explorer (bumps never end a run), Adventurer (three hearts, water under the ledges), Trailblazer (faster, and the big flights need a kick), sound and fewer effects. **M** toggles sound.
- Ramps, powder lips, mushrooms and warm vents launch the dog by themselves. A press at the very top, or just before a mushroom, is a kick: it flies higher.
- Browser fullscreen is optional. Ordinary play already fills the viewport. On an Android phone it also holds the screen sideways.

All five trails are open and take roughly a minute. Each has four days: coming home brings the next one, with its own layout, light, rosettes and records, and the title lets you go back to any you have reached. Results offer the next destination, Run again (on the next day), Same day again, Choose a trail and Save photo. Scores, stars and souvenirs live in optional Run details and records. Section practice is available after challenge failures and saves no result or photo.

## Five places to explore

| Destination | Trail character |
|---|---|
| Texas Suntrail | Gallops: fences in twos and threes, tumbleweeds, a creek, ledges that climb over the wash, haystacks, and a flight over the harvest mound. |
| Alpine Dash | Flies: a powder lip first of all, snow walls, snowballs, a frozen lake, shelves that step down, and two lips in a row over a sleeping snow dog. |
| Pacific Coast | Waits, then goes: tide rocks, piles of crabs, tide channels, driftwood arches, beach balls, a dive off the pier, and a sandcastle to fly over. |
| Mosswood Trail | Bounces and ducks: mushrooms in chains, low boughs, a brook, a canopy, and three bounces up over the old oak. |
| Ember Ridge | Keeps a beat: a vent over lava, crystals that rise in time, basalt columns that climb, lava rocks, and a geode by moonlight. |

Everything to leap is sized from the leap of the dog that runs, so Neet's fences are taller than Buddy's and both have the same time to press. Trails get faster and closer together as they go, and the three modes have rules of their own. See [GAME_DESIGN.md](GAME_DESIGN.md).

Missing Super Paws leaves ordinary-leap solutions. Three rosettes and the highest treats are safe to miss. The last leap is the player's choice.

## Dogs, power and framing

Both dogs use their original raster expressions and animation frames. Buddy retains his integrated pant; Neet has an alert closed muzzle, which opens only to lick the winner. The rejected Canvas tongue overlay is removed. Original source sheets, manifests and pivots are preserved.

Super Paws lasts as long as the things there are to run through, with an eased 20% speed boost. Contact produces material-specific fragments and harmless aftermath. The dog stays visible and the camera stays steady. Reduced effects retain the essential contact response; the ring, timer and expiry cue also work without sound.

Camera scale, dog position and ground line remain fixed during play. Viewport changes recompute a uniform scale. Harder modes show a little more of what is coming. A phone is played on its side: held upright with rotation locked, the game lies sideways on the screen.

Each photo preserves the exact crossing frame and height. Its still composition fits airborne poses without cropping ears and exports a 1200×1000 PNG.

## Local history

Current results use version 4 and explicit Explorer/challenge rules. All five trails use `<track>-v3-recovery-5` (fitted to the leap). Earlier elevation-1, dynamic-2 and recovery-1 to recovery-4 geometry remains selectable for historical verification. Incompatible results never compare. Replacement first archives the old record; failed archive writes prevent replacement. Historical awards are not recomputed.

Current photos use the separate `barkour_finish_photos_v4_recovery_5` bucket. Earlier buckets and readers remain available in the album. Blocked storage still permits play and downloading the current photo.

## Development

### GitHub Pages

The game is published through GitHub Pages at [codesagar.github.io/barkour](https://codesagar.github.io/barkour/).

`python3 scripts/package-pages.py` produces the game-only `build/pages/` artifact from the HTML dependencies and character sheets (about 2.29 MiB). It excludes review videos, source art, and experiments. The workflow runs the tests and packaging on every pull request. Pushes to `main` (or a manual run) also deploy. Relative asset URLs support the `/barkour/` project path. Records and photos stay local to each browser origin; localhost progress does not automatically transfer to the hosted site.

### Checks

Requires Node 22 and Python 3.

```sh
node --test tests/*.test.cjs
python3 scripts/version-assets.py
git diff --check
```

Refresh content-hashed JS/CSS URLs after runtime edits. Canvas and deterministic 120 Hz simulation are retained. The Pages deployment publishes only the packaged static game; no backend or engine migration is required.

| File | Responsibility |
|---|---|
| `js/trails.js` | Today's five trails, written as scores and fitted to each dog's leap; what the modes change |
| `js/trail-days.js` | The other three days of each trail, written the same way; the wishes of the dog who waits |
| `js/trail-light.js` | The light of those days: hours, stars, lanterns, northern lights, falling leaves |
| `js/tracks.js` | Places, earlier layouts, moving collision geometry, branch support |
| `js/game.js` | Fixed-step integration, collisions, effects and steady camera |
| `js/dog-body.js` | Each dog's build, and what it does to the skeleton and the leap |
| `js/character.js` | Leap physics, reactions, and drawing the dog: painted where the browser can, sprites elsewhere |
| `js/dog-rig.js` | The skeleton every dog runs on: gallop, start, gathering, leap, landing, ears and tail |
| `js/dog-shell.js`, `js/dog-shell-data.js` | Stretches a dog's painted parts over the skeleton with WebGL2; how each dog's parts fit it |
| `js/dog-art.js` | The painted parts themselves, written by `scripts/build-dog-shells.py`; do not edit by hand |
| `js/dog-stage.js` | Puts the painted dogs on the trail, in the menus and in finish photos |
| `js/dog-motion.js` | Motion of the sprite dogs, for browsers without WebGL2 |
| `js/trail-art.js`, `js/trail-art-wild.js`, `js/trail-effects.js` | Everything that stands on today's trails, what happens when it is bumped, dust and splashes |
| `js/art.js`, `js/background.js` | Older materials, contact fragments, scenery and the light through a run |
| `js/game-ui.js`, `css/style.css` | Title, the strip and help lines during a run, cards, records and album |
| `js/sideways.js` | Lays the game on its side on an upright phone, and tells the stylesheet; `Sideways.box` measures things there |
| `js/homecoming.js` | The other dog waiting past the gate, the play bow, the licks for the winner, the trot home, the tape and paper; also the title's pair |
| `js/storage.js`, `js/finish-photo.js` | Provenance, safe local history and exact-pose keepsakes |
| `js/audio.js`, `js/input.js` | Bounded local sound and input ownership |

Historical fixtures are preserved. The historical uplift suite explicitly selects its earlier dynamic layout; the current power test follows each trail's authored contact count instead of requiring the rejected identical pair. New `recovery-*.test.cjs` coverage checks current physics, history separation and photo framing. Original art remains under `new-assets/` and `assets/characters/`.

## Verification and limits

The October 2026 release passed 147 automated tests covering both dogs, all five trails and difficulties, input ownership, traversal, timing and historical storage. The packaged game was also checked under a `/barkour/` URL prefix at desktop and tablet viewport sizes. Review notes from earlier rounds are under `evidence/`. Their screenshots and recordings are archived outside the repository. Earlier briefs are in [docs/history/](docs/history/).

Browser viewport emulation does not establish physical iPad touch/audio/GPU behavior. Deterministic checks and recorded desktop runs do not prove human enjoyment or voluntary replay. Audible mix and screen-reader gameplay require hands-on evaluation.
