# Texas Suntrail · bounded Phaser experiment

This is an isolated Phaser **4.2.1** + Arcade Physics vertical slice. It never loads from the production entry point and never writes production storage. No Capacitor or other engine is installed.

From the repository root:

```sh
npm ci --prefix spikes/phaser-texas
npm run serve --prefix spikes/phaser-texas
```

Open [the experiment](http://127.0.0.1:8000/spikes/phaser-texas/). Choose Buddy or Neet, challenge and optional fixed leap, then Run Texas. Tap Space / Up / the playfield for a low hop; hold for a full leap. P / Escape or Pause stops play; M toggles optional sound. Switching tabs pauses play. Original atlas pixels, frame timing, scale and paw origin are preserved.

The excerpt starts at `pipeline.worldX - course.unit * 1.25` and ends at the real course finish. Explorer spans **13,230 → 22,320 world px** (9,090 px). It starts with fresh selected-difficulty speed and no prior powers/score, like an isolated checkpoint; it does not pretend to resume the state of a completed full-course approach. All manifest coordinates, intervening pickups, obstacles, powers and support geometry remain intact. Missing the gap returns safely to ground. Results freeze the actual selected dog and crossing frame/height; no album or download is added.

The default is `compensated` Arcade physics: Arcade performs body movement and one-way static collision, while a small compatibility adapter supplies midpoint velocity to retain the production trapezoidal jump rule. [Native Arcade mode](http://127.0.0.1:8000/spikes/phaser-texas/?physics=native) deliberately removes that compensation to measure the behavior difference. Neither mode uses Matter. Both have a manually stepped 120 Hz Arcade world with automatic scene stepping disabled.

## Verification

```sh
# Production suite (unchanged)
node --test tests/*.test.cjs

# Focused preflight + actual Phaser browser replays
npm test --prefix spikes/phaser-texas

# If Playwright's Chromium is not installed on this machine:
cd spikes/phaser-texas
npx playwright install chromium
cd ../..

# Desktop/mobile controls, screenshots, freeze, timing and production comparison
npm run validate:browser --prefix spikes/phaser-texas
npm run measure --prefix spikes/phaser-texas
node spikes/phaser-texas/tests/native-measurement.cjs > spikes/phaser-texas/evidence/native-comparison.json
```

Browser tests start their own local server. A local HTTP server is required: this spike's read-only runtime bridge fetches unmodified classic production scripts into a private scope and suppresses their boot listener. Production still retains its existing direct-file behavior. This temporary `Function` bridge is **not** a proposed production module/build architecture and needs replacement before strict CSP deployment or native packaging.

## Boundaries

| File | Responsibility |
| --- | --- |
| `runtime-adapter.js` | Read-only access to production contracts/art/game methods; private in-memory Storage |
| `simulation.js` | Fixed-step course state, replay API, animation timing, production scoring/damage methods; no DOM |
| `arcade-adapter.js` | Actual Phaser bodies, one-way supports, gravity integration compatibility, manual world stepping |
| `rendering.js` | Phaser dog sprite/paw origin + CanvasTexture bridge for unchanged procedural scenery/finish art |
| `platform.js` | Keyboard/pointer/touch sources, focus/visibility lifecycle, event timing, no-op persistence port |
| `app.js` | Scene lifecycle, DOM controls, optional original Web Audio adapter, composition |
| `tests/` | VM production oracle, fixed tick inputs, actual Phaser browser replays and browser checks |
| `evidence/` | Measured parity, performance, decoded RGBA estimates, bundle bytes and inspected screenshots |

`window.texasSpike` exposes the simulation, scene, snapshot and metrics for local inspection. The Node `arcade-compatible` body is a fast **surrogate preflight only**; only browser tests marked `phaser-arcade` establish actual Phaser behavior.

See [REPORT.md](REPORT.md) for the decision, [REFERENCES.md](REFERENCES.md) for official documentation, and [REVIEW.md](REVIEW.md) for accessibility review. The experiment ends at this Texas sequence; no full rewrite or production migration is underway.
