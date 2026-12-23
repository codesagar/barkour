const assert = require('node:assert/strict');
const { test } = require('node:test');
const simulation = require('../simulation.js');
const { loadProduction, createProductionGame } = require('./production-oracle.cjs');
const { replay, fullExcerpt, assertParity, assertFullExcerptParity, assertClose, STEP } = require('./parity-runner.cjs');

test('Texas input replays keep the full-leap apex, airtime, atlas frame, and paw pivot exact for Buddy and Neet', () => {
    for (const dogIndex of [0, 1]) {
        const result = replay('full-leap', { dogIndex });
        assert.equal(assertParity(result), true);
        assert.ok(result.production.apex > 278 && result.production.apex < 281);
        assertClose(result.production.landing.time, 1.1666666666666652, `dog ${dogIndex} full leap airtime`);
    }
});

test('Texas replays preserve a released low-hop trajectory and fixed 120 Hz travel across difficulties', () => {
    for (const difficulty of ['EASY', 'MEDIUM', 'HARD']) {
        const result = replay('tap-hop', { dogIndex: 0, difficulty });
        assert.equal(assertParity(result), true);
        assert.ok(result.production.apex > 131 && result.production.apex < 133);
        assertClose(result.production.landing.time, .8, `${difficulty} tap airtime`);
    }
});

test('Texas pipeline replay lands on the first pipe, misses the real gap, and recovers safely to ground', () => {
    const result = replay('pipeline-miss-recovery');
    assert.equal(assertParity(result), true);
    assert.equal(result.phaserPreflight.state.flags.pipelineLaunched, true);
    assert.equal(result.phaserPreflight.state.flags.firstPipeLanded, true);
    assert.equal(result.phaserPreflight.state.flags.secondPipeLanded, false);
    assert.equal(result.phaserPreflight.state.flags.recoveredToGround, true);
});

test('Texas pipeline replay accepts a player-owned full leap and lands on the second pipe', () => {
    const result = replay('pipeline-gap-landing');
    assert.equal(assertParity(result), true);
    assert.equal(result.phaserPreflight.state.flags.firstPipeLanded, true);
    assert.equal(result.phaserPreflight.state.flags.secondPipeLanded, true);
    assert.equal(result.phaserPreflight.state.flags.recoveredToGround, false);
});

test('Texas photo spring freezes each selected dog at the same height, frame, course distance, and finish time', () => {
    for (const dogIndex of [0, 1]) {
        const result = replay('finish-spring', { dogIndex });
        assert.equal(assertParity(result), true);
        assert.ok(result.production.state.finish.height > 70 && result.production.state.finish.height < 220);
        assert.equal(result.production.state.finish.assetId, dogIndex ? 'neet' : 'buddy');
    }
});

test('automatic launch is not cut by a player release', () => {
    const runtime = loadProduction();
    const production = createProductionGame(runtime);
    const surface = production.course.surfaces.find(item => item.kind === 'pipeline');
    production.course.obstacles = []; production.course.pickups = [];
    production.distance = surface.worldX - surface.triggerRadius;
    production.updatePlaying(STEP);
    production.character.releaseJump();

    const slice = simulation.createSlice({ runtime, startDistance: surface.worldX - surface.triggerRadius, disableObstacles: true });
    slice.step(STEP);
    // This is intentionally the simulation boundary, not a DOM input release:
    // the launcher already owns the vertical impulse.
    slice._releaseJump();
    assert.equal(production.character.velocityY, -840);
    assertClose(slice.snapshot().velocityY, production.character.velocityY, 'pipeline release ownership');
});

test('buffered late input becomes a hop at landing, fixed leap ignores release, and the final held source owns release', () => {
    const runtime = loadProduction();
    const production = createProductionGame(runtime);
    const buffered = simulation.createSlice({ runtime, startDistance: 0, disableObstacles: true });
    production.jump(); buffered.press('primary');
    production.releaseJump(); buffered.release('primary');
    for (let tick = 0; tick < 80; tick++) { production.updatePlaying(STEP); buffered.step(STEP); }
    production.jump(); buffered.press('buffer');
    production.releaseJump(); buffered.release('buffer');
    let sawBufferedTakeoff = false;
    for (let tick = 0; tick < 120; tick++) {
        production.updatePlaying(STEP); const snapshot = buffered.step(STEP);
        if (production.character.isJumping && production.character.velocityY === -640) sawBufferedTakeoff = true;
        if (snapshot.velocityY === -640 && snapshot.tick > 90) sawBufferedTakeoff = true;
    }
    assert.equal(sawBufferedTakeoff, true);
    assertClose(buffered.snapshot().pawY, production.character.y, 'buffered hop paw position');

    const fixedProduction = createProductionGame(runtime); fixedProduction.assisted = true;
    const fixedSlice = simulation.createSlice({ runtime, startDistance: 0, assisted: true, disableObstacles: true });
    fixedProduction.jump(); fixedProduction.releaseJump(); fixedSlice.press('pointer'); fixedSlice.release('pointer');
    assert.equal(fixedProduction.character.velocityY, -960);
    assertClose(fixedSlice.snapshot().velocityY, fixedProduction.character.velocityY, 'fixed leap release');

    const held = simulation.createSlice({ runtime, startDistance: 0, disableObstacles: true });
    held.press('pointer'); held.press('key:Space'); held.release('pointer');
    assertClose(held.snapshot().velocityY, -960, 'first source release');
    held.release('key:Space');
    assertClose(held.snapshot().velocityY, -640, 'last source release');
});

test('the unstripped Texas excerpt preserves automatic running, star collection, two smashes, scoring, and frozen finish', () => {
    const result = fullExcerpt();
    assert.equal(assertFullExcerptParity(result), true);
    assert.equal(result.production.treats, 10);
    assert.equal(result.production.smashes, 2);
    assert.equal(result.production.damage, 0);
});
