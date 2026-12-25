// Today's trails (js/trails.js, layout recovery-5): that the obstacles fit the leap, that every
// leap can be made with time to spare by both dogs, and that the modes and the kick mean something.
// These prove that a run is fair. Whether it is fun, only playing it can say.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

const saved = new Map(), context = vm.createContext({ console, window: { addEventListener() {}, devicePixelRatio: 1 }, document: { addEventListener() {} }, performance: { now: () => 0 },
    localStorage: { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) } });
for (const file of ['config','pet-manifest','storage','character-assets','dog-body','character','tracks','trails','art','background','collision','homecoming','finish-photo','game-ui','game'])
    vm.runInContext(fs.readFileSync(path.join(root, 'js', `${file}.js`), 'utf8'), context);
const api = vm.runInContext('({CONFIG,CHARACTER_ASSETS,Character,TRACKS,Course,Background,Game,LeapRoom,DogBody,TRAIL_MODES,TRAIL_KINDS,TRAIL_SKINS})', context);
const MODES = ['EASY', 'MEDIUM', 'HARD'], STEP = 1 / 120, DOGS = [0, 1], TRACKS = [0, 1, 2, 3, 4];
const bodyOf = dog => api.DogBody.of(api.CHARACTER_ASSETS[dog].assetId);

function gameFor(track, mode, dog, options = {}) {
    const game = Object.create(api.Game.prototype);
    Object.assign(game, { canvas: { width: 1600, height: 800, clientHeight: 800 }, viewWidth: 1400, selectedTrackIndex: track, selectedSpeedIndex: mode, selectedCharacterIndex: dog, speedOptions: MODES,
        dogSprites: api.CHARACTER_ASSETS, character: new api.Character(api.CHARACTER_ASSETS[dog], 260), background: new api.Background({ width: 1600, height: 800 }),
        audio: { unlock() {}, play() {}, stop() {}, pause() {}, update() {} }, uiTime: 0, reducedMotion: true, lowQuality: false });
    game.character.follow = () => {}; game.background.update = () => {};
    game.startGame(options); game.state = 'PLAYING'; game.character.setState('run'); return game;
}
const everywhere = visit => { for (const track of TRACKS) for (const [mode, name] of MODES.entries()) for (const dog of DOGS) visit(track, mode, dog, `${api.TRACKS[track].id}/${name}/${api.CHARACTER_ASSETS[dog].assetId}`); };
// Everything on a trail that says when to press for it, in order.
const pressed = course => [...course.obstacles, ...course.surfaces, ...course.platforms].filter(item => item.press).sort((a, b) => a.press[0] - b.press[0]);
// A player who presses once for each, this far through its stretch.
function play(game, share = .5, skip = () => false) {
    const at = pressed(game.course).filter(item => !skip(item)).map(({ press: [from, to] }) => from + (to - from) * share); let next = 0;
    for (let i = 0; i < 120 * 130 && game.state === 'PLAYING'; i++) { while (next < at.length && game.distance >= at[next]) { game.jump(); next++; } game.updatePlaying(STEP); }
    return game;
}

test('every trail is whole in every mode for both dogs', () => {
    everywhere((track, mode, dog, name) => {
        const course = gameFor(track, mode, dog).course, prizes = course.pickups.filter(p => p.type === 'souvenir');
        assert.equal(course.layoutId, `${api.TRACKS[track].id}-v3-recovery-5`);
        assert.equal(prizes.map(p => p.slot).sort().join(), '0,1,2', name); assert.equal(course.bowls.length, 1, name);
        assert.equal(course.obstacles.filter(o => o.giant).length, 1, `${name}: one giant`);
        assert.ok(course.obstacles.filter(o => o.smash).length >= 7, `${name}: something to run through`);
        for (const item of [...course.obstacles, ...course.pickups]) assert.ok(Number.isFinite(item.worldX + (item.y ?? 0) + (item.width ?? 0) + (item.height ?? 0)), name);
        const [from, to] = course.mode.speed, seconds = course.length * Math.log(to / from) / (60 * (to - from));
        assert.ok(seconds > 52 && seconds < 85, `${name} lasts ${seconds.toFixed(1)} s`);
    });
});

