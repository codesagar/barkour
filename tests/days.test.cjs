// The four days of every trail: how they open and come round, what is kept for each, the wishes,
// the flag of the best run, and the light. Whether each day can be run is in day-runs.cjs.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { runtime, gameFor, pressed, play, idle, STEP } = require('./day-runs.cjs');

const ids = ['texas', 'alpine', 'coast', 'forest', 'ember'];
const toTheLine = game => { for (const o of game.course.obstacles) o.passed = true; for (const s of game.course.surfaces) s.used = true; for (const p of game.course.pickups) p.missed = !p.collected; game.distance = game.course.length - 200; for (let i = 0; i < 400 && game.state === 'PLAYING'; i++) game.updatePlaying(STEP); return game; };
const plain = value => JSON.parse(JSON.stringify(value));

test('coming home opens the next day in every mode, the four come round in turn, and each trail and mode keeps its own place', () => {
    const api = runtime(), seen = [];
    for (let run = 0; run < 9; run++) { const game = toTheLine(gameFor(api, 0, 1, run % 2)); assert.equal(game.state, 'COMPLETE'); seen.push(game.course.day); assert.equal(game.daysNow.opened, run < 3 ? run + 2 : 0); }
    assert.deepEqual(seen, [1, 2, 3, 4, 1, 2, 3, 4, 1]);
    assert.deepEqual(plain(api.Storage.getDays('texas', 'MEDIUM').home), [3, 2, 2, 2]); assert.equal(api.Storage.getDays('texas', 'MEDIUM').up, 2);
    for (const [track, mode, open] of [['texas', 'HARD', 4], ['coast', 'MEDIUM', 1]]) assert.deepEqual(plain(api.Storage.getDays(track, mode)), { home: [0, 0, 0, 0], open, up: 1, wishes: [0, 0, 0, 0], best: [0, 0, 0, 0] });
});

test('a run that stops early changes nothing about which day is up, and the same day lays out the same trail every time', () => {
    const api = runtime(); toTheLine(gameFor(api, 2, 2, 0)); const things = game => JSON.stringify(game.course.obstacles.map(o => [o.type, o.worldX, o.height]));
    const first = things(gameFor(api, 2, 2, 0)); for (let i = 0; i < 3; i++) { const game = gameFor(api, 2, 2, 0); assert.equal(game.course.day, 2); assert.equal(things(game), first); assert.equal(idle(game).state, 'GAME_OVER'); }
    assert.equal(api.Storage.getDays('coast', 'HARD').up, 2); assert.equal(api.Storage.getDays('coast', 'HARD').home[1], 0);
    // Asked for by name, an earlier day comes back, and afterwards the turn goes on from there.
    const again = toTheLine(gameFor(api, 2, 2, 0, { day: 1 })); assert.equal(again.course.day, 1); assert.equal(api.Storage.getDays('coast', 'HARD').up, 2);
});

test('where nothing can be saved, the days still come round until the game is closed', () => {
    const api = runtime(); api.Storage.write = () => false; const seen = []; for (let run = 0; run < 5; run++) seen.push(toTheLine(gameFor(api, 0, 1, 0)).course.day); assert.deepEqual(seen, [1, 2, 3, 4, 1]); assert.equal(api.saved.size, 0);
});

test('carrying on from the bowl stays on the same day', () => {
    const api = runtime(); toTheLine(gameFor(api, 1, 1, 0)); const game = gameFor(api, 1, 1, 0), bowl = game.course.bowls[0];
    game.distance = bowl.worldX - 40; for (const o of game.course.obstacles) if (o.worldX < bowl.worldX + 400) o.passed = true; for (let i = 0; i < 60; i++) game.updatePlaying(STEP);
    game.hearts = 1; idle(game); assert.equal(game.state, 'GAME_OVER'); game.carryOn(); assert.equal(game.course.day, 2);
});

test('each day keeps its own records and rosettes, and the first day keeps the ones it always had', () => {
    const api = runtime(), first = play(gameFor(api, 0, 0, 0)), second = toTheLine(gameFor(api, 0, 0, 0)), records = api.Storage.getTodaysRecords();
    assert.deepEqual(Object.keys(records).sort(), ['texas:EASY:fixed', 'texas:EASY:fixed:day-2']); assert.ok(records['texas:EASY:fixed'].score > records['texas:EASY:fixed:day-2'].score);
    assert.equal(first.souvenirs > 0, true); assert.deepEqual(plain(api.Storage.getRosettes('texas', 'EASY', second.course.layoutId)), [false, false, false]);
    assert.ok(api.Storage.getRosettes('texas', 'EASY', first.course.layoutId).some(Boolean)); assert.equal(api.Storage.getEarlierRecords().length, 0);
    const photos = api.Storage.getFittedFinishPhotos(); assert.deepEqual(plain(photos.map(p => p.courseLayoutId)).sort(), ['texas-v3-recovery-5', 'texas-v3-recovery-5-day-2']);
});

