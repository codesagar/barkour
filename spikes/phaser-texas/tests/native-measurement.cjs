/* Generate actual-browser native-vs-compensated Arcade evidence. */
const { spawn } = require('node:child_process');
const path = require('node:path');
const { chromium } = require('playwright');
const { loadProduction, createProductionGame } = require('./production-oracle.cjs');

const host = '127.0.0.1';
const port = Number(process.argv[2] || 43217);
const url = `http://${host}:${port}/spikes/phaser-texas/`;
const STEP = 1 / 120;

const round = value => Number.isFinite(value) ? Number(value.toFixed(9)) : value;

async function waitForServer() {
    for (let attempt = 0; attempt < 80; attempt++) {
        try { if ((await fetch(url)).ok) return; } catch {}
        await new Promise(resolve => setTimeout(resolve, 50));
    }
    throw new Error('Timed out starting Texas measurement server');
}

function productionJump(kind) {
    const runtime = loadProduction();
    const game = createProductionGame(runtime);
    game.course.obstacles = []; game.course.pickups = [];
    let apex = 0, landingTick = null;
    for (let tick = 0; tick < 220; tick++) {
        if (tick === 0) game.jump();
        if (kind === 'hop' && tick === 1) game.releaseJump();
        game.updatePlaying(STEP);
        apex = Math.max(apex, 600 - game.character.y);
        if (tick > 0 && !game.character.isJumping) { landingTick = tick + 1; break; }
    }
    return { apexPx: round(apex), airtimeTicks: landingTick, airtimeSeconds: round(landingTick * STEP) };
}

function productionPipeline(controlled) {
    const runtime = loadProduction();
    const game = createProductionGame(runtime);
    const pipeline = game.course.surfaces.find(item => item.kind === 'pipeline');
    const [first, second] = game.course.platforms;
    game.distance = pipeline.worldX - pipeline.triggerRadius;
    game.background.distance = game.distance;
    game.course.obstacles = []; game.course.pickups = [];
    const metrics = { pipelineLaunchTick: null, firstPipeLandingTick: null,
        gapRecoveryTick: null, controlledGapLandingTick: null };
    for (let tick = 0; tick < 620; tick++) {
        if (controlled && tick === 250) game.jump();
        game.updatePlaying(STEP);
        if (!metrics.pipelineLaunchTick && pipeline.used) metrics.pipelineLaunchTick = tick + 1;
        if (!metrics.firstPipeLandingTick && !game.character.isJumping && game.character.groundY === first.y)
            metrics.firstPipeLandingTick = tick + 1;
        if (!metrics.gapRecoveryTick && !controlled && !game.character.isJumping &&
            game.character.groundY === 600 && game.distance > first.worldEnd)
            metrics.gapRecoveryTick = tick + 1;
        if (!metrics.controlledGapLandingTick && controlled && !game.character.isJumping &&
            game.character.groundY === second.y && game.distance >= second.worldStart)
            metrics.controlledGapLandingTick = tick + 1;
    }
    return metrics;
}

function productionFinish() {
    const runtime = loadProduction();
    const game = createProductionGame(runtime);
    const pipeline = game.course.surfaces.find(item => item.kind === 'pipeline');
    game.distance = pipeline.worldX - game.course.unit * 1.25;
    game.background.distance = game.distance;
    for (let tick = 0; tick < 4000 && game.state === 'PLAYING'; tick++) game.updatePlaying(STEP);
    return { heightPx: round(runtime.FinishPhoto.height(game.finishPhoto)),
        timeSeconds: round(game.finishPhoto.seconds), distancePx: round(game.distance),
        score: game.result.score, treats: game.treats, smashes: game.smashes, damage: game.damage };
}

function productionMetrics() {
    return { fullLeap: productionJump('full'), tapHop: productionJump('hop'),
        pipelineMiss: productionPipeline(false), pipelineControlled: productionPipeline(true),
        defaultExcerptFinish: productionFinish() };
}

function deltaMetrics(candidate, production) {
    const walk = (actual, expected) => Object.fromEntries(Object.keys(expected).map(key => {
        if (expected[key] && typeof expected[key] === 'object') return [key, walk(actual[key], expected[key])];
        return [key, Number.isFinite(expected[key]) && Number.isFinite(actual[key]) ? round(actual[key] - expected[key]) : null];
    }));
    return walk(candidate, production);
}

