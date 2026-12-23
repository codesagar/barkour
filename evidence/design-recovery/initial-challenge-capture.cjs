const { chromium } = require('../../spikes/phaser-texas/node_modules/playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  const report = { method: 'Isolated fresh Playwright contexts, Chrome, production URL, real requestAnimationFrame time, sound off', runs: [] };
  for (let track = 0; track < 5; track++) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await context.newPage();
    const errors = [], failed = [];
    page.on('pageerror', error => errors.push(String(error)));
    page.on('requestfailed', request => failed.push({ url: request.url(), failure: request.failure() }));
    await page.goto('http://127.0.0.1:8013/');
    await page.waitForFunction(() => window.barkourGame?.state === 'START');
    await page.evaluate(({ track }) => {
      barkourGame.audio.enabled = false;
      barkourGame.selectTrack(track);
      barkourGame.selectCharacter(track % 2);
      barkourGame.selectedSpeedIndex = 0;
    }, { track });
    await page.locator('#playButton').click();
    await page.waitForFunction(() => barkourGame.state === 'PLAYING');
    const started = Date.now();
    const inputs = [];
    const samples = [];
    for (let i = 0; i < 450 && Date.now() - started < 18000; i++) {
      const state = await page.evaluate(() => {
        const g = barkourGame;
        const obstacle = g.course.obstacles.find(o => !o.hit && !o.passed && o.worldX > g.distance - 30);
        return { state: g.state, time: g.playTime, distance: g.distance, damage: g.damage, jumping: g.character.isJumping,
          obstacle: obstacle && { kind: obstacle.kind, dx: obstacle.worldX - g.distance, width: obstacle.width, height: obstacle.height, active: obstacle.active },
          dog: g.character.asset.assetId, effects: g.effects.length, fractures: g.fractures.length };
      });
      if (i % 25 === 0) samples.push(state);
      if (state.state !== 'PLAYING') break;
      if (!state.jumping && state.obstacle && state.obstacle.dx > 0 && state.obstacle.dx < 380 && state.obstacle.active !== false) {
        const kind = inputs.length % 2 ? 'pointer' : 'keyboard';
        if (kind === 'pointer') await page.mouse.click(470, 590); else await page.keyboard.press('Space');
        inputs.push({ time: state.time, kind, obstacle: state.obstacle.kind, dx: state.obstacle.dx });
      }
      if (i === 90 || i === 220 || i === 390) await page.screenshot({ path: `evidence/design-recovery/track-${track}-${i}.png` });
      await page.waitForTimeout(40);
    }
    report.runs.push({ track, elapsedMs: Date.now() - started, inputs, samples,
      final: await page.evaluate(() => ({ state: barkourGame.state, time: barkourGame.playTime, distance: barkourGame.distance, damage: barkourGame.damage,
        frameSamples: barkourGame.frameSamples.slice(-600), renderSamples: barkourGame.renderSamples.slice(-600), held: barkourGame.inputHandler.held.size })), errors, failed });
    await context.close();
  }
  for (let dog = 0; dog < 2; dog++) {
    const context = await browser.newContext({ viewport: { width: 1024, height: 768 } });
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:8013/');
    await page.waitForFunction(() => window.barkourGame?.state === 'START');
    await page.evaluate(dog => { barkourGame.audio.enabled = false; barkourGame.selectTrack(0); barkourGame.selectCharacter(dog); }, dog);
    await page.locator('#playButton').click();
    await page.waitForFunction(() => barkourGame.state === 'PLAYING');
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `evidence/design-recovery/dog-${dog}-run.png` });
    await page.keyboard.down('Space');
    await page.waitForTimeout(2200);
    const hold = await page.evaluate(() => ({ jumps: barkourGame.jumps, held: barkourGame.inputHandler.held.size, y: barkourGame.character.y }));
    await page.keyboard.up('Space');
    report[`dog${dog}`] = { hold };
    await context.close();
  }
  fs.writeFileSync('evidence/design-recovery/initial-challenge-capture.json', JSON.stringify(report, null, 2));
  await browser.close();
})().catch(error => { console.error(error); process.exitCode = 1; });