test('someone who came home before there were days starts on the second one', () => {
    const api = runtime(); toTheLine(gameFor(api, 4, 1, 1)); api.saved.delete('barkour_trail_days_v1');
    const days = api.Storage.getDays('ember', 'MEDIUM'); assert.deepEqual([days.open, days.up, days.home[0]], [2, 2, 1]); assert.equal(gameFor(api, 4, 1, 1).course.day, 2);
    for (const junk of ['null', '[]', '{"ember:MEDIUM":7}', '{"ember:MEDIUM":{"home":"x","up":99,"wishes":[9,-1],"best":[null]}}', 'not json']) { api.saved.set('barkour_trail_days_v1', junk); const d = api.Storage.getDays('ember', 'MEDIUM'); assert.ok(d.up >= 1 && d.up <= d.open && d.open <= 4 && d.wishes.every(n => n >= 0 && n <= 2), junk); }
});

test('every day has a name, a light, words for its wishes and rosettes of its own', () => {
    const api = runtime(), names = new Set();
    for (const id of ids) { assert.equal(api.TRAIL_DAYS[id].length, 4); assert.equal(api.TRAIL_LIGHT.poster[id].length, 4);
        for (let day = 1; day <= 4; day++) { const score = api.TrailDays.of(id, day); names.add(score.name); assert.equal(score.wishes.length, 2); assert.equal(new Set(score.rosettes).size, 3); assert.ok(score.name.length <= 17, score.name); } }
    assert.equal(names.size, 20); assert.throws(() => api.TrailDays.of('texas', 5));
});

test('the first run on a trail asks for nothing; after that each day has two wishes, one at a time, and then always a better run', () => {
    const api = runtime(); assert.equal(gameFor(api, 3, 0, 0).wish, null);
    const days = wishes => ({ home: [1, 1, 1, 1], open: 4, up: 1, wishes: [wishes, 0, 0, 0], best: [0, 0, 0, 0] });
    for (const [wishes, kind] of [[0, 'kicks'], [1, 'streak'], [2, undefined]]) { api.Storage.saveDays('forest', 'EASY', days(wishes)); assert.equal(gameFor(api, 3, 0, 0).wish?.kind, kind); }
    const first = idle(gameFor(api, 3, 0, 0, { day: 1 })), beat = () => { api.Storage.saveDays('forest', 'EASY', days(2)); return gameFor(api, 3, 0, 0); }, next = beat();
    assert.equal(next.wish.kind, 'best'); assert.equal(next.wish.text('ask', next), `beat your best, ${Math.floor(first.score).toLocaleString('en-US')}`);
    play(next); assert.equal(next.wish.true, true); assert.equal(api.Storage.getDays('forest', 'EASY').wishes[0], 2, 'it can be wished for again and again'); assert.ok(beat().wish.about.n > first.score);
    assert.equal(idle(beat()).wish.true, false); const same = beat(); same.score = same.wish.about.n + .5; assert.equal(same.wish.look(same, true), false, 'as good as the best is not better');
});

test('every wish can come true in a good run, and none does for a dog left to itself', () => {
    const api = runtime(), kinds = new Set();
    for (let track = 0; track < 5; track++) for (let day = 1; day <= 4; day++) for (const slot of [0, 1]) for (const mode of day % 2 ? [0, 1] : [1, 2]) {
        const key = ['EASY', 'MEDIUM', 'HARD'][mode], mine = () => { api.Storage.saveDays(ids[track], key, { home: [1, 1, 1, 1], up: day, wishes: [0, 1, 2, 3].map(() => slot), best: [0, 0, 0, 0] }); return gameFor(api, track, mode, (track + day) % 2); };
        const game = mine(), { wish, course } = game, name = `${ids[track]} day ${day}, ${wish.kind}, mode ${mode}`; kinds.add(wish.kind);
        const line = `Neet’s wish: ${wish.text('ask', game)}.`, done = wish.text('done', game); assert.ok(line.length < 66, line); assert.ok(done.length < 46, done); assert.doesNotMatch(line + done, /undefined|NaN|\b(he|she|his|her|him)\b/i, name);
        // The ledges in Explorer are leapt by choice, and a close call takes a press at the very edge.
        play(game, wish.kind === 'close' ? .02 : .5, wish.kind === 'ledges' && mode === 0 ? course.platforms.filter(p => !p.front).map(p => p.worldEnd - 120) : []);
        assert.equal(game.state, 'COMPLETE', name); assert.equal(wish.true, true, `${name}: ${line}`); assert.equal(wish.lost, false, name); assert.equal(api.Storage.getDays(ids[track], key).wishes[day - 1], slot + 1, name);
        const lazy = idle(mine()); assert.equal(lazy.wish.true, false, `${name}: true without a single press`); assert.equal(api.Storage.getDays(ids[track], key).wishes[day - 1], slot, name);
        if (lazy.state === 'COMPLETE' && !['streak', 'close'].includes(wish.kind)) assert.equal(lazy.wish.lost, true, `${name}: nobody says that it is lost`);
    }
    assert.deepEqual([...kinds].sort(), ['close', 'dry', 'half', 'kicks', 'ledges', 'spare', 'stones', 'streak']);
});

