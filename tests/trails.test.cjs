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
for (const file of ['config','pet-manifest','storage','character-assets','dog-body','character','tracks','trails','trail-days','trail-light','art','background','collision','homecoming','finish-photo','game-ui','game'])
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
    game.startGame({ day: 1, ...options }); game.state = 'PLAYING'; // the later days are played in day-runs.cjs
    game.character.setState('run'); return game;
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
    for (const share of [.12, .3, .5, .7, .88]) everywhere((track, mode, dog, name) => {
        if (mode < 2 && [.3, .7].includes(share)) return; // the hardest mode covers the shares between
        const game = play(gameFor(track, mode, dog), share);
        assert.equal(game.state, 'COMPLETE', `${name} at ${share}`); assert.equal(game.damage, 0, `${name} at ${share}: ${game.lastFailure?.obstacleId} in ${game.lastFailure?.beatId}`);
    });
});

test('the time to press is generous in Explorer and never less than a sixth of a second', () => {
    const least = [.35, .22, .15];
    everywhere((track, mode, dog, name) => {
        const course = gameFor(track, mode, dog).course;
        for (const item of pressed(course)) { const [from, to] = item.press, seconds = (to - from) / (60 * course.paceAt(from)); assert.ok(seconds >= least[mode], `${name}: ${item.type || item.kind} leaves ${seconds.toFixed(3)} s`); }
    });
});

