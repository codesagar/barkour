# Platform decisions: web first, mobile later

Decided 2026-12-23. Revisit a decision only when the evidence it names changes.

## 1. Web is the product today

The game ships as a static site on GitHub Pages: HTML5 Canvas, vanilla JavaScript, no build step and no runtime dependencies. `scripts/package-pages.py` copies only what `index.html` needs into `build/pages/`, about 2.3 MiB. That folder is the one deployable artifact, for the web now and for mobile later.

## 2. Keep the custom engine

There's no engine migration. [ENGINE_EVALUATION.md](ENGINE_EVALUATION.md) chose Phaser as the best candidate, and the [Texas Phaser trial](../spikes/phaser-texas/REPORT.md) then rebuilt one trail in it. The trial only matched the current game's feel by adding compatibility code. It showed no performance, simplicity or mobile benefit. Revisit this only if physical-device testing finds a rendering or performance problem the Canvas renderer can't fix.

## 3. Mobile means wrapping the web build, not rewriting it

When it's time for app stores, wrap `build/pages/` in [Capacitor](https://capacitorjs.com/docs) for iOS and Android. One game codebase serves the web and both stores. Planned order:

1. **Install to home screen (PWA).** Add a web app manifest, icons and an offline service worker. This is cheap, improves the web version and tests the game as a standalone app on a real iPad or phone.
2. **Test on physical devices.** Check touch latency, audio unlock, frame rate, safe areas (notch and home bar) and portrait/landscape on a real iPad, an iPhone and an Android phone. Browser emulation doesn't count; the existing reports already say this hasn't been done.
3. **Add Capacitor.** Use `webDir: build/pages`. Replace the two browser-only pieces with native plugins: the finish-photo download becomes the share sheet, and records and photos move from `localStorage` to durable app storage, because iOS can clear WebView storage.
4. **Prepare for the stores.** App icon and splash screen, privacy label ("no data collected": everything stays on the device), age rating, screenshots and orientation policy.

Don't add a Capacitor project before step 2 passes. A native project that nobody tests on a device is just maintenance.

## 4. What keeps the game portable now

- Relative asset URLs and no runtime network requests. Fonts, art and sound are all local.
- One input path for touch, pointer and keyboard, with one leap per deliberate press.
- All persistence goes through `js/storage.js`, so a native storage backend can replace it in one place.
- High-resolution sources for the dogs (512 px) and scenery stay in the repo for high-density screens.
- No accounts, no backend and no purchases. This keeps store review and privacy labels simple. Adding any of them is an owner decision.

## 5. Originality

Barkour's dogs, trails, art and sound are original. The unused Mario-style sprites from the first prototype were removed from the repo. Don't add characters, art or themes from existing games or brands. App stores reject this, and it isn't the game's identity.

## 6. How work flows

- Work on branches and pull requests. CI runs the tests on each pull request. A merge to `main` deploys to GitHub Pages.
- Review screenshots and recordings go in `evidence/`, which Git ignores for media. Older media is in `../barkour-archive/` next to the repo.
- Real playtesting comes before the next large gameplay change. The game passes its automated checks; nobody has yet confirmed that people enjoy it on the device it targets.