test('tall things take up most of a leap, and each dog gets its own size', () => {
    everywhere((track, mode, dog, name) => {
        const course = gameFor(track, mode, dog).course, rise = api.LeapRoom.of(bodyOf(dog)).rise;
        const tall = course.obstacles.filter(o => !o.smash && !o.gap && !o.over && !o.giant && !o.dome && !o.move && !api.TRAIL_KINDS[o.type].broad);
        for (const o of tall) assert.ok(o.height > rise * .5, `${name}: ${o.type} is ${o.height} under a leap of ${rise.toFixed(0)}`);
        if (tall.length) assert.ok(Math.max(...tall.map(o => o.height)) > rise * .64, `${name}: the tallest is ${Math.max(...tall.map(o => o.height))} of ${rise.toFixed(0)}`);
    });
    const fences = dog => gameFor(0, 0, dog).course.obstacles.filter(o => o.type === 'fence' && !o.smash).map(o => o.height);
    const buddy = fences(0), neet = fences(1); assert.equal(buddy.length, neet.length);
    assert.ok(neet.every((height, i) => height >= buddy[i]) && neet[0] > buddy[0], `Neet leaps higher: ${neet} against ${buddy}`);
});

test('pressing where the trail says to gets home clean: early, in the middle and late', () => {
    for (const share of [.12, .5, .88]) everywhere((track, mode, dog, name) => {
        const game = play(gameFor(track, mode, dog), share);
        assert.equal(game.state, 'COMPLETE', `${name} at ${share}`); assert.equal(game.damage, 0, `${name} at ${share}: ${game.lastFailure?.obstacleId} in ${game.lastFailure?.beatId}`);
    });
});

test('the time to press is generous in Explorer and never less than a sixth of a second', () => {
    const least = [.28, .22, .15];
    everywhere((track, mode, dog, name) => {
        const course = gameFor(track, mode, dog).course;
        for (const item of pressed(course)) { const [from, to] = item.press, seconds = (to - from) / (60 * course.paceAt(from)); assert.ok(seconds >= least[mode], `${name}: ${item.type || item.kind} leaves ${seconds.toFixed(3)} s`); }
    });
});

test('a trail gets faster and tighter along the way, and from mode to mode', () => {
    const { EASY, MEDIUM, HARD } = api.TRAIL_MODES;
    for (const mode of [EASY, MEDIUM, HARD]) { assert.ok(mode.speed[1] > mode.speed[0]); assert.ok(mode.room[1] < mode.room[0]); assert.ok(mode.slot[1] < mode.slot[0]); }
    for (const [easier, harder] of [[EASY, MEDIUM], [MEDIUM, HARD]]) for (const end of [0, 1]) { assert.ok(harder.speed[end] > easier.speed[end]); assert.ok(harder.room[end] < easier.room[end]); assert.ok(harder.slot[end] < easier.slot[end]); }
    for (const track of TRACKS) { const leaps = [0, 1, 2].map(mode => pressed(gameFor(track, mode, 0).course).length); assert.ok(leaps[0] < leaps[1] && leaps[1] < leaps[2], `${api.TRACKS[track].id}: ${leaps}`); }
});

test('a dog left to itself gets home in Explorer with nothing to show for it, and not in the other modes', () => {
    everywhere((track, mode, dog, name) => {
        const game = play(gameFor(track, mode, dog), 0, () => true);
        if (mode === 0) { assert.equal(game.state, 'COMPLETE', name); assert.equal(game.result.stars, 1, name); assert.equal(game.souvenirs, 0, name); }
        else { assert.equal(game.state, 'GAME_OVER', name); assert.ok(game.distance < game.course.bowls[0].worldX, name); }
    });
});

test('a kick is worth it, and Trailblazer cannot be finished clean without one', () => {
    everywhere((track, mode, dog, name) => {
        const with_ = play(gameFor(track, mode, dog)), without = play(gameFor(track, mode, dog), .5, item => item.kick);
        assert.ok(with_.treats > without.treats && with_.souvenirs > without.souvenirs, `${name}: ${with_.treats}/${with_.souvenirs} with, ${without.treats}/${without.souvenirs} without`);
        const flights = without.course.surfaces.filter(s => s.needsKick); assert.equal(flights.length > 0, mode === 2, `${name}: only Trailblazer asks for a kick`);
        assert.equal(without.damage, flights.length, `${name}: flying at a giant or a lake without a kick`);
        if (mode === 2) assert.match(without.lastFailure.message, /needs a kick/);
    });
});

