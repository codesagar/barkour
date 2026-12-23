const replayFixtures = require('./fixtures/texas-replays.json');
const simulation = require('../simulation.js');
const { loadProduction, createProductionGame, productionSnapshot } = require('./production-oracle.cjs');

const STEP = replayFixtures.fixedStep;
const EPSILON = 1e-9;

function assertClose(actual, expected, label, epsilon = EPSILON) {
    if (Math.abs(actual - expected) > epsilon) {
        throw new Error(`${label}: production=${expected}, Phaser preflight=${actual}, delta=${actual - expected}`);
    }
}

function checkpointDistance(game, checkpoint) {
    if (!checkpoint) return 0;
    if (checkpoint === 'pipeline-trigger') {
        const surface = game.course.surfaces.find(item => item.kind === 'pipeline');
        return surface.worldX - surface.triggerRadius;
    }
    if (checkpoint === 'photo-trigger') {
        const surface = game.course.surfaces.find(item => item.photo);
        return surface.worldX - surface.triggerRadius;
    }
    throw new Error(`Unknown replay checkpoint: ${checkpoint}`);
}

function eventsByTick(events) {
    const result = new Map();
    for (const event of events) {
        const list = result.get(event.tick) || [];
        list.push(event.type); result.set(event.tick, list);
    }
    return result;
}

function applyProductionInput(game, events) {
    for (const event of events || []) {
        if (event === 'press') game.jump();
        if (event === 'release') game.releaseJump();
    }
}

function applySliceInput(slice, events) {
    for (const event of events || []) {
        if (event === 'press') slice.press('replay');
        if (event === 'release') slice.release('replay');
    }
}

function collectProductionMarkers(game, tick, markers) {
    const dog = game.character;
    const first = game.course.platforms[0];
    const second = game.course.platforms[1];
    if (!markers.firstPipeLanding && !dog.isJumping && dog.groundY === 430) {
        markers.firstPipeLanding = { tick: tick + 1, distance: game.distance, time: game.playTime, pawY: dog.y };
    }
    if (!markers.secondPipeLanding && !dog.isJumping && dog.groundY === 430 && game.distance >= second.worldStart) {
        markers.secondPipeLanding = { tick: tick + 1, distance: game.distance, time: game.playTime, pawY: dog.y };
    }
    if (!markers.gapEntered && game.distance > first.worldEnd && game.distance < second.worldStart && dog.y > first.y + 1) {
        markers.gapEntered = true;
    }
    if (markers.gapEntered && !markers.groundRecovery && !dog.isJumping && dog.groundY === 600) {
        markers.groundRecovery = { tick: tick + 1, distance: game.distance, time: game.playTime, pawY: dog.y };
    }
}

function collectSliceMarkers(snapshot, markers) {
    const event = type => snapshot.events.find(item => item.type === type);
    const asMarker = (item, pawY) => item && ({ tick: item.tick, distance: item.distance, time: item.time, pawY: item.pawY ?? pawY });
    markers.firstPipeLanding ||= asMarker(event('first-pipe-land'), 430);
    markers.secondPipeLanding ||= asMarker(event('second-pipe-land'), 430);
    markers.groundRecovery ||= asMarker(event('ground-recovery'), 600);
}

function replay(name, { dogIndex = 0, difficulty = 'EASY', maxTicks } = {}) {
    const fixture = replayFixtures.replays[name];
    if (!fixture) throw new Error(`Unknown replay: ${name}`);
    const runtime = loadProduction();
    const production = createProductionGame(runtime, { dogIndex, difficulty });
    const startDistance = checkpointDistance(production, fixture.checkpoint);
    production.distance = startDistance;
    production.background.distance = startDistance;
    // The focused checkpoint tests assess elevation and finish geometry. Course
    // approach hazards belong to separate shipping tests and would make an
    // unchanged replay end before reaching the selected Texas sequence.
    production.course.obstacles = [];
    production.course.pickups = [];
    const slice = simulation.createSlice({ runtime, dogIndex, difficulty, startDistance, disableObstacles: true });
    const scheduled = eventsByTick(fixture.events);
    const productionMarkers = {};
    const sliceMarkers = {};
    let productionApex = 0;
    let sliceApex = 0;
    let productionLanding = null;
    let sliceLanding = null;
    const limit = maxTicks || fixture.maxTicks;
    for (let tick = 0; tick < limit; tick++) {
        const inputs = scheduled.get(tick);
        applyProductionInput(production, inputs);
        applySliceInput(slice, inputs);
        production.updatePlaying(STEP);
        const snapshot = slice.step(STEP);
        productionApex = Math.max(productionApex, production.character.groundY - production.character.y);
        sliceApex = Math.max(sliceApex, snapshot.height);
        if (!productionLanding && tick > 0 && !production.character.isJumping) productionLanding = { tick: tick + 1, time: production.playTime };
        if (!sliceLanding && tick > 0 && snapshot.grounded) sliceLanding = { tick: snapshot.tick, time: snapshot.playTime };
        collectProductionMarkers(production, tick, productionMarkers);
        collectSliceMarkers(snapshot, sliceMarkers);
        if (production.state !== 'PLAYING' && snapshot.state !== 'PLAYING') break;
    }
    const productionState = productionSnapshot(runtime, production);
    const sliceState = slice.snapshot();
    return {
        name, fixture, production: { state: productionState, apex: productionApex, landing: productionLanding, markers: productionMarkers },
        phaserPreflight: { state: sliceState, apex: sliceApex, landing: sliceLanding, markers: sliceMarkers }
    };
}

