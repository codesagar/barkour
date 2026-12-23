const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const { spawn } = require('node:child_process');
const path = require('node:path');
const { chromium } = require('playwright');
const { replay, fullExcerpt, assertClose } = require('./parity-runner.cjs');

const host = '127.0.0.1';
// Test files run in parallel, and interrupted runs may leave a server briefly
// alive. A process-derived port keeps this suite independent of either case.
const port = 40000 + (process.pid % 20000);
let server;
let browser;

async function waitForServer() {
    for (let attempt = 0; attempt < 50; attempt++) {
        try {
            const response = await fetch(`http://${host}:${port}/spikes/phaser-texas/`);
            if (response.ok) return;
        } catch {}
        await new Promise(resolve => setTimeout(resolve, 50));
    }
    throw new Error('Timed out starting the isolated Phaser test server');
}

before(async () => {
    server = spawn(process.execPath, [path.resolve(__dirname, '../server.cjs'), String(port)], { stdio: 'ignore' });
    await waitForServer();
    browser = await chromium.launch({ headless: true });
});

after(async () => {
    await browser?.close();
    server?.kill();
});

async function browserReplay(name, { dogIndex = 0, difficulty = 'EASY', maxTicks } = {}) {
    const fixture = require('./fixtures/texas-replays.json').replays[name];
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const browserErrors = [];
    page.on('pageerror', error => browserErrors.push(error.message));
    await page.goto(`http://${host}:${port}/spikes/phaser-texas/`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.texasSpike?.scene && window.texasSpike?.sim);
    const snapshot = await page.evaluate(({ fixture, dogIndex, difficulty, maxTicks }) => {
        // Start a fresh, real Arcade-backed slice for every trace so both the
        // dog and difficulty are constructed from the replay options.
        window.texasSpike.sim.destroy();
        const physics = window.BarkourPhaserArcade.create(window.texasSpike.scene, { integration: 'compensated' });
        const sim = window.BarkourTexasSimulation.createSlice({
            runtime: window.texasSpike.runtime,
            physics,
            integration: 'compensated',
            dogIndex,
            difficulty
        });
        const pipeline = sim.course.surfaces.find(item => item.kind === 'pipeline');
        const photo = sim.course.surfaces.find(item => item.photo);
        const startDistance = fixture.checkpoint === 'pipeline-trigger' ? pipeline.worldX - pipeline.triggerRadius :
            fixture.checkpoint === 'photo-trigger' ? photo.worldX - photo.triggerRadius : 0;
        sim.disableObstacles = true;
        sim.course.obstacles = [];
        sim.course.pickups = [];
        sim.reset({ startDistance });
        const events = new Map();
        for (const event of fixture.events) events.set(event.tick, [...(events.get(event.tick) || []), event.type]);
        let apex = 0;
        let landing = null;
        for (let tick = 0; tick < (maxTicks || fixture.maxTicks); tick++) {
            for (const type of events.get(tick) || []) {
                if (type === 'press') sim.press('replay');
                if (type === 'release') sim.release('replay');
            }
            const step = sim.step(1 / 120);
            apex = Math.max(apex, step.height);
            if (!landing && tick > 0 && step.grounded) landing = { tick: step.tick, time: step.playTime };
            if (sim.state !== 'PLAYING') break;
        }
        return { ...sim.snapshot(), replayMetrics: { apex, landing } };
    }, { fixture, dogIndex, difficulty, maxTicks });
    await page.close();
    assert.deepEqual(browserErrors, [], `browser errors during ${name}`);
    return snapshot;
}

async function browserFullExcerpt() {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const browserErrors = [];
    page.on('pageerror', error => browserErrors.push(error.message));
    await page.goto(`http://${host}:${port}/spikes/phaser-texas/`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.texasSpike?.scene && window.texasSpike?.sim);
    const result = await page.evaluate(() => {
        window.texasSpike.sim.destroy();
        const physics = window.BarkourPhaserArcade.create(window.texasSpike.scene, { integration: 'compensated' });
        const sim = window.BarkourTexasSimulation.createSlice({ runtime: window.texasSpike.runtime, physics, integration: 'compensated' });
        const pipeline = sim.course.surfaces.find(item => item.kind === 'pipeline');
        sim.reset({ startDistance: pipeline.worldX - sim.course.unit * 1.25 });
        for (let tick = 0; tick < 3500 && sim.state === 'PLAYING'; tick++) sim.step(1 / 120);
        return { snapshot: sim.snapshot(), flow: { ...sim.flow }, result: sim.result };
    });
    await page.close();
    assert.deepEqual(browserErrors, [], 'browser errors during full Texas excerpt');
    return result;
}

function event(snapshot, type) {
    return snapshot.events.find(item => item.type === type);
}

function assertWorld(snapshot) {
    assert.equal(snapshot.engine, 'phaser-arcade');
    assert.equal(snapshot.arcadeWorld.fixedStep, true);
    assert.equal(snapshot.arcadeWorld.fps, 120);
    assert.equal(snapshot.arcadeWorld.customUpdate, true);
    assert.deepEqual(snapshot.arcadeWorld.gravity, { x: 0, y: 1650 });
    assert.equal(snapshot.arcadeWorld.phaserVersion, '4.2.1');
}

