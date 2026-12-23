const { chromium } = require('../../spikes/phaser-texas/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.resolve(__dirname, '../..');
const out = path.join(root, 'evidence/design-recovery/browser-engineering');
fs.mkdirSync(out, { recursive: true });
const stats = values => { values = [...values].sort((a,b) => a-b); return { n: values.length, p50: values[Math.floor(values.length*.5)], p95: values[Math.floor(values.length*.95)], max: values.at(-1) }; };

(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  const report = { browser: await browser.version(), method: {}, accelerated: {}, realtime: {} };

  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, acceptDownloads: true });
  const page = await context.newPage();
  const errors = [], failed = [];
  page.on('pageerror', error => errors.push(String(error)));
  page.on('requestfailed', request => failed.push({ url: request.url(), failure: request.failure() }));
  await page.addInitScript(() => {
    window.listenerAudit = { added: 0, removed: 0 };
    const add = EventTarget.prototype.addEventListener, remove = EventTarget.prototype.removeEventListener;
    EventTarget.prototype.addEventListener = function (...args) { listenerAudit.added++; return add.apply(this, args); };
    EventTarget.prototype.removeEventListener = function (...args) { listenerAudit.removed++; return remove.apply(this, args); };
  });
  await page.goto('http://127.0.0.1:8013/');
  await page.waitForFunction(() => barkourGame?.state === 'START');
  await page.addScriptTag({ path: path.join(root, 'tests/rc-browser.js') });

  const lifecycle = [], cdp = await context.newCDPSession(page);
  for (let index = 0; index < 30; index++) {
    const item = await page.evaluate(index => {
      barkourRC.start(index % 5, index % 2, index % 3); barkourRC.finish('smash');
      const g = barkourGame;
      return { index, state: g.state, layout: g.course.layoutId, effects: g.effects.length, fractures: g.fractures.length,
        voices: g.audio.voices.size, held: g.inputHandler.held.size, dom: document.querySelectorAll('*').length,
        listeners: { ...listenerAudit }, heap: performance.memory?.usedJSHeapSize };
    }, index);
    if (index % 5 === 4) { await cdp.send('HeapProfiler.collectGarbage'); item.heapAfterGC = await page.evaluate(() => performance.memory?.usedJSHeapSize); }
    lifecycle.push(item);
  }

  const controls = await page.evaluate(() => {
    const g = barkourGame; barkourRC.start(0, 0, 0);
    g.audio.enabled = true; g.ui.syncState();
    return { initialSound: g.audio.enabled, initialState: g.state };
  });
  await page.keyboard.press('m'); controls.afterM = await page.evaluate(() => barkourGame.audio.enabled);
  await page.keyboard.press('p'); controls.afterPause = await page.evaluate(() => ({ state: barkourGame.state, held: barkourGame.inputHandler.held.size }));
  await page.keyboard.press('p'); controls.afterResume = await page.evaluate(() => ({ state: barkourGame.state, held: barkourGame.inputHandler.held.size }));
  await page.keyboard.down('Space');
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  controls.afterBlur = await page.evaluate(() => ({ state: barkourGame.state, held: barkourGame.inputHandler.held.size, buffer: barkourGame.character.jumpBuffer }));
  await page.keyboard.up('Space');
  await page.evaluate(() => { barkourGame.resume(); barkourGame.startGame({ retry: true }); barkourGame.state = 'PLAYING'; barkourGame.character.setState('run'); });
  controls.afterRestart = await page.evaluate(() => ({ state: barkourGame.state, held: barkourGame.inputHandler.held.size, effects: barkourGame.effects.length, fractures: barkourGame.fractures.length }));

  const downloads = [];
  for (let track = 0; track < 5; track++) for (let dog = 0; dog < 2; dog++) {
    await page.evaluate(({ track, dog }) => {
      Storage.write = () => false;
      barkourRC.start(track, dog, 0); barkourRC.finish('smash');
    }, { track, dog });
    const state = await page.evaluate(() => ({ state: barkourGame.state, persistence: barkourGame.persistence,
      hasPhoto: !!barkourGame.finishPhoto, layout: barkourGame.course.layoutId }));
    const pending = page.waitForEvent('download');
    await page.locator('#downloadFinishPhoto').click();
    const download = await pending;
    const file = path.join(out, `blocked-${track}-${dog}.png`);
    await download.saveAs(file);
    const bytes = fs.readFileSync(file);
    downloads.push({ track, dog, state, file: path.relative(root, file), size: bytes.length,
      pngSignature: bytes.subarray(0, 8).toString('hex'), sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
      status: await page.locator('#finishPhotoStatus').innerText() });
  }
  report.method.accelerated = 'Chrome isolated context, 1280x720, development RC harness stepping production Game at fixed 120Hz; real storage writes replaced with failure only inside page; literal browser downloads saved to disk.';
  report.accelerated = { lifecycle, controls, downloads, errors, failed };
  await context.close();

  const realtimeContext = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const realtimePage = await realtimeContext.newPage();
  const realtimeErrors = [], realtimeFailed = [], inputs = [];
  realtimePage.on('pageerror', error => realtimeErrors.push(String(error)));
  realtimePage.on('requestfailed', request => realtimeFailed.push({ url: request.url(), failure: request.failure() }));
  await realtimePage.goto('http://127.0.0.1:8013/');
  await realtimePage.waitForFunction(() => barkourGame?.state === 'START');
  await realtimePage.evaluate(() => { barkourGame.audio.enabled = false; barkourGame.selectTrack(0); barkourGame.selectCharacter(0); barkourGame.selectedSpeedIndex = 0; });
  await realtimePage.locator('#playButton').click();
  await realtimePage.waitForFunction(() => barkourGame.state === 'PLAYING');
  const began = Date.now();
  while (Date.now() - began < 75000) {
    const state = await realtimePage.evaluate(() => {
      const g = barkourGame;
      const obstacle = g.course.obstacles.find(item => !item.hit && !item.passed && item.worldX > g.distance - 40);
      return { state: g.state, time: g.playTime, distance: g.distance, damage: g.damage, jumping: g.character.isJumping,
        powered: g.powers.star > 0, obstacle: obstacle && { worldX: obstacle.worldX, active: obstacle.active, smash: obstacle.smash } };
    });
    if (state.state !== 'PLAYING') break;
    const obstacle = state.obstacle;
    if (!state.jumping && obstacle && obstacle.active !== false && !(state.powered && obstacle.smash) &&
        obstacle.worldX > state.distance && obstacle.worldX - state.distance < 360) {
      const kind = inputs.length % 2 ? 'pointer' : 'keyboard';
      if (kind === 'pointer') await realtimePage.mouse.click(460, 590); else await realtimePage.keyboard.press('Space');
      inputs.push({ kind, time: state.time, dx: obstacle.worldX - state.distance });
    }
    await realtimePage.waitForTimeout(40);
  }
  const realtime = await realtimePage.evaluate(() => { const g = barkourGame; return { state: g.state, layout: g.course.layoutId,
    time: g.playTime, wallTime: g.wallTime, distance: g.distance, damage: g.damage, result: g.result, persistence: g.persistence,
    frameSamples: g.frameSamples, renderSamples: g.renderSamples, effects: g.effects.length, fractures: g.fractures.length,
    voices: g.audio.voices.size, held: g.inputHandler.held.size, heap: performance.memory?.usedJSHeapSize }; });
  report.method.realtime = 'Chrome isolated context on local Mac, 1280x720, real requestAnimationFrame wall time, sound disabled, alternating Playwright Space/pointer software controller polled every 40ms; no time acceleration.';
  report.realtime = { elapsedMs: Date.now() - began, inputs, ...realtime,
    frame: stats(realtime.frameSamples), render: stats(realtime.renderSamples), errors: realtimeErrors, failed: realtimeFailed };
  delete report.realtime.frameSamples; delete report.realtime.renderSamples;
  await realtimePage.screenshot({ path: path.join(out, 'realtime-finish.png') });
  await realtimeContext.close();
  fs.writeFileSync(path.join(root, 'evidence/design-recovery/technical-browser-engineering.json'), JSON.stringify(report, null, 2));
  await browser.close();
})().catch(error => { console.error(error); process.exitCode = 1; });