function fullExcerpt({ dogIndex = 0, difficulty = 'EASY' } = {}) {
    const runtime = loadProduction();
    const production = createProductionGame(runtime, { dogIndex, difficulty });
    const pipeline = production.course.surfaces.find(item => item.kind === 'pipeline');
    const startDistance = pipeline.worldX - production.course.unit * 1.25;
    production.distance = startDistance;
    production.background.distance = startDistance;
    const slice = simulation.createSlice({ runtime, dogIndex, difficulty, startDistance });
    for (let tick = 0; tick < 3500; tick++) {
        if (production.state === 'PLAYING') production.updatePlaying(STEP);
        if (slice.state === 'PLAYING') slice.step(STEP);
        if (production.state !== 'PLAYING' && slice.state !== 'PLAYING') break;
    }
    return { production: productionSnapshot(runtime, production), phaserPreflight: slice.snapshot(), startDistance };
}

function assertFullExcerptParity(result) {
    const expected = result.production;
    const actual = result.phaserPreflight;
    if (expected.state !== 'COMPLETE' || actual.state !== 'COMPLETE') throw new Error('Excerpt must reach the finish in both implementations');
    for (const field of ['distance', 'pawY', 'velocityY', 'playTime', 'score', 'treats', 'souvenirs', 'smashes', 'damage']) {
        assertClose(actual[field], expected[field], `full excerpt ${field}`);
    }
    if (actual.finish.assetId !== expected.finish.assetId || actual.finish.frame !== expected.finish.frame || actual.finish.state !== expected.finish.state) {
        throw new Error('Full excerpt frozen finish identity differs');
    }
    assertClose(actual.finish.height, expected.finish.height, 'full excerpt finish height');
    assertClose(actual.finish.time, expected.finish.seconds, 'full excerpt finish time');
    return true;
}

function compareMarker(actual, expected, label) {
    if (Boolean(actual) !== Boolean(expected)) throw new Error(`${label}: missing marker in ${actual ? 'production' : 'Phaser preflight'}`);
    if (!actual) return;
    if (actual.tick !== expected.tick) throw new Error(`${label}.tick: production=${expected.tick}, Phaser preflight=${actual.tick}`);
    assertClose(actual.distance, expected.distance, `${label}.distance`);
    assertClose(actual.time, expected.time, `${label}.time`);
    assertClose(actual.pawY, expected.pawY, `${label}.pawY`);
}

function assertParity(result) {
    const { production, phaserPreflight } = result;
    const expected = production.state;
    const actual = phaserPreflight.state;
    if (actual.engine !== 'arcade-compatible') throw new Error(`Node replay must identify its preflight adapter, got ${actual.engine}`);
    if (actual.arcadeWorld.fixedStep !== true || actual.arcadeWorld.fps !== 120 || actual.arcadeWorld.gravity.y !== 1650) {
        throw new Error(`Invalid preflight world configuration: ${JSON.stringify(actual.arcadeWorld)}`);
    }
    assertClose(phaserPreflight.apex, production.apex, `${result.name}.apex`);
    if (Boolean(phaserPreflight.landing) !== Boolean(production.landing)) throw new Error(`${result.name}.airtime landing mismatch`);
    if (production.landing) {
        if (phaserPreflight.landing.tick !== production.landing.tick) throw new Error(`${result.name}.airtime ticks differ`);
        assertClose(phaserPreflight.landing.time, production.landing.time, `${result.name}.airtime`);
    }
    assertClose(actual.distance, expected.distance, `${result.name}.courseTravel`);
    assertClose(actual.pawY, expected.pawY, `${result.name}.pawY`);
    assertClose(actual.velocityY, expected.velocityY, `${result.name}.velocityY`);
    if (actual.grounded !== expected.grounded) throw new Error(`${result.name}.grounded differs`);
    if (actual.animationState !== expected.animationState || actual.animationFrame !== expected.frame) {
        throw new Error(`${result.name}.animation: production=${expected.animationState}/${expected.frame}, Phaser preflight=${actual.animationState}/${actual.animationFrame}`);
    }
    compareMarker(phaserPreflight.markers.firstPipeLanding, production.markers.firstPipeLanding, `${result.name}.firstPipeLanding`);
    compareMarker(phaserPreflight.markers.secondPipeLanding, production.markers.secondPipeLanding, `${result.name}.secondPipeLanding`);
    compareMarker(phaserPreflight.markers.groundRecovery, production.markers.groundRecovery, `${result.name}.groundRecovery`);
    if (expected.finish || actual.finish) {
        if (!expected.finish || !actual.finish) throw new Error(`${result.name}.finish exists in only one implementation`);
        if (expected.finish.assetId !== actual.finish.assetId || expected.finish.frame !== actual.finish.frame || expected.finish.state !== actual.finish.state) {
            throw new Error(`${result.name}.frozen finish identity differs`);
        }
        assertClose(actual.finish.height, expected.finish.height, `${result.name}.finishHeight`);
        assertClose(actual.finish.distance, expected.distance, `${result.name}.finishDistance`);
        assertClose(actual.finish.time, expected.finish.seconds, `${result.name}.finishTime`);
    }
    return true;
}

module.exports = { STEP, replay, fullExcerpt, assertParity, assertFullExcerptParity, assertClose };