function assertEventParity(actual, expected, type) {
    const a = event(actual, type);
    const b = expected.events.find(item => item.type === type);
    assert.equal(Boolean(a), Boolean(b), `${type} presence`);
    if (!a) return;
    assert.equal(a.tick, b.tick, `${type}.tick`);
    assertClose(a.time, b.time, `${type}.time`, 1e-6);
    assertClose(a.distance, b.distance, `${type}.distance`, 1e-6);
    if (Number.isFinite(a.pawY) || Number.isFinite(b.pawY)) assertClose(a.pawY, b.pawY, `${type}.pawY`, 1e-6);
}

test('actual Phaser Arcade replay matches the production pipe launch, first-pipe landing, gap recovery, and course travel', async () => {
    const trace = replay('pipeline-miss-recovery');
    const expected = trace.production.state;
    const expectedEvents = trace.phaserPreflight.state;
    const actual = await browserReplay('pipeline-miss-recovery');
    assertWorld(actual);
    assert.equal(actual.flags.pipelineLaunched, true);
    assert.equal(actual.flags.firstPipeLanded, true);
    assert.equal(actual.flags.secondPipeLanded, false);
    assert.equal(actual.flags.recoveredToGround, true);
    assertClose(actual.distance, expected.distance, 'miss course travel', 1e-6);
    assertClose(actual.pawY, expected.pawY, 'miss recovery paw height', 1e-6);
    for (const type of ['surface-launch', 'first-pipe-land', 'gap-enter', 'ground-recovery']) assertEventParity(actual, expectedEvents, type);
});

test('actual Phaser Arcade preserves the release-sensitive full-leap and tap-hop apex and airtime for both dogs', async () => {
    for (const dogIndex of [0, 1]) {
        for (const name of ['full-leap', 'tap-hop']) {
            const expected = replay(name, { dogIndex }).production;
            const actual = await browserReplay(name, { dogIndex });
            assertWorld(actual);
            assertClose(actual.replayMetrics.apex, expected.apex, `${name}/${dogIndex} apex`, 1e-6);
            assert.equal(actual.replayMetrics.landing.tick, expected.landing.tick, `${name}/${dogIndex} landing tick`);
            assertClose(actual.replayMetrics.landing.time, expected.landing.time, `${name}/${dogIndex} airtime`, 1e-6);
            assert.equal(actual.animationFrame, expected.state.frame, `${name}/${dogIndex} final frame`);
        }
    }
});

test('actual Phaser Arcade replay matches the player-controlled leap and second-pipe landing', async () => {
    const trace = replay('pipeline-gap-landing');
    const expected = trace.production.state;
    const expectedEvents = trace.phaserPreflight.state;
    const actual = await browserReplay('pipeline-gap-landing');
    assertWorld(actual);
    assert.equal(actual.flags.secondPipeLanded, true);
    assert.equal(actual.flags.recoveredToGround, false);
    for (const type of ['surface-launch', 'first-pipe-land', 'jump', 'second-pipe-land']) assertEventParity(actual, expectedEvents, type);
});

test('actual Phaser Arcade photo spring preserves selected dog, frozen frame, height, distance, and finish time', async () => {
    for (const dogIndex of [0, 1]) {
        const expected = replay('finish-spring', { dogIndex }).production.state;
        const actual = await browserReplay('finish-spring', { dogIndex });
        assertWorld(actual);
        assert.equal(actual.state, 'COMPLETE');
        assert.equal(actual.finish.assetId, expected.finish.assetId);
        assert.equal(actual.finish.state, expected.finish.state);
        assert.equal(actual.finish.frame, expected.finish.frame);
        assertClose(actual.finish.height, expected.finish.height, `dog ${dogIndex} finish height`, 1e-6);
        assertClose(actual.finish.distance, expected.distance, `dog ${dogIndex} finish distance`, 1e-6);
        assertClose(actual.finish.time, expected.finish.seconds, `dog ${dogIndex} finish time`, 1e-6);
    }
});

test('actual Phaser Arcade completes the unstripped Texas excerpt with production scoring, Flow, pickups, smashes, and finish data', async () => {
    const expected = fullExcerpt().production;
    const actual = await browserFullExcerpt();
    assertWorld(actual.snapshot);
    assert.equal(actual.snapshot.state, 'COMPLETE');
    for (const field of ['distance', 'pawY', 'velocityY', 'playTime', 'score', 'treats', 'souvenirs', 'smashes', 'damage']) {
        assertClose(actual.snapshot[field], expected[field], `excerpt ${field}`, 1e-6);
    }
    assert.equal(actual.flow.phrase, expected.flow.phrase);
    assert.equal(actual.flow.total, expected.flow.total);
    // The isolated start omits the production game's zero-score pre-excerpt
    // section; section records are outside this bounded slice's persistence
    // boundary. Its represented section scores remain identical.
    assert.deepEqual(actual.result.sections, expected.sections.filter(score => score !== 0));
    assert.equal(actual.result.score, expected.score);
    assert.equal(actual.snapshot.finish.frame, expected.finish.frame);
    assertClose(actual.snapshot.finish.height, expected.finish.height, 'excerpt finish height', 1e-6);
    assertClose(actual.snapshot.finish.time, expected.finish.seconds, 'excerpt finish time', 1e-6);
});