test('Explorer lets a dog brush past what stops one elsewhere, and what stands there is as tall as ever', () => {
    const { EASY, MEDIUM, HARD } = api.TRAIL_MODES, { LeapRoom } = api; assert.ok(EASY.soft >= 12); assert.equal(MEDIUM.soft, 0); assert.equal(HARD.soft, 0);
    assert.equal(LeapRoom.paws(160) - LeapRoom.paws(160, EASY.soft), EASY.soft); assert.ok(LeapRoom.side(58, EASY.soft) < 58 / 2, 'something thin is still there to bump');
    const course = gameFor(0, 0, 0).course, fence = course.obstacles.find(o => o.type === 'fence' && !o.smash), soft = course.bounds(fence, 0); course.mode = { ...course.mode, soft: 0 };
    const hard = course.bounds(fence, 0); assert.ok(soft.width < hard.width && soft.x > hard.x && soft.y > hard.y); assert.equal(soft.y + soft.height, hard.y + hard.height);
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

test('a missed press never costs two hearts: the next leap is still there at the usual place', () => {
    for (const track of TRACKS) for (const mode of [1, 2]) for (let first = 0; first < 4; first++) {
        const dog = first % 2, game = gameFor(track, mode, dog), plan = pressed(game.course), missed = plan.filter((_, i) => i % 4 === first).length; game.hearts = game.maxHearts = 99; let next = 0;
        for (let i = 0; i < 120 * 130 && game.state === 'PLAYING'; i++) {
            const item = plan[next];
            if (item) { // down in the water below the ledges, the leap over the next water starts from the bank
                const low = item.pressLow && game.character.y > game.course.groundAt(game.distance) - 60, [from, to] = low ? item.pressLow : item.press;
                if (game.distance >= (from + to) / 2) { if (next % 4 !== first) game.jump(); next++; }
            }
            game.updatePlaying(STEP);
        }
        assert.equal(game.state, 'COMPLETE'); assert.ok(game.damage <= missed, `${api.TRACKS[track].id}/${MODES[mode]}/${dog}: ${missed} missed, ${game.damage} bumps`);
    }
});

test('the first bump of a trail is free, and the next one costs a heart', () => {
    everywhere((track, mode, dog, name) => {
        if (mode === 0) return; // nothing costs a heart in Explorer
        const game = gameFor(track, mode, dog), hearts = game.hearts, after = [];
        for (let i = 0; i < 120 * 40 && game.state === 'PLAYING' && after.length < 2; i++) { const before = game.damage; game.updatePlaying(STEP); if (game.damage > before) after.push([game.hearts, game.lastBumpFree]); }
        assert.deepEqual(after, [[hearts, true], [hearts - 1, false]], name);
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

test('lakes: the launch carries the dog over by itself, and on Trailblazer only with a kick', () => {
    everywhere((track, mode, dog, name) => {
        const { course } = gameFor(track, mode, dog), lakes = course.obstacles.filter(o => o.lake);
        for (const lake of lakes) { assert.ok(lake.width > 260, `${name}: a lake ${lake.width} wide`); assert.equal(lake.launcher.needsKick, mode === 2); assert.equal(lake.launcher.over, lake.type); }
        // Nobody can leap off too early and come down in it: from there on the press belongs to the ramp.
        for (const lake of lakes.slice(0, 1)) for (const before of [1.25, .9, .6]) {
            const game = gameFor(track, mode, dog), from = lake.launcher, lip = from.worldX + (from.climb ? from.width / 2 : -from.triggerRadius), speed = 60 * course.paceAt(lip), ramp = game.course.surfaces[course.surfaces.indexOf(from)];
            game.distance = lip - speed * before; game.gameSpeed = game.baseSpeed = speed / 60;
            for (const o of game.course.obstacles) if (o.worldX < game.distance + 60) o.passed = true; for (const s of game.course.surfaces) if (s !== ramp && s.worldX < game.distance + 100) s.used = true;
            game.jump(); while (game.distance < lip + 20) game.updatePlaying(STEP); assert.ok(ramp.used, `${name}: pressed ${before} s before the top, the ramp still launches`);
        }
    });
});

test('a fall between two ledges: soft in Explorer, a splash and one heart after that, and a way back up', () => {
    for (const track of [0, 1, 2, 3]) for (const mode of [0, 1, 2]) for (const dog of DOGS) {
        const game = gameFor(track, mode, dog), { course } = game, [first, second] = course.platforms.filter(p => p.style !== 'step'), name = `${api.TRACKS[track].id}/${MODES[mode]}`;
        game.distance = first.worldEnd - 120; game.gameSpeed = game.baseSpeed = course.paceAt(game.distance); game.character.y = game.character.previousY = game.character.groundY = first.y;
        for (const o of course.obstacles) if (o.worldX < game.distance) o.passed = true; for (const s of course.surfaces) if (s.worldX < game.distance) s.used = true;
        while (game.distance < second.worldStart + 60) game.updatePlaying(STEP);
        assert.equal(game.damage, mode ? 1 : 0, name); if (mode) { assert.equal(game.hearts, 2); assert.equal(game.lastFailure.diagnosis, 'no-jump', `${name}: nothing was pressed`); }
        // From under the ledge a leap goes up through it and lands on top.
        const landing = course.platforms.find(p => p.style !== 'step' && p.worldStart > first.worldEnd && p.worldEnd > game.distance + 500) || null; if (!landing) continue;
        while (game.character.isJumping || game.stunned > 0) game.updatePlaying(STEP); if (landing.worldEnd - game.distance < 480) continue;
        game.jump(); let top = Infinity; for (let i = 0; i < 170; i++) { const up = game.character.velocityY; game.updatePlaying(STEP); if (!game.character.isJumping && up < -60 && top < Infinity) assert.fail(`${name}: stopped dead on the way up`); if (game.character.isJumping) top = Math.min(top, game.character.y); }
        assert.ok(top < landing.y, name);
    }
});

test('ten clean leaps in a row bring a lost heart back, in the modes that count them', () => {
    for (const mode of [0, 1]) {
        const game = gameFor(0, mode, 0); game.hearts = 2; for (let i = 0; i < 9; i++) game.cleared({ gap: true }); assert.equal(game.hearts, 2);
        game.cleared({ gap: true }); assert.equal(game.hearts, mode ? 3 : 2); assert.equal(game.cheer.words, mode ? 'A heart back!' : 'Ten in a row!'); game.cleared({ gap: true }); assert.equal(game.hearts, mode ? 3 : 2);
    }
});

test('the picture moves as evenly as the clock, at any frame rate', () => {
    const even = (times, rate) => {
        const game = gameFor(0, 1, 0), seen = []; game.audio.update = () => {}; game.course.obstacles = []; let last = 0;
        for (const at of times) { game.update(game.evenly(at - last)); last = at; seen.push(game.viewDistance - game.behind()); }
        const steps = seen.slice(61).map((x, i) => x - seen[60 + i]), mean = steps.reduce((a, b) => a + b) / steps.length;
        return Math.max(...steps.map(s => Math.abs(s - mean))) / mean;
    };
    const clock = (rate, round = x => x) => Array.from({ length: 240 }, (_, i) => round((i + 1) * 1000 / rate));
    for (const rate of [60, 90, 120, 144]) assert.ok(even(clock(rate)) < .03, `${rate} a second`);
    for (const rate of [60, 120]) assert.ok(even(clock(rate, Math.round)) < .03, `${rate} a second on a clock of whole milliseconds`);
    // What was rounded is not lost: a minute on such a clock is a minute.
    const game = gameFor(0, 1, 0); let sum = 0, last = 0; for (let i = 1; i <= 3600; i++) { const at = Math.round(i * 1000 / 59.94); sum += game.evenly(at - last); last = at; } assert.ok(Math.abs(sum - last) < 20);
});