test('a wish that came true or was lost stays so when the run carries on from the bowl', () => {
    const api = runtime(), start = (track, day, slot) => { api.Storage.saveDays(ids[track], 'MEDIUM', { home: [1, 1, 1, 1], up: day, wishes: [slot, slot, slot, slot], best: [0, 0, 0, 0] }); return gameFor(api, track, 1, 0); };
    // Runs with good presses to a little past the bowl, then stops pressing until the hearts are gone, and carries on well.
    const relay = (game, before = .5) => {
        const plan = pressed(game.course), bowl = game.course.bowls[0].worldX, at = plan.map(({ press: [a, b] }) => a + (b - a) * before); let next = 0;
        while (game.distance < bowl + 60 && game.state === 'PLAYING') { while (next < at.length && game.distance >= at[next]) { game.jump(); next++; } game.updatePlaying(STEP); }
        game.hearts = 1; idle(game); assert.equal(game.state, 'GAME_OVER'); game.carryOn(); game.state = 'PLAYING'; game.character.setState('run');
        const rest = pressed(game.course).filter(item => item.press[0] > game.distance).map(({ press: [a, b] }) => (a + b) / 2); next = 0;
        while (game.state === 'PLAYING') { while (next < rest.length && game.distance >= rest[next]) { game.jump(); next++; } game.updatePlaying(STEP); } assert.equal(game.state, 'COMPLETE'); return game;
    };
    const first = relay(start(3, 3, 0)); assert.deepEqual([first.wish.kind, first.wish.true], ['half', true], 'no bumps before the bowl, and none counted against it later');
    const second = relay(start(1, 2, 1)); assert.deepEqual([second.wish.kind, second.wish.true, second.wish.lost], ['half', false, true], 'a second try after the bowl does not undo the bump');
    const kicks = start(0, 4, 0); assert.equal(kicks.wish.kind, 'kicks'); for (const s of relay(kicks).course.surfaces) if (s.worldX < kicks.course.bowls[0].worldX) assert.equal(s.kicked, true);
});

test('a new wish is given time to be read, the same one is not said again', () => {
    const api = runtime(), game = Object.assign(gameFor(api, 0, 1, 0, { day: 1 })); api.Storage.saveDays('texas', 'MEDIUM', { home: [1, 0, 0, 0], up: 1, wishes: [0, 0, 0, 0], best: [0, 0, 0, 0] });
    game.startGame({ retry: true, day: 1 }); assert.equal(game.countdown, 2.4); game.startGame({ retry: true, day: 1 }); assert.equal(game.countdown, .6);
    api.Storage.saveDays('texas', 'MEDIUM', { home: [2, 0, 0, 0], up: 1, wishes: [1, 0, 0, 0], best: [0, 0, 0, 0] }); game.startGame({ retry: true, day: 1 }); assert.equal(game.countdown, 2.4); assert.equal(game.wish.kind, 'ledges');
});

test('playing an earlier day again does not lose the place: the next day up is one that has not come home yet', () => {
    const api = runtime(); for (let run = 0; run < 3; run++) toTheLine(gameFor(api, 0, 1, 0)); assert.equal(api.Storage.getDays('texas', 'MEDIUM').up, 4);
    toTheLine(gameFor(api, 0, 1, 0, { day: 1 })); assert.equal(api.Storage.getDays('texas', 'MEDIUM').up, 4);
    const last = toTheLine(gameFor(api, 0, 1, 0)); assert.equal(last.daysNow.all, true); assert.equal(last.daysNow.up, 1); assert.equal(toTheLine(gameFor(api, 0, 1, 0)).daysNow.all, false);
});