(async () => {
    const server = spawn(process.execPath, [path.resolve(__dirname, '../server.cjs'), String(port)], { stdio: 'ignore' });
    let browser;
    try {
        await waitForServer();
        browser = await chromium.launch({ headless: true });
        const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(url, { waitUntil: 'networkidle' });
        await page.waitForFunction(() => window.texasSpike?.scene && window.texasSpike?.runtime);
        const arcade = await page.evaluate(() => {
            let active = window.texasSpike.sim;
            const STEP = 1 / 120;
            const round = value => Number.isFinite(value) ? Number(value.toFixed(9)) : value;
            function fresh(integration, options = {}) {
                active?.destroy?.();
                active = window.BarkourTexasSimulation.createSlice({
                    runtime: window.texasSpike.runtime,
                    physics: window.BarkourPhaserArcade.create(window.texasSpike.scene, { integration }),
                    integration,
                    ...options
                });
                return active;
            }
            function jump(integration, kind) {
                const sim = fresh(integration, { startDistance: 0, stripObstacles: true, stripPickups: true });
                let apex = 0, landingTick = null;
                for (let tick = 0; tick < 220; tick++) {
                    if (tick === 0) sim.press('measure');
                    if (kind === 'hop' && tick === 1) sim.release('measure');
                    const state = sim.step(STEP);
                    apex = Math.max(apex, state.height);
                    if (tick > 0 && state.grounded) { landingTick = state.tick; break; }
                }
                return { apexPx: round(apex), airtimeTicks: landingTick,
                    airtimeSeconds: round(landingTick * STEP) };
            }
            function pipeline(integration, controlled) {
                let sim = fresh(integration, { stripObstacles: true, stripPickups: true });
                const surface = sim.course.surfaces.find(item => item.kind === 'pipeline');
                sim.reset({ startDistance: surface.worldX - surface.triggerRadius });
                for (let tick = 0; tick < 620; tick++) {
                    if (controlled && tick === 250) sim.press('measure');
                    sim.step(STEP);
                }
                const eventTick = type => sim.events.find(event => event.type === type)?.tick ?? null;
                return { pipelineLaunchTick: eventTick('surface-launch'),
                    firstPipeLandingTick: eventTick('first-pipe-land'),
                    gapRecoveryTick: controlled ? null : eventTick('ground-recovery'),
                    controlledGapLandingTick: controlled ? eventTick('second-pipe-land') : null };
            }
            function finish(integration) {
                const sim = fresh(integration);
                for (let tick = 0; tick < 4000 && sim.state === 'PLAYING'; tick++) sim.step(STEP);
                return { heightPx: round(sim.finish.height), timeSeconds: round(sim.finish.seconds),
                    distancePx: round(sim.finish.distance), score: sim.result.score,
                    treats: sim.treats, smashes: sim.smashes, damage: sim.damage };
            }
            function collect(integration) {
                const first = fresh(integration).snapshot();
                return { engine: first.engine, integration, phaserVersion: first.arcadeWorld.phaserVersion,
                    fixedStep: first.arcadeWorld.fixedStep, fps: first.arcadeWorld.fps,
                    gravityY: first.arcadeWorld.gravity.y,
                    fullLeap: jump(integration, 'full'), tapHop: jump(integration, 'hop'),
                    pipelineMiss: pipeline(integration, false), pipelineControlled: pipeline(integration, true),
                    defaultExcerptFinish: finish(integration) };
            }
            const result = { compensated: collect('compensated'), native: collect('native') };
            active?.destroy?.();
            return result;
        });
        if (errors.length) throw new Error(`Browser errors: ${errors.join('; ')}`);
        const production = productionMetrics();
        const result = {
            schemaVersion: 1,
            measuredWith: 'Playwright Chromium desktop, actual Phaser Arcade browser runtime',
            phaserVersion: arcade.native.phaserVersion,
            fixedStepSeconds: STEP,
            production,
            compensated: arcade.compensated,
            native: arcade.native,
            deviations: {
                compensatedMinusProduction: deltaMetrics(arcade.compensated, production),
                nativeMinusProduction: deltaMetrics(arcade.native, production)
            },
            interpretation: 'Compensated mode retains Arcade bodies and support collision while supplying the production trapezoidal vertical displacement. Native mode uses Arcade semi-implicit gravity integration and records its deviations without broad tolerances.'
        };
        process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    } finally {
        await browser?.close();
        server.kill();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
