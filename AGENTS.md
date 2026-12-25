# Barkour — guide for coding agents

Barkour — The Great Pawventure is an original one-button dog adventure. You pick Buddy or Neet and one of five short trails (Texas, Alpine, Coast, Mosswood, Ember). The web version is live at https://codesagar.github.io/barkour/. A mobile app comes later; see [docs/PLATFORM.md](docs/PLATFORM.md).

Read these before changing gameplay or art:

- [PRODUCT.md](PRODUCT.md): who the game is for, its principles and hard constraints
- [GAME_DESIGN.md](GAME_DESIGN.md): leap physics, difficulty and each trail's design
- [docs/PLATFORM.md](docs/PLATFORM.md): web-first and mobile-later decisions, plus what keeps the game portable
- [README.md](README.md): controls, file map and release process

`docs/history/` and most of `evidence/` hold earlier rounds of work. Some of it was rejected by the owner. Treat it as background, not instructions.

## Run and check

The game is static HTML5 Canvas with vanilla JavaScript. It has no build step and no runtime dependencies.

```sh
python3 -m http.server 8000           # then open http://127.0.0.1:8000/
node --test tests/*.test.cjs          # Node 22; all tests must pass
python3 scripts/version-assets.py     # after editing any js/*.js or css/style.css
python3 scripts/package-pages.py      # builds the deployable game into build/pages/
git diff --check
```

CI runs the tests on every pull request. Merging to `main` tests, packages and deploys to GitHub Pages.

## Working rules

- Work on a branch and open a pull request. Never push to `main` directly.
- Keep the core contract in PRODUCT.md: one deliberate action, a deterministic 120 Hz simulation, small and bounded differences between the dogs' builds (`js/dog-body.js`) and a steady camera. Changing it is a design decision for the owner.
- Today's trails are scores in `js/trails.js`: one letter per thing to do, sized from the leap of the dog that runs. Change letters or the numbers in `TRAIL_MODES`, never the size of one obstacle by hand, and run `tests/trails.test.cjs`. The other three days of each trail are in `js/trail-days.js`; run `tests/day-2`, `day-3`, `day-4` and `days.test.cjs` for those. A trail that passes is fair; play it to see whether it is fun.
- Gameplay changes need tests. Existing record and photo versions stay readable. Add a new layout version instead of silently changing an old one.
- Keep the game portable to a mobile app shell. Use relative asset URLs only, make no runtime network requests, keep touch, pointer and keyboard on the same input path, and keep all persistence behind `js/storage.js`.
- On a phone held upright the whole game lies on its side (`js/sideways.js`). So the stylesheet measures the window with `--vw`, `--vh`, `--svh`, `--dvh` and `--safe-*`, never with the units themselves, and scripts measure with `Sideways.box`, never with `getBoundingClientRect` or `innerWidth`. `tests/sideways.test.cjs` checks it.
- Everything in the game stays original. Don't add characters, art, sounds or themes from existing games or brands.
- Screenshots, recordings and other review media go under `evidence/`, which Git ignores for media. Commit only text notes. Older media lives outside the repo in `../barkour-archive/`.
- Keep player-facing text identity-neutral: name the dog or say "your dog", never he/she. The game is heading toward players' own dogs as characters; see "Future Direction" in PRODUCT.md.
- Original character art lives in `new-assets/` (source) and `assets/characters/` (runtime). Keep frame order, pivots and the 512 px sources. The painted dogs in `js/dog-art.js` are generated from the part sheets in `new-assets/dog-rig/` by `python3 scripts/build-dog-shells.py`; change the script, not the file.
- The 2025 Supabase accounts and leaderboard were removed (setup notes in `docs/history/`). Don't add accounts, a backend or network requests back; that is an owner decision (see `docs/PLATFORM.md`).