test('no two days of a trail run alike: the big one, the stampede and the bowl move, and so does the time between leaps', () => {
    const api = runtime(), seconds = (course, from, to) => { let s = 0; for (let i = 0; i < 40; i++) s += (to - from) / 40 / (60 * course.paceAt(from + (to - from) * (i + .5) / 40)); return s; };
    for (let track = 0; track < 5; track++) {
        const shapes = [1, 2, 3, 4].map(day => { const { course } = gameFor(api, track, 1, 0, { day }), at = pressed(course).map(({ press: [a, b] }) => (a + b) / 2), gaps = at.slice(1).map((x, i) => seconds(course, at[i], x)), part = x => x / course.length;
            return { quick: gaps.filter(g => g < 1.62).length, marks: [course.obstacles.find(o => o.giant).meetX, course.obstacles.find(o => o.smash).meetX, course.bowls[0].worldX].map(part) }; });
        assert.ok(shapes[2].quick >= shapes[0].quick + 5 && shapes[2].quick >= shapes[1].quick + 5, `${ids[track]}: the third day is the quick one: ${shapes.map(s => s.quick)}`);
        for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) { const moved = shapes[a].marks.reduce((sum, m, i) => sum + Math.abs(m - shapes[b].marks[i]), 0); assert.ok(moved > .06, `${ids[track]}: days ${a + 1} and ${b + 1} are built alike (${moved.toFixed(2)})`); }
    }
});

test('the flag stands where the best run got to, on open ground, and is passed once', () => {
    const api = runtime(); let game = gameFor(api, 0, 2, 0); assert.equal(game.flag, null, 'nothing to beat yet');
    idle(game); const reached = game.distance; game = gameFor(api, 0, 2, 0);
    if (reached > game.course.length * .08) assert.ok(game.flag.x > reached);
    for (let track = 0; track < 5; track++) for (let day = 1; day <= 4; day++) for (const part of [.15, .4, .6, .8]) {
        const length = gameFor(api, track, 1, 0, { day }).course.length; api.Storage.saveDays(ids[track], 'MEDIUM', { home: [1, 1, 1, 0], up: day, wishes: [2, 2, 2, 2], best: [0, 1, 2, 3].map(() => length * part) });
        const { flag, course } = gameFor(api, track, 1, 0); assert.ok(flag && flag.x > length * part && flag.x < length * .97, `${ids[track]} ${day} ${part}`);
        for (const o of course.obstacles) assert.ok(Math.abs(o.meetX - flag.x) > o.width / 2 + 40, `${ids[track]} day ${day}: the flag stands in ${o.type}`);
        for (const p of course.platforms) assert.ok(flag.x < p.worldStart || flag.x > p.worldEnd, `${ids[track]} day ${day}: the flag stands under a ledge`);
        assert.equal(flag.home, day < 4);
    }
    api.Storage.saveDays('texas', 'MEDIUM', { home: [1, 0, 0, 0], up: 1, wishes: [0, 0, 0, 0], best: [9000, 0, 0, 0] });
    game = play(gameFor(api, 0, 1, 0)); assert.equal(game.flag.beaten, true); assert.ok(game.flag.at > 0); assert.equal(api.Storage.getDays('texas', 'MEDIUM').best[0], Math.round(game.course.length));
});

test('the best stretch is how far the dog came until the day has been brought home, and how far without a bump after that', () => {
    const api = runtime(), best = () => api.Storage.getDays('alpine', 'MEDIUM').best[0]; const short = idle(gameFor(api, 1, 1, 0)); assert.equal(best(), Math.round(short.distance));
    const half = gameFor(api, 1, 1, 0), at = pressed(half.course)[6]; half.hearts = half.maxHearts = 99; const plan = pressed(half.course); let next = 0;
    while (half.state === 'PLAYING') { while (next < plan.length && half.distance >= (plan[next].press[0] + plan[next].press[1]) / 2) { if (plan[next] !== at) half.jump(); next++; } half.updatePlaying(STEP); }
    assert.equal(half.state, 'COMPLETE'); assert.equal(half.damage, 1); assert.equal(best(), Math.round(half.firstBumpAt)); assert.ok(best() < half.course.length * .6);
});

test('rare good words stay a little longer and are not talked over', () => {
    const api = runtime(), game = gameFor(api, 0, 1, 0); game.playTime = 10; game.wishTrue(); assert.equal(game.cheer.words, 'Wish come true!'); game.playTime = 10.6; game.say('Close one!'); assert.equal(game.cheer.words, 'Wish come true!');
    game.playTime = 11.4; game.say('Close one!'); assert.equal(game.cheer.words, 'Close one!');
});

test('the light of every day is written the same way as the first, changes smoothly, and keeps both dogs clear of the hills', () => {
    const api = runtime(), luminance = hex => { const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
    for (const id of ids) for (let day = 1; day <= 4; day++) { let last = null, changes = 0;
        for (let i = 0; i <= 1200; i++) { const light = api.Daylight.at(id, i / 1200, day), tone = luminance(id === 'coast' ? light.sea[1] : light.near); if (light !== last) changes++;
            assert.ok(tone > .035 && tone < .46, `${id} day ${day} at ${i / 1200}: ${tone.toFixed(3)}`); if (last && light !== last) assert.ok(Math.abs(luminance(light.far) - luminance(last.far)) < .02, `${id} day ${day} at ${i / 1200}`); last = light; }
        assert.ok(changes > 20, `${id} day ${day}: the light moves on`); }
});