test('one late press costs one bump, and the next leap can still be made', () => {
    for (const track of TRACKS) for (const dog of DOGS) {
        const plan = pressed(gameFor(track, 2, dog).course), pairs = plan.slice(0, -1).map((item, i) => [item, plan[i + 1]]).filter(([a, b]) => [a, b].every(o => o.height && !o.gap && !o.move && !o.dome) && b.meetX - a.meetX < 1000);
        for (const [first, second] of pairs) {
            let saved_ = 0;
            for (let wait = .3; wait < 1.7; wait += .1) {
                const game = gameFor(track, 2, dog), { course } = game, speed = 60 * course.paceAt(first.meetX);
                game.distance = first.press[1] - speed * .1; game.gameSpeed = game.baseSpeed = speed / 60; game.hearts = 9; game.character.y = game.character.previousY = game.character.groundY = course.groundAt(game.distance);
                for (const o of course.obstacles) if (o.worldX < game.distance) o.passed = true; for (const s of course.surfaces) if (s.worldX < game.distance) s.used = true;
                let since = null, again = false;
                for (let i = 0; i < 700 && game.distance < second.meetX + 200; i++) {
                    if (since === null && game.distance >= first.press[1] + speed * .16) { game.jump(); since = game.playTime; }
                    if (since !== null && !again && game.playTime - since >= wait) { game.jump(); again = true; }
                    game.updatePlaying(STEP);
                }
                assert.ok(game.damage >= 1 && game.damage <= 2); if (game.damage === 1) saved_++;
            }
            assert.ok(saved_ >= 2, `${api.TRACKS[track].id}: after a late ${first.type} the ${second.type} can be saved ${saved_} ways`);
        }
    }
});

test('a dog that leaps too early for a step climbs it with a bump, and never runs through it', () => {
    for (const track of [0, 2, 4]) for (const dog of DOGS) for (let early = .02; early < .5; early += .04) {
        const game = gameFor(track, 1, dog), step = game.course.platforms.find(p => p.front), speed = 60 * game.course.paceAt(step.worldStart); let inside = 0, leapt = false;
        for (const o of game.course.obstacles) if (o.worldX < step.worldStart - speed && !o.crossing) o.passed = true;
        game.distance = step.press[0] - speed * (early + .05); game.gameSpeed = game.baseSpeed = speed / 60;
        while (game.distance < step.worldEnd - 20 && game.state === 'PLAYING') {
            if (!leapt && game.distance >= step.press[0] - speed * early) { game.jump(); leapt = true; }
            game.updatePlaying(STEP); if (game.distance > step.worldStart + 16 && !game.character.isJumping && game.character.y > step.y + 16) inside++;
        }
        assert.equal(inside, 0, `${api.TRACKS[track].id}: ${early.toFixed(2)} s early`);
    }
});

test('the same presses make the same run on a slow screen, a fast one and an uneven one', () => {
    const runWith = frames => {
        const game = gameFor(2, 1, 1), at = pressed(game.course).map(({ press: [from, to] }) => (from + to) / 2); let next = 0, n = 0; const step = game.updatePlaying.bind(game);
        game.updatePlaying = dt => { while (next < at.length && game.distance >= at[next]) { game.jump(); next++; } step(dt); };
        while (game.state === 'PLAYING' && n < 20000) game.update(frames[n++ % frames.length]);
        return [game.state, game.treats, game.souvenirs, game.damage, Math.round(game.score), game.playTime.toFixed(3)];
    };
    const steady = runWith([1000 / 60]); assert.equal(steady[0], 'COMPLETE');
    for (const frames of [[1000 / 30], [1000 / 120], [7, 31, 12, 24, 16]]) assert.deepEqual(runWith(frames), steady);
});

test('carrying on from the bowl keeps the bumps that led there', () => {
    const game = gameFor(0, 1, 0), bowl = game.course.bowls[0];
    for (const o of game.course.obstacles) if (o.worldX < bowl.worldX) o.passed = true; for (const s of game.course.surfaces) s.used = true;
    game.distance = bowl.worldX - 20; while (!bowl.reached) game.updatePlaying(STEP);
    while (game.state === 'PLAYING') game.updatePlaying(STEP);
    assert.equal(game.state, 'GAME_OVER'); const { damage } = game; assert.ok(damage >= 3);
    game.carryOn(); assert.equal(game.damage, damage); assert.equal(game.carried, 1); assert.equal(game.distance, bowl.worldX); assert.equal(game.hearts, game.maxHearts);
});
