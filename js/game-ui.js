// Everything around the run that is not drawn on the trail itself: the title, the strip along
// the top, the one line of help at the bottom, and the cards for pausing, stopping and coming home.

// How the three modes differ, in one plain line each.
const MODE_LINES = Object.freeze({ EASY: 'You can’t lose. The ramps do the big flights.', MEDIUM: 'Three hearts. Mind the gaps between the ledges.', HARD: 'Fast. Big flights need a perfectly timed press.' });

// One short line the first few times something is met, then never again. `times` is how many
// good meetings it takes; a bump counts for less, so whoever needs the line keeps it longer.
// What has to be leapt is named first and the press waited for (`wait`); the trail says when a
// press works. Without that, `text` alone shows for the last second.
const TRAIL_LESSONS = Object.freeze({
    leap: { text: 'Press once to leap', wait: 'Wait for it…', times: 4 },
    ramp: { text: 'Press at the top to fly higher', wait: 'Wait for the top…', times: 3 },
    spring: { text: 'Press just before it to bounce higher', wait: 'Wait for it…', times: 3 },
    step: { text: 'Press to leap up', wait: 'Wait for it…', times: 3 },
    bough: { text: 'Stay low', times: 3 },
    star: { text: 'A star. Run right into it', times: 2 },
    flag: { text: 'Your flag. The best run got this far', times: 2 }
});

// Where each rosette hangs, by its letter in the trail's score (TRAIL_SCORES) and what stands there.
const ROSETTE_PLACES = Object.freeze({ '|': 'Where the trail drops', '^': 'High over the ramp', S: 'Off the top stair', P: { searock: 'Over the tide rocks', column: 'Off the last column', any: 'Over the stones' }, M: { vent: 'High over the vents', any: 'High over the mushrooms' },
    L: { wash: 'High over the lake', melt: 'High over the icy lake', tide: 'High over the lagoon', brook: 'High over the pool', fissure: 'High over the glowing lake' },
    '=': { 'snow-shelf': 'Up on the snow shelf', pier: 'Up on the pier', canopy: 'Up on the canopy', any: 'Up on the ledges' }, W: { haymound: 'High over the hay', snowdog: 'High over the snow dog', sandcastle: 'High over the sandcastle', oldoak: 'High over the old oak', geode: 'High over the geode', any: 'High over the big one' } });
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5.5 15.8 2.5 12.4 2.5 8.6 2.5 5.7 4.7 3.7 7.3 3.7c1.9 0 3.6 1 4.7 2.7 1.1-1.7 2.8-2.7 4.7-2.7 2.6 0 4.8 2 4.8 4.9 0 3.8-3 7.2-9.5 11.9z"/></svg>';
// What stands on the trails, in words.
const TRAIL_THINGS = Object.freeze({ fence: 'a fence', saguaro: 'a tall saguaro', hay: 'a stack of hay', snowwall: 'a wall of snow', sapling: 'a snowy sapling', snowbank: 'a snowdrift', groyne: 'the beach posts', driftpile: 'a pile of driftwood', crabs: 'the crabs', stump: 'a stump', rootwall: 'a wall of roots', logpile: 'a pile of logs', crystal: 'a crystal', basalt: 'a block of basalt', cinders: 'a mound of cinders', haymound: 'a mountain of hay', snowdog: 'a giant snow dog', sandcastle: 'a whole sandcastle', oldoak: 'the old oak', geode: 'a giant geode', tumbleweed: 'a tumbleweed', snowball: 'a snowball', beachball: 'a beach ball', lavarock: 'a rolling lava rock',
    wash: 'water', melt: 'icy water', tide: 'water', brook: 'a brook', fissure: 'glowing ground', ramp: 'a ramp', spring: 'a mushroom', vent: 'a warm vent', step: 'a step up', step2: 'another step', stone: 'stepping stones', stone2: 'the next stone', bank: 'the far bank',
    mesquite: 'a low mesquite branch', snowbough: 'a low snowy branch', driftarch: 'a driftwood arch', bough: 'a low branch', stonearch: 'a low stone arch' });
// Two rolling as one, and water too wide for a leap, which only a ramp or a mushroom gets a dog across.
const TWIN_THINGS = Object.freeze({ tumbleweed: 'two tumbleweeds', snowball: 'two snowballs', beachball: 'two beach balls', lavarock: 'two lava rocks' }), WIDE_THINGS = Object.freeze({ wash: 'a lake', melt: 'an icy lake', tide: 'a lagoon', brook: 'a wide pool', fissure: 'a glowing lake' });
const MANY_THINGS = new Set(['the beach posts', 'the crabs', ...Object.values(TWIN_THINGS)]);

class GameUI {
    // An obstacle in words, and the start of a sentence made from them: "Beach posts".
    static thing(o) { return o?.twin && TWIN_THINGS[o.type] || TRAIL_THINGS[o?.type]; }
    static label(words) { const bare = words.replace(/^the /, ''); return bare[0].toUpperCase() + bare.slice(1); }
    constructor(game) {
        this.game = game;
        this.elements = {};
        for (const id of ['stage','adventureMenu','loadingScreen','gameHUD','powerHUD','courseToast','countdown','runHint',
            'runHintText','runHintRing','hazardCue','resultPanel','resultCard','pausePanel','recordsPanel','optionsPanel','playButton','pauseButton','soundButton','hudHearts','hudAct','hudRosettes','hudTreats','hudTreatCount',
            'hudPower','hudPowerFill','progressFill','progressBar','progressPaw','progressBowl','destinationRegion','destinationName','destinationTag','trailTally','dayTitle','dayName','dayWish','pauseMessage'])
            this.elements[id] = document.getElementById(id);
        this.buildChoices();
        const on = (id, callback) => document.getElementById(id).addEventListener('click', () => callback());
        on('playButton', () => { if (Sideways.on) Storage.write('barkour_turned', (Storage.read('barkour_turned', 0) || 0) + 1); game.startGame(); });
        on('pauseButton', () => game.pause());
        on('resumeButton', () => game.resume());
        on('pauseRestartButton', () => game.startGame(game.runContext?.kind === 'practice' ? {practiceId:game.runContext.practiceId} : {day:game.course.day}));
        on('soundButton', () => { game.audio.toggle(); this.updateSound(); });
        on('carryOnButton', () => game.carryOn());
        on('easeButton', () => { game.selectedSpeedIndex = 0; Storage.write('barkour_difficulty', 'EASY'); this.updateSelection(); game.startGame({day:game.course?.day}); });
        // Home, the next day is up; out of hearts, the same one is tried again.
        on('retryButton', () => game.startGame(game.runContext?.kind === 'practice' ? {retry:true,practiceId:game.runContext.practiceId} : game.state === 'COMPLETE' ? {} : {retry:true,day:game.course.day}));
        on('sameDayButton', () => game.startGame({retry:true,day:game.course.day}));
        document.querySelectorAll('.day-button').forEach(button => button.addEventListener('click', () => this.nextDay()));
        on('practiceButton', () => { if (game.lastFailure?.practiceId) game.startGame({practiceId:game.lastFailure.practiceId}); });
        on('fullTrailButton', () => game.startGame());
        on('menuButton', () => game.returnToMenu());
        on('pauseMenuButton', () => game.returnToMenu());
        on('nextButton', () => { game.selectTrack((game.selectedTrackIndex + 1) % TRACKS.length); game.startGame(); });
        on('optionsButton', () => this.showOptions());
        on('pauseOptionsButton', () => this.showOptions());
        on('closeOptionsButton', () => this.closeOptions());
        on('recordsButton', () => this.showRecords());
        on('closeRecordsButton', () => this.closeRecords());
        on('downloadFinishPhoto', () => { if(game.finishPhoto) this.downloadHomecomingPhoto(game.finishPhoto); });
        document.getElementById('finishAlbum').addEventListener('toggle', () => { if(document.getElementById('finishAlbum').open) this.drawFinishAlbum(); });
        const savedDifficulty = Storage.read('barkour_difficulty', null);
        const savedIndex = game.speedOptions.indexOf(savedDifficulty);
        if (savedIndex >= 0) game.selectedSpeedIndex = savedIndex;
        const quality = document.getElementById('qualityToggle'); quality.checked = game.lowQuality;
        quality.addEventListener('change', () => { game.lowQuality = quality.checked; Storage.write('barkour_low_quality',game.lowQuality); });
        document.getElementById('fullscreenButton').classList.toggle('hidden', !document.fullscreenEnabled); // an iPhone has none to offer
        on('fullscreenButton', async () => {
            try { await Sideways.fill(); }
            catch (_) { document.querySelector('#fullscreenButton small').textContent = 'Not possible in this browser'; }
        });
        // Words follow the hand: "Tap" on glass, "Press" at a keyboard or mouse, whichever was used last.
        this.touch = window.matchMedia('(pointer: coarse)').matches;
        const hand = touch => { if (this.touch !== touch) { this.touch = touch; this.sayControls(); } };
        document.addEventListener('pointerdown', event => hand(event.pointerType === 'touch'), true);
        document.addEventListener('keydown', () => hand(false), true);
        document.addEventListener('keydown', event => {
            const modal = document.querySelector('.panel-overlay:not(.hidden)');
            if (!modal || event.key !== 'Tab') return;
            const buttons = [...modal.querySelectorAll('button, summary, a[href], input, select, [tabindex="0"]')].filter(b => b.getClientRects().length && !b.disabled);
            if (!buttons.length) return;
            const first = buttons[0], last = buttons.at(-1), at = document.activeElement;
            if (event.shiftKey && (at === first || !modal.contains(at) || at === this.elements.resultCard)) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && (at === last || !modal.contains(at))) { event.preventDefault(); first.focus(); }
        });
        this.hushPresses();
        this.updateSound();
        // An upright phone has the game lying on its side: the first few times a sign says to turn it.
        document.addEventListener('pointerdown', () => { if (Sideways.on) Sideways.sign(false); }, true);
        Sideways.turned = on => { this.titleLine = 0; if (on && game.state === 'PLAYING') game.pause(); }; // put upright in the middle of a run, it is being put down
        if (Sideways.on && (Storage.read('barkour_turned', 0) || 0) < 2) Sideways.sign(true);
        // "Now!" has to come on the frame it is true, so the line has its own clock while running.
        const frame = () => { if (this.running(game) && game.course?.fitted && this.run?.course === game.course) this.coach(game, this.run); requestAnimationFrame(frame); };
        requestAnimationFrame(frame);
    }
    // Presses that belong to the run. While the dog trots home they can only call the card up,
    // and a card that has just appeared under a busy thumb takes no answer for a moment.
    hushPresses() {
        const game = this.game, panel = this.elements.resultPanel, presses = ['Space', 'Enter', 'NumpadEnter', 'ArrowUp'];
        document.addEventListener('keydown', event => {
            if (!presses.includes(event.code) && event.code !== 'Escape') return;
            if (!this.comingHome()) return;
            event.preventDefault(); event.stopPropagation(); if (!event.repeat) game.homecoming.press();
        }, true);
        this.elements.stage.addEventListener('pointerdown', event => { if (this.comingHome()) game.homecoming.press(); });
        this.cardOpensAt = 0; this.strayKeys = new Set(); this.strayPointer = false;
        const stop = event => { event.preventDefault(); event.stopPropagation(); }, locked = () => performance.now() < this.cardOpensAt;
        // Someone still drumming keeps the card shut a little longer, though never for long.
        const drum = () => { if (locked()) this.cardOpensAt = Math.max(this.cardOpensAt, Math.min(performance.now() + 350, this.cardOpensLast)); };
        panel.addEventListener('keydown', event => {
            if (!presses.includes(event.code)) return;
            // A key still held down from the run repeats; that is not a press either.
            if (locked() || event.repeat) { if (!event.repeat) drum(); this.strayKeys.add(event.code); stop(event); }
        }, true);
        panel.addEventListener('keyup', event => { if (this.strayKeys.delete(event.code)) stop(event); }, true);
        panel.addEventListener('pointerdown', event => { this.strayPointer = locked(); if (this.strayPointer) { drum(); event.stopPropagation(); } }, true);
        panel.addEventListener('mousedown', event => { if (this.strayPointer) event.preventDefault(); }, true); // nor does it move the focus
        panel.addEventListener('click', event => { if (locked() || this.strayPointer) stop(event); this.strayPointer = false; }, true);
    }
    ended(state = this.game.state) { return ['COMPLETE','GAME_OVER','PRACTICE_COMPLETE','PRACTICE_GAME_OVER'].includes(state); }
    // The run is over and the picture is still playing out; the card waits for it.
    comingHome() { return this.ended() && Boolean(this.game.homecoming) && !this.game.homecoming.shown; }
    lockCard(seconds, focus) {
        this.cardOpensAt = performance.now() + seconds * 1000; this.cardOpensLast = this.cardOpensAt + 1100;
        this.elements.resultCard.focus({ preventScroll: true });
        const ready = () => {
            const wait = this.cardOpensAt - performance.now(); if (wait > 0) { this.cardTimer = setTimeout(ready, wait + 5); return; }
            const at = document.activeElement; // a tap may have dropped the focus on the page itself
            if (this.ended() && !this.comingHome() && (at === this.elements.resultCard || !this.elements.resultPanel.contains(at))) this.focus(focus);
        };
        clearTimeout(this.cardTimer); ready();
    }
    show(id, visible) { this.elements[id].classList.toggle('hidden', !visible); }
    focus(id) { document.getElementById(id)?.focus({preventScroll:true}); }
    closeRecords() {
        this.show('recordsPanel', false); this.elements.adventureMenu.inert = false; this.syncState();
        if (this.game.state === 'START') this.focus('recordsButton');
    }
    showOptions() {
        const pausing = this.game.state !== 'START'; this.game.pause(); this.show('pausePanel', false); this.show('optionsPanel', true); this.optionsFrom = pausing ? 'pauseOptionsButton' : 'optionsButton';
        this.elements.adventureMenu.inert = true; document.querySelector('.header-actions').inert = true;
        this.updateSelection(); this.focus('closeOptionsButton');
    }
    closeOptions() {
        this.show('optionsPanel', false); this.elements.adventureMenu.inert = false;
        this.syncState(); this.focus(this.optionsFrom || 'optionsButton');
    }
    text(id, value) { if (this.elements[id].textContent !== String(value)) this.elements[id].textContent = value; }

    // ---- The title -------------------------------------------------------------------
    buildChoices() {
        const game = this.game;
        game.dogSprites.forEach((pack, index) => {
            const button = document.createElement('button'); button.className = 'dog-choice';
            const label = pack.displayName || pack.assetId;
            button.innerHTML = `<canvas width="128" height="112" aria-hidden="true"></canvas><span>${label}</span>`;
            button.setAttribute('aria-label', `Run with ${label}`);
            button.addEventListener('click', () => game.selectCharacter(index));
            document.getElementById('dogChoices').appendChild(button);
        });
        game.speedOptions.forEach((key, index) => {
            const button = document.createElement('button'); button.className = 'difficulty-choice';
            button.innerHTML = `<b>${CONFIG.DIFFICULTY[key].LABEL}</b><small></small>`;
            button.addEventListener('click', () => { game.selectedSpeedIndex = index; Storage.write('barkour_difficulty', key); this.updateSelection(); });
            document.getElementById('difficultyChoices').appendChild(button);
        });
        TRACKS.forEach((track, index) => {
            const button = document.createElement('button'); button.className = 'track-choice';
            button.innerHTML = `<canvas class="track-view" width="400" height="140" aria-hidden="true"></canvas><canvas class="track-photo hidden" width="132" height="120" aria-hidden="true"></canvas><span class="track-label">${track.name}</span><span class="track-meta"><canvas class="track-rosettes" width="150" height="48" aria-hidden="true"></canvas><span class="track-stars"></span></span>`;
            button.addEventListener('click', () => game.selectTrack(index));
            document.getElementById('trackChoices').appendChild(button);
            this.paintCard(button, track, 1);
        });
    }
    // What has been done on a trail in a mode, on the day that is up there: the best record that still counts, and rosettes ever brought home.
    trailProgress(track, difficulty, records = Storage.getTodaysRecords(), day = Storage.getDays(track.id, difficulty).up) {
        return { record: records[Storage.recordKey(track.id, difficulty, 'fixed', day)] || null, rosettes: Storage.getRosettes(track.id, difficulty, Storage.todaysLayout(track.id, day)) };
    }
    // The other dog, who waits past the gate and has a wish for the day.
    friend() { const game = this.game, asset = game.dogSprites.find((_, i) => i !== game.selectedCharacterIndex); return asset ? asset.displayName || asset.assetId : ''; }
    // The day that is up on the chosen trail, by name, with a dot for each of the four.
    updateDay() {
        const game = this.game, track = TRACKS[game.selectedTrackIndex], days = Storage.getDays(track.id, game.speedOptions[game.selectedSpeedIndex]), many = days.open > 1, name = TrailDays.name(track.id, days.up);
        const home = days.home[days.up - 1], best = Storage.getTodaysRecords()[Storage.recordKey(track.id, game.speedOptions[game.selectedSpeedIndex], 'fixed', days.up)]?.score;
        this.elements.stage.classList.toggle('has-days', many);
        document.querySelectorAll('.day-button').forEach(button => {
            button.innerHTML = `<b>${name}</b><i aria-hidden="true">${days.home.map((n, i) => `<s class="${i + 1 === days.up ? 'up' : ''} ${n ? 'home' : ''} ${i < days.open ? '' : 'shut'}"></s>`).join('')}</i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`;
            button.setAttribute('aria-label', `${name}, day ${days.up} of 4 on this trail. ${days.open > 1 ? 'Press for the next day.' : ''}`);
        });
        this.text('destinationTag', !many || days.up === 1 && !home ? track.tag : days.wishes[days.up - 1] < 2 ? `${this.friend()} has a wish today.` : best ? `Your best here: ${Math.floor(best).toLocaleString()}` : track.tag);
    }
    nextDay() {
        const game = this.game, track = TRACKS[game.selectedTrackIndex], difficulty = game.speedOptions[game.selectedSpeedIndex], days = Storage.getDays(track.id, difficulty);
        if (days.open < 2) return; Storage.saveDays(track.id, difficulty, { ...days, up: days.up % days.open + 1 }); this.updateSelection();
    }
    // The little picture on a trail's card, in the light of the day that is up there.
    paintCard(button, track, day) {
        if (button.dataset.day === String(day)) return; button.dataset.day = String(day);
        const { background } = this.game, was = background.day, ctx = button.querySelector('canvas').getContext('2d');
        ctx.setTransform(.25, 0, 0, .25, 0, -38.75); background.day = day; background.draw(ctx, track, 0, 0); background.day = was;
        // What only this trail has.
        if (track.id === 'coast') TrailArt.obstacle(ctx, 'crabs', 1240, 600, 340, 240, { time: 0, seed: 1, settled: true, quiet: true, ago: Infinity });
        else if (track.id === 'forest') { ctx.translate(1240, 600); ctx.scale(2.9, 2.9); TrailArt.mushroom(ctx, 0, 0, 110, { ready: true, time: 0, quiet: true }); }
        else Art.obstacle(ctx, track.types[0], 1240, 600, 160, 220);
    }
    updateTrails() {
        const difficulty = this.game.speedOptions[this.game.selectedSpeedIndex], mode = CONFIG.DIFFICULTY[difficulty].LABEL, records = Storage.getTodaysRecords(), photos = Storage.getFittedFinishPhotos();
        let home = 0, finished = 0;
        this.freshPhotos = [];
        document.querySelectorAll('.track-choice').forEach((button, i) => {
            const track = TRACKS[i], { up } = Storage.getDays(track.id, difficulty), { record, rosettes } = this.trailProgress(track, difficulty, records, up), count = rosettes.filter(Boolean).length, stars = record?.stars || 0;
            home += [1, 2, 3, 4].reduce((sum, day) => sum + Storage.getRosettes(track.id, difficulty, Storage.todaysLayout(track.id, day)).filter(Boolean).length, 0); finished += Number(Boolean(record) || up > 1);
            this.paintCard(button, track, up);
            const ctx = button.querySelector('.track-rosettes').getContext('2d'); ctx.clearRect(0, 0, 150, 48);
            rosettes.forEach((found, slot) => GameUI.rosette(ctx, 25 + slot * 50, 24, 21, track.id, found ? 'found' : 'missing'));
            button.querySelector('.track-stars').innerHTML = record ? this.stars(stars) : up > 1 ? 'New<span class="roomy"> day</span>' : 'New';
            button.classList.toggle('finished', Boolean(record));
            button.setAttribute('aria-label', `${track.name}${up > 1 ? `, ${TrailDays.name(track.id, up)}` : ''}: ${track.tag}. ${record ? `Finished in ${mode} with ${stars} of 3 stars` : `Not finished in ${mode} yet`}, ${count} of 3 rosettes home.`);
            const photo = photos.find(item => item.track === track.id), view = button.querySelector('.track-photo');
            const fresh = photo && view.dataset.photo !== String(photo.created); if (fresh) this.freshPhotos.push([view, photo]);
            view.classList.toggle('hidden', !photo || fresh);
        });
        this.text('trailTally', finished ? `${home} rosette${home === 1 ? '' : 's'} home in ${mode}` : 'Any order. About a minute each.');
        this.developPhotos();
        const known = Object.keys(Storage.getV4Records()).length > 0 || (Storage.getLessons().leap || 0) >= TRAIL_LESSONS.leap.times;
        const title = known ? 'Small paws. <br><em>Big adventures.</em>' : 'One press. <br><em>One big leap.</em>', h1 = document.getElementById('menuTitle');
        if (h1.dataset.known !== String(known)) { h1.dataset.known = String(known); h1.innerHTML = title; }
        this.known = known; this.sayControls();
    }
    say(line) { return this.touch ? line.replace(/\bPress\b/g, 'Tap').replace(/\bpress\b/g, 'tap') : line; }
    sayControls() {
        const first = !this.known; document.querySelector('.app-footer .keys').classList.toggle('hidden', this.touch);
        document.querySelectorAll('.difficulty-choice').forEach((button, i) => {
            const key = this.game.speedOptions[i], line = this.say(MODE_LINES[key]); button.lastElementChild.textContent = line; button.setAttribute('aria-label', `${CONFIG.DIFFICULTY[key].LABEL}. ${line}`);
        });
        document.getElementById('controlHint').textContent = this.touch ? first ? 'Tap the screen and your dog leaps.' : 'Tap the screen to leap.' : first ? 'Press Space or click, and your dog leaps.' : 'Press Space or click to leap.';
    }
    // Little prints of the latest finish on each trail, one at a time so that the title never stutters.
    developPhotos() {
        clearTimeout(this.photoTimer); const next = this.freshPhotos?.shift(); if (!next) return;
        this.photoTimer = setTimeout(() => {
            const [view, photo] = next, sheet = this.photoSheet ||= Object.assign(document.createElement('canvas'), { width: 480, height: 400 });
            try {
                FinishPhoto.draw(sheet, photo, this.game.dogSprites);
                // Close up on the dog: the postcard (1200 by 1000, see FinishPhoto.draw) scales its picture by how high the dog is.
                const { lift: high, scale: zoom } = FinishPhoto.view(photo), half = 135 * zoom, unit = sheet.width / 1200;
                const x = Math.max(32 + half, Math.min(1168 - half, 600)), y = Math.max(32 + half * .91, Math.min(752 - half * .91, 716 - (high + 74) * zoom));
                view.getContext('2d').drawImage(sheet, (x - half) * unit, (y - half * .91) * unit, 2 * half * unit, 1.82 * half * unit, 0, 0, 132, 120); view.dataset.photo = String(photo.created); view.classList.remove('hidden');
            } catch (_) { /* the trail's own picture will do */ }
            this.developPhotos();
        }, 60);
    }
    // Where the ground of the title's picture lies: just above whatever covers its foot. `titleLeft`
    // is how much of its width the choices take up beside it.
    titleGround(narrow) {
        const now = performance.now(); if (this.titleLine && now - this.titleLineAt < 400) return this.titleLine;
        const stage = Sideways.box(this.elements.stage), box = name => Sideways.box(document.querySelector(name)), below = box(narrow ? '.menu-controls' : '.trail-picker');
        this.titleLeft = narrow || !stage.width ? 0 : (box('.menu-copy').right - stage.left) / stage.width;
        this.titleLineAt = now; this.titleLine = stage.height && below.height ? Math.max(.3, Math.min(.86, (below.top - stage.top - (narrow || stage.height < 500 ? 18 : 40)) / stage.height)) : .72;
        // On a phone the sign with the trail's name hangs low: how much sky is left between it and the ground, in widths of the picture.
        this.titleSky = narrow || !stage.width || stage.height > 500 ? 1 : (this.titleLine * stage.height - (box('.destination-caption').bottom - stage.top)) / stage.width;
        return this.titleLine;
    }
    updateSelection() {
        const game = this.game, track = TRACKS[game.selectedTrackIndex];
        document.querySelectorAll('.dog-choice').forEach((button, i) => button.setAttribute('aria-pressed', i === game.selectedCharacterIndex));
        document.querySelectorAll('.difficulty-choice').forEach((button, i) => button.setAttribute('aria-pressed', i === game.selectedSpeedIndex));
        document.querySelectorAll('.track-choice').forEach((button, i) => button.setAttribute('aria-pressed', i === game.selectedTrackIndex));
        const row = document.getElementById('trackChoices'), card = row.children[game.selectedTrackIndex]; // upright on a phone the row is wider than the screen
        if (card && row.scrollWidth > row.clientWidth) row.scrollLeft = card.offsetLeft - row.offsetLeft - (row.clientWidth - card.offsetWidth) / 2;
        this.text('destinationRegion', track.region); this.text('destinationName', track.name); this.updateDay();
        if (game.state === 'START' || game.state === 'LOADING') { this.updateTrails(); game.background.day = Storage.getDays(track.id, game.speedOptions[game.selectedSpeedIndex]).up; }
        this.elements.stage.style.setProperty('--accent', track.accent);
        this.elements.stage.classList.toggle('night-theme', track.id === 'ember');
    }
    updateSound() {
        this.elements.soundButton.checked = this.game.audio.enabled;
    }
    syncState() {
        const state = this.game.state, ended = this.ended(state), waiting = this.comingHome();
        this.show('adventureMenu', state === 'START');
        this.elements.stage.classList.toggle('menu-open', state === 'START');
        this.elements.stage.classList.toggle('quiet', Boolean(this.game.lowQuality || this.game.reducedMotion));
        // Out of hearts, the strip stays: it shows the last heart going and how far the dog came.
        const spent = state === 'GAME_OVER' && Boolean(this.game.course?.fitted);
        this.show('gameHUD', spent || ['PLAYING','COUNTDOWN','PAUSED'].includes(state));
        this.show('powerHUD', state === 'PLAYING' && !this.game.course?.fitted);
        this.show('pauseButton', ['PLAYING','COUNTDOWN'].includes(state));
        document.getElementById('optionsButton').classList.toggle('hidden', state !== 'START');
        this.show('pausePanel', state === 'PAUSED');
        if (state === 'START') this.show('optionsPanel', false);
        this.show('resultPanel', ended && !waiting);
        this.show('countdown', state === 'COUNTDOWN'); this.showDay(state === 'COUNTDOWN');
        if (state === 'PAUSED') this.text('pauseMessage', this.wishLine() || 'The trail will be right here.');
        this.show('courseToast', false); this.hint(''); this.show('hazardCue',false);
        if (state === 'START') { this.show('recordsPanel', false); this.titleLine = 0; this.updateSelection(); }
        if (ended && !waiting) this.showResult();
        this.updateHUD();
        document.querySelector('.header-actions').inert = state === 'PAUSED' || ended;
        if (state === 'PAUSED') this.focus('resumeButton');
        else if (waiting) this.focus('gameCanvas');
        else if (ended) {
            const main = state === 'PRACTICE_COMPLETE' ? 'fullTrailButton' : state === 'COMPLETE' ? this.game.daysNow && !this.game.daysNow.home[this.game.daysNow.up - 1] ? 'retryButton' : 'nextButton' : state === 'GAME_OVER' && this.game.checkpoint ? 'carryOnButton' : 'retryButton';
            if (this.game.homecoming) this.lockCard(state === 'COMPLETE' ? .4 : .3, main); else this.focus(main);
        }
        else if (['COUNTDOWN','PLAYING'].includes(state)) this.focus('gameCanvas');
        else if (state === 'START') this.focus('playButton');
    }
    // What the dog past the gate is hoping for on this run, and whether it has come true yet.
    wishLine() {
        const { wish } = this.game; if (!wish) return ''; const line = wish.text('ask', this.game);
        return wish.true ? `${this.friend()}’s wish has come true.` : wish.lost ? `${this.friend()}’s wish has to wait for another run: ${this.say(line)}.` : `${this.friend()}’s wish: ${this.say(line)}.`;
    }
    // Under the count: which day it is, and the wish. Not on a quick second try, and not on anybody's first run.
    showDay(counting) {
        const g = this.game, days = counting && g.countdown > 1 && g.course?.fitted && g.days, on = Boolean(days && (days.open > 1 || g.wish)); this.show('dayTitle', on); if (!on) return;
        this.text('dayName', TrailDays.name(g.course.track.id, g.course.day)); this.text('dayWish', this.wishLine()); this.elements.dayWish.classList.toggle('hidden', !g.wish);
    }
    stars(count) { const n = Math.max(0, Math.min(3, Math.floor(Number(count) || 0))); return '★'.repeat(n) + '☆'.repeat(3 - n); }

    // ---- The strip along the top --------------------------------------------------------
    // A rosette as an icon: 'found' on this run, 'before' (brought home earlier), or 'missing'.
    static rosette(ctx, x, y, size, trackId, state) {
        if (state !== 'missing') {
            ctx.save(); if (state === 'before') ctx.globalAlpha = .4;
            Art.souvenir(ctx, x, y, size, trackId, 0, true); ctx.restore(); return;
        }
        ctx.save(); ctx.strokeStyle = '#A89B7E'; ctx.lineWidth = Math.max(2, size * .12); ctx.setLineDash([size * .34, size * .29]); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(x, y, size * .8, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    // A small bounce on something that has just changed.
    bounce(element, size = 1.2, beats = 1) {
        if (this.game.lowQuality || this.game.reducedMotion || !element?.animate) return;
        element.animate([{ transform: 'none' }, { transform: `scale(${size})`, offset: .35 }, { transform: 'none' }], { duration: 230, iterations: beats, easing: 'ease-out' });
    }
    startHUD(g) {
        // What this strip has already shown, and what the player has met, for one run.
        this.run = { course: g.course, treats: g.treats, hearts: -1, rosettes: '', act: -1, actUntil: 0, ledges: new Set(), lesson: null, starred: false, cue: '', cuePart: 0, toast: '', toastLeft: 0, toastAt: 0, toastOver: false, souvenirs: g.souvenirs, rosetteAt: -9 };
        this.hadRosettes = g.course.fitted && g.runContext ? Storage.getRosettes(g.course.track.id, g.runContext.difficulty, g.course.layoutId) : [false, false, false];
        this.lessons = Storage.getLessons();
        const bowl = g.course.bowls?.[0]; this.show('progressBowl', Boolean(bowl));
        if (bowl) this.elements.progressBowl.style.left = `${(bowl.worldX / g.course.length * 100).toFixed(1)}%`;
        this.elements.hudAct.classList.remove('on');
    }
    updateHUD() {
        const g = this.game, el = this.elements;
        if (!g.course) return;
        if (this.run?.course !== g.course) this.startHUD(g);
        const run = this.run, part = Math.min(1, g.distance / g.course.length), percent = Math.floor(part * 100);
        if (run.percent !== percent || run.part === undefined || Math.abs(part - run.part) > .002) {
            run.percent = percent; run.part = part;
            el.progressFill.style.transform = `scaleX(${part.toFixed(4)})`; el.progressPaw.style.transform = `translateX(${(part * 100).toFixed(2)}%)`;
            el.progressBar.setAttribute('aria-valuenow', percent);
        }
        this.updateHearts(g, run);
        if (run.treats !== g.treats || el.hudTreatCount.textContent === '') {
            if (g.treats > run.treats) this.bounce(el.hudTreats, 1.16);
            run.treats = g.treats; el.hudTreats.setAttribute('aria-label', `${g.treats} ${g.treats === 1 ? 'treat' : 'treats'}`);
        }
        this.text('hudTreatCount', g.treats);
        const found = [false, false, false]; for (const item of g.course.pickups) if (item.type === 'souvenir' && item.collected) found[item.slot] = true;
        const key = found.join(); if (key !== run.rosettes) {
            const before = run.rosettes.split(','); run.rosettes = key;
            [...el.hudRosettes.children].forEach((canvas, slot) => {
                const ctx = canvas.getContext('2d'); ctx.clearRect(0, 0, 56, 56);
                GameUI.rosette(ctx, 28, 28, 25, g.course.track.id, found[slot] ? 'found' : this.hadRosettes[slot] ? 'before' : 'missing');
                if (found[slot] && before[slot] === 'false') { this.bounce(canvas, 1.7); canvas.classList.add('lit'); setTimeout(() => canvas.classList.remove('lit'), 1900); } // for as long as the line names it
            });
            el.hudRosettes.setAttribute('aria-label', `${found.filter(Boolean).length} of 3 rosettes`);
        }
        const star = g.powers.star; this.show('hudPower', star > 0);
        if (star > 0) { el.hudPowerFill.style.transform = `scaleX(${Math.min(1, star / (g.starFor || CONFIG.POWERS.star.duration)).toFixed(3)})`; el.hudPower.classList.toggle('expiring', star <= 1.5); }
        if (g.course.fitted) this.updateFittedRun(g, run); else this.updateOlderRun(g);
        if (g.state === 'COUNTDOWN') this.text('countdown', g.countdown > .7 ? Math.ceil(g.countdown) : 'Let’s go!');
    }
    updateHearts(g, run) {
        const el = this.elements.hudHearts, count = g.forgivingExplorer ? 0 : Math.max(0, g.hearts);
        this.show('hudHearts', !g.forgivingExplorer);
        if (run.hearts === count && el.childElementCount === g.maxHearts) return;
        if (el.childElementCount !== g.maxHearts) el.innerHTML = HEART.repeat(g.maxHearts);
        [...el.children].forEach((heart, i) => { heart.classList.toggle('lost', i >= count); if (run.hearts >= 0 && (i >= Math.min(count, run.hearts) && i < Math.max(count, run.hearts))) this.bounce(heart, count > run.hearts ? 1.6 : 1.45, 2); });
        el.setAttribute('aria-label', `${count} of ${g.maxHearts} hearts`); run.hearts = count;
    }

    // ---- Fitted trails: the act's name for a moment, and one line of help at a time.
    updateFittedRun(g, run) {
        const playing = g.state === 'PLAYING', speed = g.gameSpeed * 60, sections = g.course.sections;
        let act = 0; while (act + 1 < sections.length && sections[act + 1].x - speed * .9 <= g.distance) act++;
        if (playing && act !== run.act) { run.act = act; run.actUntil = g.playTime + 2.2; this.text('hudAct', sections[act].name); }
        this.elements.hudAct.classList.toggle('on', playing && g.playTime < run.actUntil);
        const ledge = playing && !g.character.isJumping && g.course.supportAt(g.distance, g.character.y); if (ledge && !ledge.front) run.ledges.add(ledge);
        if (this.running(g)) this.coach(g, run); else this.hint('');
        this.show('courseToast', false); this.show('hazardCue', false);
    }
    // It lies on the ground right under the dog, where the eye is and where nothing ever hangs.
    placeHint(g) {
        const view = g.camera, el = this.elements.runHint; if (!view || el.dataset.view === `${view.scale}:${view.groundScreenY}`) return;
        const phone = view.scale < .6, upright = phone && g.portrait;
        el.dataset.view = `${view.scale}:${view.groundScreenY}`; el.classList.add('ahead', 'low');
        el.style.setProperty('--hint-x', `${Math.round(upright ? 14 : view.dogScreenX + (phone ? 150 : -64) * view.scale)}px`);
        el.style.setProperty('--hint-y', `${Math.round(view.groundScreenY + (upright ? 24 : phone ? 6 : 22))}px`); this.fitHint();
    }
    // As wide as its longest line: words that wrap would leave the rest of the box empty.
    fitHint() {
        const words = this.elements.runHintText; if (!words?.firstChild || !document.createRange) return; words.style.width = '';
        const range = document.createRange(); range.selectNodeContents(words); const lines = [...range.getClientRects()].map(Sideways.lay);
        if (lines.length > 1) words.style.width = `${Math.ceil(Math.max(...lines.map(line => line.width))) + 1}px`;
    }
    // The one line of help. `state` is 'wait' (calm, with a ring that closes as the moment
    // comes), 'now', 'ready' (the same ring, counting down after a pause) or nothing.
    hint(text, state = '', part = 0) {
        const el = this.elements, fresh = text && el.runHintText.textContent !== text; if (text) this.text('runHintText', text); this.show('runHint', Boolean(text)); if (!text) state = '';
        const turned = el.runHint.dataset.state !== state; if (turned) el.runHint.dataset.state = state;
        if (fresh) this.fitHint();
        if (turned) { if (state === 'now' || state === 'prize') this.bounce(el.runHint, 1.22); }
        if (state === 'wait' || state === 'ready') el.runHintRing.style.setProperty('--part', part.toFixed(3));
    }
    // Playing, or about to: after a pause the picture stands still for `game.resumeIn` seconds.
    running(g) { return g.state === 'PLAYING' || g.resumeIn > 0 && g.state !== 'PAUSED'; }
    coach(g, run) {
        this.placeHint(g);
        if (g.resumeIn > 0) { run.resume = Math.max(run.resume || 0, g.resumeIn); return this.hint(run.resume > 1 ? String(Math.ceil(g.resumeIn)) : 'Ready…', 'ready', 1 - g.resumeIn / run.resume); }
        run.resume = 0;
        const cue = this.lessonLine(g, run); let line = cue, state = line ? run.cue : '';
        if (g.toast !== run.toast || g.toastTime > run.toastLeft) { run.toastAt = g.playTime; run.toastOver = false; }
        run.toast = g.toast; run.toastLeft = g.toastTime;
        if (g.souvenirs > run.souvenirs) run.rosetteAt = g.playTime;
        run.souvenirs = g.souvenirs;
        const prize = / found$/.test(g.toast); // the line counts rosettes itself, by the one name they have
        if (state !== 'now' && g.toastTime > 0 && !run.toastOver && !prize && !g.course.sections.some(section => section.name === g.toast)) { // the act's name has its own place
            // Praise makes way for the next thing after a moment, and a line that has been learned stays
            // away. A word on the last bump looks back, so it is short and never stands in front of what is coming.
            const starred = g.toast.startsWith('Super Paws!'), tip = g.toast === g.lastFailure?.message, age = g.playTime - run.toastAt, free = tip && g.lastBumpFree && !g.forgivingExplorer;
            const shows = tip ? age < .8 || !line && age < (free ? 1.9 : 1.5) : !line || g.toastPriority >= 80 && (!state || age < .9);
            if (shows && !(starred && (this.lessons.star || 0) >= TRAIL_LESSONS.star.times && !run.starred)) { line = tip ? free ? `That one’s free.\n${g.lastFailure.diagnosis === 'no-jump' ? 'Press to leap the next one.' : this.bumpWords().tip}` : this.bumpWords().tip : g.toast; state = ''; }
        }
        run.toastOver ||= Boolean(state) && g.toastTime > 0; // what has made way does not come back
        const since = g.playTime - run.rosetteAt; if (since < (state ? .9 : 1.7) && state !== 'now') { line = `Rosette ${g.souvenirs} of 3`; state = 'prize'; }
        // Said the first few times, so that a press at the top of a ramp is known for what it was.
        if (!line && g.lastPraise?.kind === 'kick' && g.playTime - g.lastPraise.at < 1.3 && (g.wish?.kind === 'kicks' && !g.wish.lost || (this.lessons.ramp || 0) + (this.lessons.spring || 0) < 4)) {
            line = 'Perfect timing!'; if (g.wish?.kind === 'kicks' && !g.wish.lost) line += ` ${g.course.surfaces.filter(s => s.kicked).length} of ${g.course.surfaces.length}`;
        }
        this.hint(this.say(line), state, run.cuePart);
    }
    // The nearest thing ahead that still has something to teach. Leaves in run.cue whether to
    // 'wait' or press 'now', and in run.cuePart how much of the wait is over.
    lessonLine(g, run) {
        // In Explorer a bump brings the line back for the next thing to leap, until one is cleared.
        const shaken = kind => g.forgivingExplorer && g.damage > 0 && !g.streak && (kind === 'leap' || kind === 'step'),
            known = ({ kind, item }) => !item.needsKick && !shaken(kind) && (this.lessons[kind] || 0) >= TRAIL_LESSONS[kind].times, // a flight that only a timed press makes is called every time
            launched = o => !o.press && g.course.surfaces.some(s => s.beatId && s.beatId === o.beatId), // flown over, not leapt
            speed = g.gameSpeed * 60;
        const over = ({ item, x }) => item.hit || item.passed || item.used || item.reached || item.collected || item.missed || x < g.distance - 30;
        run.cue = '';
        if (run.lesson && over(run.lesson)) {
            const { kind, item, bumps } = run.lesson; run.lesson = null;
            this.lessons[kind] = Math.min(99, (this.lessons[kind] || 0) + (item.missed || g.damage > bumps ? .34 : 1)); Storage.saveLessons(this.lessons);
            if (kind === 'star' && item.collected) run.starred = true;
        }
        if (!run.lesson) {
            let next = null; const meet = (kind, item, x) => { const ahead = (x - g.distance) / speed; if (ahead > .1 && ahead < 2 && (!next || x < next.x)) next = { kind, item, x, bumps: g.damage, since: g.distance }; };
            for (const o of g.course.obstacles) if (!o.hit && !o.passed && !o.smash && !launched(o)) {
                if (!o.crossing) meet(o.over ? 'bough' : 'leap', o, o.meetX);
                else if (o.press) meet('step', o, o.meetX + o.width / 2); // the last leap of a crossing, back to dry land
            }
            for (const s of g.course.surfaces) if (!s.used) meet(s.climb ? 'ramp' : 'spring', s, s.worldX + (s.climb ? s.width / 2 : 0));
            for (const p of g.course.platforms) if (p.front) meet('step', p, p.worldStart);
            for (const p of g.course.pickups) if (p.type === 'star' && !p.collected && !p.missed) meet('star', p, p.worldX);
            // The flag of the best run is named when nothing else needs saying.
            if (g.flag && !g.flag.passed && (!next || known(next)) && (this.lessons.leap || 0) >= TRAIL_LESSONS.leap.times) { next = null; meet('flag', g.flag, g.flag.x); }
            if (next && !known(next)) run.lesson = next;
        }
        return run.lesson ? this.lessonText(g, run, run.lesson, speed) : '';
    }
    lessonText(g, run, { kind, item, x, since }, speed) {
        const lesson = TRAIL_LESSONS[kind], dog = g.character;
        if (!lesson.wait) return lesson.text;
        // The press has been made: nothing more to say about this one.
        if (dog && (kind === 'ramp' || kind === 'spring' ? g.kickAt != null : (dog.isJumping || dog.planting > 0) && g.lastTakeoff?.distance > since)) return '';
        if (!item.press) return x - g.distance < speed ? lesson.text : '';
        // The picture and the touch take their time, so the line turns a twentieth of a second early.
        // Down on the trail below a ledge the water has to be leapt from its bank, not from the ledge's end.
        const [from, to] = item.pressLow && dog?.y > g.course.groundAt(g.distance) - 60 ? item.pressLow : item.press, now = g.distance + speed * .05;
        if (g.distance > to - speed * .05) return ''; // nor does it say "now" when it is too late for a thumb
        if (now >= from) { run.cue = 'now'; return this.lessons.leap >= 1 ? 'Now!' : 'Press now!'; } // the first one says what to do
        run.cue = 'wait'; run.cuePart = Math.max(0, Math.min(1, (now - since) / Math.max(1, from - since)));
        if (item.needsKick) return `${GameUI.label(WIDE_THINGS[item.over] || TRAIL_THINGS[item.over] || 'a big one')}. Press ${kind === 'ramp' ? 'at the top of the ramp' : `just before the ${item.kind === 'vent' ? 'vent' : 'mushroom'}`}…`;
        const thing = kind === 'leap' ? GameUI.thing(item) : TRAIL_THINGS[kind === 'step' ? item.crossing ? 'bank' : (item.stone ? 'stone' : 'step') + (item.segmentIndex ? 2 : '') : kind === 'ramp' ? 'ramp' : item.kind];
        return thing ? `${GameUI.label(thing)}. ${lesson.wait}` : lesson.wait;
    }
    // ---- Older layouts keep their own wording and, on an upright phone, their warning box.
    updateOlderRun(g) {
        const powers = Object.entries(g.powers).filter(([, value]) => value > 0).map(([key, value]) => `<span class="power-pill ${key === 'star' && value <= 1.5 ? 'expiring' : ''}"><b style="background:${CONFIG.POWERS[key].color}"></b>${CONFIG.POWERS[key].short} · ${key === 'shield' ? '1 hit' : Math.ceil(value) + 's'}</span>`).join('');
        if (this.elements.powerHUD.innerHTML !== powers) this.elements.powerHUD.innerHTML = powers;
        const warning = g.course.nextWarning?.(g.distance);
        const next = g.course.obstacles.find(o=>!o.hit&&!o.passed&&o.worldX>g.distance);
        const warningTarget = warning?.target || next;
        const showCue = g.portrait && g.state === 'PLAYING' && warning && (warningTarget?.worldX ?? warning.worldX)-g.distance <= warning.lead;
        this.show('hazardCue',Boolean(showCue));
        if (showCue) {
            const closing = g.gameSpeed*60 + (warningTarget?.motion === 'roll' ? warningTarget.rate : warningTarget?.motion === 'patrol' ? 83 : 0);
            const arrival = Math.max(0,((warningTarget?.worldX ?? warning.worldX)-g.distance-90)/(closing*CONFIG.CAMERA.PORTRAIT_PACE));
            const names={snowball:'Snowball',tumbleweed:'Rolling tumbleweed',crab:'Patrolling crab',crystal:warningTarget?.motion==='phase'?'Pulsing crystal':'Crystal',fence:'Fence'};
            const label = warning.kind === 'surface' ? 'Spring · stay grounded' : names[warningTarget?.type] || warning?.cue || 'Trail marker';
            document.getElementById('hazardLabel').textContent = `${label} · ~${arrival.toFixed(1)}s${warningTarget?.motion === 'phase' ? (warningTarget.warning ? ' · returning' : warningTarget.active === false ? ' · safe' : ' · solid') : ''}`;
            const icon=document.getElementById('hazardIcon').getContext('2d');icon.clearRect(0,0,100,80);
            if (warning.kind === 'surface' && Art.launch) Art.launch(icon,50,72,62,warningTarget.kind,true);
            else if (warning.kind === 'obstacle' && warningTarget) { icon.save(); if(warningTarget.active===false) icon.globalAlpha=.25; Art.obstacle(icon,warningTarget.type,50,72,Math.min(62,warningTarget.width),Math.min(64,warningTarget.height),g.reducedMotion?0:g.playTime); icon.restore(); }
        }
        const opening = g.course.beats?.[0];
        let hint = !g.firstCleared ? (g.cueSectionIndex === 0 ? opening?.cue || 'Press once for a full leap.' : 'Press Space, Up, or the trail to leap.')
            : g.powers.star ? 'SUPER PAWS · Stay on the trail to smash ★ obstacles' : '';
        const gate = g.course.routeGates?.find(item => !item.selected && item.worldX - g.distance < 1000);
        if (gate) hint = g.course.beatById?.[gate.beatId]?.cue || 'Stay grounded for the safe trail · press for the high rosette';
        else if (next?.choice && next.worldX-g.distance<1000) hint = 'Low rosette: spend a shield · Leap for the safe high trail';
        else if (next?.pair && next.worldX-g.distance<1000) hint = 'Two low obstacles · One press clears the pair';
        else if (next?.tutorial && next.worldX-g.distance<1000) hint = g.course.beatById?.[next.beatId]?.cue || 'Press once for a full leap';
        else if (next?.low && next.worldX-g.distance<1000) hint = 'One press makes a full leap over this obstacle';
        else if (next?.motion && next.worldX-g.distance<1000) hint = g.course.journey.tip;
        const guidance = g.guidance?.() || {message:'',priority:0};
        if (guidance.message) hint = guidance.message;
        const photoAhead = g.course.length-g.distance < g.gameSpeed*60*2.5;
        if(photoAhead && (guidance.priority || 0) < 80) hint='GOOD DOG arch ahead · Your finish photo is automatic';
        if (g.course.recovery) {
            // The scenery and rewards carry routine decisions. Only brief
            // teaching, recovery and power feedback interrupts the run.
            hint = guidance.message || '';
        }
        const visibleHint = hint;
        const showToast = g.state === 'PLAYING' && g.toastTime > 0 && !g.portrait && !guidance.message;
        this.hint(g.state === 'PLAYING' && !showToast ? visibleHint : '');
        this.show('courseToast', showToast);
        if (g.toastTime > 0) this.text('courseToast', g.toast);
    }
    drawCompanions() {
        // The two small portraits breathe a dozen times a second; the big dogs have the rest.
        const now = performance.now(); if (now - (this.portraitsAt || 0) < 80) return; this.portraitsAt = now;
        document.querySelectorAll('.dog-choice canvas').forEach((canvas, i) => {
            const ctx = canvas.getContext('2d'); ctx.clearRect(0, 0, canvas.width, canvas.height);
            // A long dog with a long tail needs to stand a little further forward to fit.
            Character.drawIdle(ctx, this.game.dogSprites[i], this.game.menuTime, 63 + 34 * (Character.drawnLength(this.game.dogSprites[i]) - 1), 104, 118);
        });
    }
    async downloadHomecomingPhoto(photo) {
        const status = document.getElementById('finishPhotoStatus'); status.classList.remove('usual');
        try {
            const result = await FinishPhoto.download(photo, this.game.dogSprites);
            if (photo === this.game.finishPhoto) status.classList.toggle('sent', Boolean(result?.requested));
            if (photo === this.game.finishPhoto) status.textContent = result?.requested
                ? 'Your photo is on its way. Look in your downloads.'
                : 'The photo could not download. Try Save photo again.';
        } catch (_) {
            if (photo === this.game.finishPhoto) status.textContent = 'The photo could not download. Try Save photo again.';
        }
    }

    // ---- The cards at the end of a run ----------------------------------------------------
    static count(n) { return ['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen','Twenty'][n] || String(n); }
    // One true sentence about this run, the best that can be said of it. The same thing isn't said twice running.
    runStory() {
        const g = this.game, name = g.character.asset.displayName || g.character.asset.assetId, course = g.course, say = [], add = (weight, kind, text) => say.push({ weight, kind, text }), count = GameUI.count;
        const kicks = course.surfaces.filter(s => s.kicked).length, ledges = course.platforms.filter(p => !p.front), crossed = this.run?.course === course ? this.run.ledges.size : 0;
        if (g.daysNow?.all) add(120, 'days', `All four days of ${course.track.name} are home now.`);
        if (g.wish?.true) add(110, 'wish', `${`${this.friend()}’s wish came true.`.replace(/ /g, '\u00a0')} ${g.wish.text('done', g).replace(/ /g, '\u00a0')}`);
        const whisker = course.obstacles.find(o => o.passed && !o.hit && !o.gap && !o.over && o.spare < 6);
        if (!g.damage && g.souvenirs === 3) add(100, 'perfect', 'Every rosette and not one bump. What a run.');
        if (!g.damage) add(90, 'clean', 'Not one bump, from the gate to home.');
        if (g.souvenirs === 3) add(85, 'rosettes', `All three rosettes came home with ${name}.`);
        if (g.carried) add(80, 'carried', `${name} set off again from the water bowl and made it home.`);
        if (ledges.length && crossed >= ledges.length) add(74, 'ledges', `${course.beatById[ledges[0].beatId].name}, end to end, without touching the ground.`);
        const giant = course.obstacles.find(o => o.giant && o.passed && !o.hit); if (giant && course.surfaces.some(s => s.kicked && s.beatId === giant.beatId)) add(72, 'giant', `${name} flew right over ${TRAIL_THINGS[giant.type]}.`);
        if (kicks > 1) add(70, 'kicks', `${count(kicks)} perfectly timed launches, high over the trail.`);
        if (g.bestStreak >= 7) add(60 + Math.min(12, g.bestStreak - 7), 'streak', `${count(g.bestStreak)} in a row without a stumble.`);
        if (whisker && GameUI.thing(whisker)) add(58, 'whisker', `${name} cleared ${GameUI.thing(whisker)} by a whisker.`);
        if (g.smashes >= 3) add(52, 'smash', { texas: 'You sent the tumbleweeds tumbling.', alpine: 'You burst through the powder.', coast: 'You scattered the driftwood.', forest: 'You bounded through the fallen branches.', ember: 'You broke through the crystal glow.' }[course.track.id]);
        if (kicks === 1) add(50, 'kick', 'One perfectly timed launch, high over the trail.');
        if (g.souvenirs) add(45, 'some', g.souvenirs === 1 ? 'One rosette came home.' : 'Two rosettes came home.');
        if (g.damage >= 6) add(35, 'bumps', `Bumps and all, ${name} never stopped running.`);
        add(10, 'home', `${name} made it home.`);
        say.sort((a, b) => b.weight - a.weight);
        const pick = say[0].kind === this.lastStory && say[0].weight < 105 && say[1]?.weight >= 45 ? say[1] : say[0]; this.lastStory = pick.kind;
        return pick.text;
    }
    // The last bump in words, from what the game found out about it: `tip` looks back in a glance
    // while the dog runs on, `card` says what happened and what to do next time.
    bumpWords() {
        const g = this.game, f = g.lastFailure, course = g.course; if (!f) return null;
        const name = g.character.asset.displayName || g.character.asset.assetId, here = item => item.beatId === f.beatId;
        const o = f.id && course.obstacles.find(item => item.id === f.id) || course.obstacles.find(item => here(item) && item.type === f.obstacleId && item.hit) || course.obstacles.find(item => here(item) && item.type === f.obstacleId);
        const say = (tip, card) => ({ tip, card: `${name} ${card}` }), late = f.diagnosis === 'late-takeoff', early = f.diagnosis === 'early-takeoff';
        const missed = late ? 'Too late that time.' : early ? 'Too early that time.' : 'That one needed a press.';
        // What only a launch gets over: a giant, or water too wide for a leap.
        const launch = o?.launcher, wide = o?.gap && WIDE_THINGS[f.obstacleId];
        if (launch) {
            const from = launch.climb ? 'the ramp' : launch.kind === 'vent' ? 'the vent' : 'the mushroom', big = wide || TRAIL_THINGS[f.obstacleId] || 'the big one';
            if (!launch.used) return say(`You needed ${from} there.`, `missed ${from}. Stay down and run ${launch.climb ? 'up' : 'onto'} it.`);
            if (f.diagnosis === 'needs-kick' || launch.needsKick) return say(launch.climb ? 'That one needed a press at the top.' : `That one needed a press just before ${from}.`, `didn’t quite clear ${big}. Press ${launch.climb ? 'right at the top of the ramp' : `just before ${from}`}.`);
        }
        const stone = o?.crossing || course.platforms.some(p => here(p) && p.stone && p.kind === f.obstacleId);
        if (stone) return say(missed, `missed a stone. ${late ? 'Press a little sooner.' : early ? 'Press a little later.' : 'Press once for each stone.'}`);
        if (o?.gap) return say(missed, `${f.obstacleId === 'fissure' ? 'stepped on the glowing ground' : `splashed into the ${(TRAIL_THINGS[f.obstacleId] || 'water').replace(/^a /, '')}`}. ${late ? 'Press a little sooner.' : early ? 'Press a little later.' : 'Press just before the edge.'}`);
        if (f.diagnosis === 'should-stay-low') return say('No leap needed there.', `leapt into ${TRAIL_THINGS[f.obstacleId] || 'a low branch'}. Stay down and run under it.`);
        if (course.platforms.some(p => here(p) && p.kind === f.obstacleId)) return say(missed, `bumped the step. ${late ? 'Press a little sooner.' : early ? 'Let it come a little closer.' : 'Press once to leap up.'}`);
        const thing = GameUI.thing(o) || TRAIL_THINGS[f.obstacleId]; if (!thing) return { tip: f.message, card: f.message };
        const it = MANY_THINGS.has(thing) ? 'them' : 'it';
        return say(missed, late ? `bumped ${thing}. Press a little sooner.` : early ? `came down on ${thing}. Let ${it} come a little closer.` : `ran into ${thing}. Press once to leap over ${it}.`);
    }
    failureTip() { return this.bumpWords()?.card || 'Another go?'; }
    // Developed a little ahead of the card, so that it slides up without a hitch.
    prepareResult() {
        const g = this.game; if (!g.finishPhoto || this.developed === g.finishPhoto) return;
        FinishPhoto.draw(document.getElementById('finishPhotoCanvas'), g.finishPhoto, g.dogSprites); this.developed = g.finishPhoto;
    }
    showResult() {
        const g = this.game, finished = g.state === 'COMPLETE', fitted = Boolean(g.course.fitted) && g.runContext?.kind !== 'practice', hasPhoto = finished && Boolean(g.finishPhoto), panel = this.elements.resultPanel;
        panel.classList.toggle('has-finish-photo', hasPhoto); panel.classList.toggle('coming-home', fitted && finished); panel.classList.toggle('shake-off', fitted && !finished);
        document.getElementById('finishMemory').classList.toggle('hidden', !hasPhoto);
        document.getElementById('downloadFinishPhoto').classList.toggle('hidden', !hasPhoto);
        if (hasPhoto) {
            this.prepareResult();
            document.getElementById('finishPhotoCanvas').setAttribute('aria-label', FinishPhoto.description(g.finishPhoto));
            const kept = g.persistence?.recordSaved !== false && g.finishPhotoSaved, status = document.getElementById('finishPhotoStatus');
            status.textContent = kept ? 'Saved in your photo album.' : 'This finish could not be saved here. Save photo to keep it.'; status.classList.toggle('usual', Boolean(kept)); status.classList.remove('sent');
        }
        for (const id of ['starRow', 'rosetteHead', 'rosetteRow', 'resultTally']) document.getElementById(id).classList.toggle('hidden', !(fitted && finished));
        document.getElementById('runDetails').classList.toggle('hidden', fitted);
        document.getElementById('carryOnButton').classList.toggle('hidden', !(fitted && !finished && g.checkpoint));
        document.getElementById('easeButton').classList.toggle('hidden', !(fitted && !finished && !g.checkpoint && g.selectedSpeedIndex > 0));
        document.getElementById('retryButton').classList.remove('primary-button');
        for (const id of ['lostHearts', 'resultCheer']) document.getElementById(id).classList.toggle('hidden', !(fitted && !finished));
        document.getElementById('sameDayButton').classList.toggle('hidden', !(fitted && finished && g.days));
        if (!fitted) return this.showOlderResult();
        const next = document.getElementById('nextButton'), retry = document.getElementById('retryButton');
        next.classList.toggle('hidden', !finished);
        for (const id of ['practiceButton', 'fullTrailButton']) document.getElementById(id).classList.add('hidden');
        if (finished) this.showHome(next, retry);
        else {
            document.getElementById('resultTitle').textContent = 'Out of hearts.'; document.getElementById('resultCheer').textContent = g.flag?.beaten && !g.flag.home ? 'Further than ever.' : 'Shake it off.';
            document.getElementById('resultMessage').textContent = this.say(this.failureTip());
            document.getElementById('lostHearts').innerHTML = HEART.repeat(g.maxHearts);
            retry.innerHTML = g.checkpoint ? 'Start over' : 'Try again'; retry.removeAttribute('aria-label'); retry.className = g.checkpoint ? 'secondary-button' : 'primary-button';
        }
        this.updateSelection();
    }
    static rosettePlace(course, prize) {
        const skin = TRAIL_SKINS[course.track.id], letter = course.score?.rosettes[prize.slot], places = ROSETTE_PLACES[letter];
        return (typeof places === 'object' ? places[{ '=': skin.ledge, W: skin.giant, M: skin.spring, P: skin.P, L: skin.G }[letter]] || places.any : places) || course.beatById[prize.beatId]?.name || '';
    }
    showHome(next, retry) {
        const panel = this.elements.resultPanel;
        const g = this.game, course = g.course, name = g.character.asset.displayName || g.character.asset.assetId, count = GameUI.count;
        document.getElementById('resultTitle').textContent = `Good dog, ${name}.`;
        document.getElementById('resultMessage').textContent = this.runStory();
        // A wish that didn't come true is still there next time, and that is worth knowing now.
        const hoping = Boolean(g.wish) && !g.wish.true; panel.classList.toggle('still-hoping', hoping); document.getElementById('resultWish').textContent = hoping ? `${this.friend()} still has a wish: ${this.say(g.wish.text('ask', g))}.` : '';
        const short = g.treatTarget - g.treats, row = (earned, icon, title, note) => `<li class="${earned ? 'earned' : ''}">${icon}<b>${title}</b><small>${note}</small></li>`;
        const star = earned => `<span class="star" role="img" aria-label="${earned ? 'Star earned' : 'Star not earned yet'}">${earned ? '★' : '☆'}</span>`;
        document.getElementById('starRow').innerHTML = row(true, star(true), 'Home', FinishPhoto.time(FinishPhoto.runTime(g)))
            + row(short <= 0, star(short <= 0), 'Treats', short <= 0 ? `${g.treats} found` : `${g.treats} found, ${short} to go`)
            + row(!g.damage, star(!g.damage), 'No bumps', g.damage ? `${count(g.damage).toLowerCase()} this time` : 'not one');
        const now = g.rosettesFound, before = g.rosettesBefore || [false, false, false], list = document.getElementById('rosetteRow'); list.replaceChildren();
        const prizes = course.pickups.filter(item => item.type === 'souvenir').sort((a, b) => a.slot - b.slot);
        for (const prize of prizes) {
            const found = now.includes(prize.slot), had = before[prize.slot], item = document.createElement('li'), icon = document.createElement('canvas'), title = document.createElement('b'), note = document.createElement('small');
            icon.width = icon.height = 72; GameUI.rosette(icon.getContext('2d'), 36, 36, 32, course.track.id, found ? 'found' : had ? 'before' : 'missing');
            title.textContent = found ? had ? 'Found again' : 'Found' : had ? 'Already home' : 'Not yet'; note.textContent = GameUI.rosettePlace(course, prize);
            item.className = found || had ? 'earned' : ''; item.append(icon, title, note); list.appendChild(item);
        }
        const best = Storage.recordsComparable(g.previousRecord, g.runContext) ? g.previousRecord : null, score = Math.floor(g.score);
        document.getElementById('resultTally').innerHTML = `Score <b>${score.toLocaleString()}</b> · ${!best ? course.day > 1 ? `first time home, ${TrailDays.name(course.track.id, course.day)}` : 'first time home on this trail' : score > best.score ? 'your best yet' : `best so far <b>${Math.floor(best.score).toLocaleString()}</b>`}`;
        // Another run is another day. One that has just opened, or still has something to bring home, is as good an answer as the next trail.
        const { difficulty } = g.runContext, days = g.daysNow || Storage.getDays(course.track.id, difficulty), day = days.up, ahead = this.trailProgress(course.track, difficulty, undefined, day);
        const title = TrailDays.name(course.track.id, day), missing = ahead.rosettes.filter(found => !found).length;
        // The button says where it leads, and why to go there.
        const up = !days.home[day - 1] ? `New day: ${title}` : `${title}: ${missing ? `${missing} rosette${missing > 1 ? 's' : ''} left` : days.wishes[day - 1] < 2 ? `${this.friend()} has a wish` : `beat ${Math.floor(ahead.record?.score || 0).toLocaleString()}`}`;
        const track = TRACKS[(g.selectedTrackIndex + 1) % TRACKS.length];
        next.innerHTML = `<span>Next<small>${track.name}</small></span>`; next.setAttribute('aria-label', `Next trail: ${track.name}`);
        retry.innerHTML = `<span>Run again<small>${up}</small></span>`; retry.setAttribute('aria-label', `Run again. ${up}`); retry.className = 'primary-button';
    }
    showOlderResult() {
        const g = this.game, finished = g.state === 'COMPLETE', practicing = g.runContext?.kind === 'practice';
        document.getElementById('runDetails').open = false;
        document.getElementById('resultStars').textContent = finished ? this.stars(g.result.stars) : practicing ? '↻' : '↻';
        document.getElementById('resultTitle').textContent = practicing ? (g.state === 'PRACTICE_COMPLETE' ? `${g.practice?.title || 'Section'} practiced.` : 'Give it another go.') : finished ? `Good dog, ${g.character.asset.displayName || g.character.asset.assetId}.` : 'Shake it off.';
        const dogName = g.character.asset.displayName || g.character.asset.assetId;
        document.getElementById('resultMessage').textContent = practicing ? 'Practice progress is not saved. Start the full trail when you are ready.' : finished ? g.course.recovery ? g.result.proudMoment : `${dogName} finished ${g.course.track.name}!` : g.lastFailure?.message || `You made it ${Math.floor(g.distance / g.course.length * 100)}% of the way. Watch the next obstacle and choose your takeoff.`;
        document.getElementById('resultStats').innerHTML = practicing ? `<div><strong>${FinishPhoto.runTime(g).toFixed(1)}s</strong><span>PRACTICE TIME</span></div>` : `<div><strong>${Math.floor(g.score).toLocaleString()}</strong><span>TRAIL SCORE</span></div><div><strong>${g.treats} / ${g.course.totalTreats}</strong><span>TREATS FOUND</span></div><div><strong>${g.souvenirs} / 3</strong><span>ROSETTES</span></div><div><strong>${FinishPhoto.runTime(g).toFixed(1)}s</strong><span>ON THE TRAIL</span></div><div><strong>${g.damage || 0}</strong><span>BUMPS</span></div>`;
        const goals = [[finished, 'Cross the finish line'], [finished && g.treats >= g.treatTarget, `Find at least ${g.treatTarget} treats (60%)`], [finished && g.damage === 0, 'Finish without a damaging bump']];
        document.getElementById('starGoals').innerHTML = practicing ? '<div>Practice stays separate from trail stars, records, rosettes, and finish photos.</div>' : goals.map(([earned, text]) => `<div class="${earned ? 'earned' : ''}">${earned ? '★' : '☆'} &nbsp; ${text}</div>`).join('');
        const mastery = document.createElement('div'); mastery.className = g.souvenirs === 3 && finished ? 'earned' : '';
        mastery.textContent = `${g.souvenirs === 3 && finished ? '◆ Souvenir earned' : '◇ Rosettes'}: ${g.souvenirs}/3 · ${g.course.journey.souvenir}`;
        if (!practicing) document.getElementById('starGoals').appendChild(mastery);
        const goal = finished ? g.result.nextGoal : g.nextGoal();
        if (!practicing && goal?.label) { const nextGoal = document.createElement('div'); nextGoal.textContent = `Try next: ${goal.label}`; document.getElementById('starGoals').appendChild(nextGoal); }
        if (finished && Storage.recordsComparable(g.previousRecord, g.runContext)
            && g.previousRecord?.sections?.length === g.sectionScores.length) {
            const comparison = document.createElement('div'); comparison.className='section-comparison';
            comparison.textContent = 'Against your best score run: ' + g.sectionScores.map((n,i)=>`${g.course.sections[i].name} ${n-(g.previousRecord.sections[i]||0)>=0?'+':''}${n-(g.previousRecord.sections[i]||0)}`).join(' · ');
            document.getElementById('starGoals').appendChild(comparison);
        }
        const next = document.getElementById('nextButton'); next.classList.toggle('hidden', !finished);
        next.textContent = `Next: ${TRACKS[(g.selectedTrackIndex + 1) % TRACKS.length].name} →`;
        const practice = document.getElementById('practiceButton'), fullTrail = document.getElementById('fullTrailButton');
        practice.classList.toggle('hidden', practicing || g.state !== 'GAME_OVER' || !g.lastFailure?.practiceId);
        fullTrail.classList.toggle('hidden', !practicing);
        const retry = document.getElementById('retryButton'); retry.className = 'secondary-button'; retry.removeAttribute('aria-label'); next.removeAttribute('aria-label'); retry.textContent = practicing ? 'Practice again' : finished ? 'Run again' : 'Try again';
        this.updateSelection();
    }
    // Runs on trails as they used to be, trail by trail.
    static earlierRuns(records, stars) {
        return TRACKS.map(track => {
            const runs = records.filter(run => run.track === track.id).map(run => `<li><span>${CONFIG.DIFFICULTY[run.difficulty].LABEL}${run.control === 'variable' ? ', holding to leap' : ''}</span><span role="img" aria-label="${run.stars} of 3 stars">${stars(run.stars)}</span><span>${run.score.toLocaleString()}</span><span>${run.time ? FinishPhoto.time(run.time) : ''}</span></li>`);
            return runs.length ? `<section class="record-row"><strong>${track.name}</strong><ul>${runs.join('')}</ul></section>` : '';
        }).join('');
    }
    showRecords() {
        this.game.pause(); this.show('pausePanel', false);
        const buckets=Storage.getFinishPhotoBuckets();
        const photoCount = Object.values(buckets).reduce((sum, photos) => sum + (Array.isArray(photos) ? photos.length : 0), 0);
        document.getElementById('finishAlbumSummary').textContent=photoCount ? `Finish photos (${photoCount})` : 'Finish photos';
        document.getElementById('finishAlbum').open = true; document.getElementById('finishAlbumNote').classList.toggle('hidden', !photoCount);
        document.getElementById('finishAlbumGrid').replaceChildren();
        if(document.getElementById('finishAlbum').open) this.drawFinishAlbum();
        const current = Storage.getTodaysRecords(), earlier = Storage.getEarlierRecords(), modes = this.game.speedOptions, cell = record => record
            ? `<span role="img" aria-label="${record.stars} of 3 stars">${this.stars(record.stars)}</span>${Math.floor(record.score).toLocaleString()}<small>${FinishPhoto.time(record.time)}</small>` : '–';
        const best = (track, mode) => [1, 2, 3, 4].map(day => current[Storage.recordKey(track.id, mode, 'fixed', day)]).filter(Boolean).sort((a, b) => b.score - a.score)[0];
        document.getElementById('recordsList').innerHTML = `<details open><summary>Best runs</summary><table class="best-runs"><thead><tr><th><span class="sr-only">Trail</span></th>${modes.map(mode => `<th scope="col">${CONFIG.DIFFICULTY[mode].LABEL}</th>`).join('')}</tr></thead><tbody>${TRACKS.map(track => `<tr><th scope="row">${track.name}</th>${modes.map(mode => `<td>${cell(best(track, mode))}</td>`).join('')}</tr>`).join('')}</tbody></table></details>`
            + (earlier.length ? `<details><summary>Earlier trails</summary><p class="muted">The trails have changed since these runs, so they are kept apart.</p>${GameUI.earlierRuns(earlier, count => this.stars(count))}</details>` : '');
        this.show('recordsPanel', true); document.querySelector('.header-actions').inert = true; this.elements.adventureMenu.inert = true; this.focus('closeRecordsButton');
    }
    drawFinishAlbum() {
        const grid=document.getElementById('finishAlbumGrid');grid.replaceChildren();
        const buckets=Storage.getFinishPhotoBuckets();
        const earlier = Object.entries(buckets).filter(([name]) => name !== 'fitted').flatMap(([, photos]) => photos).sort((a,b)=>b.created-a.created);
        const groups=[[earlier.length ? 'Today’s trails' : '',buckets.fitted || []],['Earlier trails',earlier]];
        if(!groups.some(([,photos])=>photos.length)){const p=document.createElement('p');p.textContent='Finish a trail and your first photo lands here.';grid.appendChild(p);}
        for(const [label, photos] of groups) {
            if (!photos.length) continue;
            if (label) { const heading=document.createElement('h3');heading.className='album-version-heading';heading.textContent=label;grid.appendChild(heading); }
            for(const photo of photos){
            const card=document.createElement('figure'),canvas=document.createElement('canvas'),button=document.createElement('button');
            canvas.width=360;canvas.height=300;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',FinishPhoto.description(photo));
            FinishPhoto.draw(canvas,photo,this.game.dogSprites);
            const name=photo.petLabel || photo.dog || photo.assetId || 'finish';
            button.className='secondary-button';button.textContent=`Download ${name} · ${FinishPhoto.time(photo.seconds)} ↓`;
            button.setAttribute('aria-label',`Download photo: ${FinishPhoto.description(photo)}`);
            button.addEventListener('click',()=>this.downloadHomecomingPhoto(photo));
            if (photo.assetAvailable === false) { const note=document.createElement('figcaption');note.textContent='An older photo. This dog’s own picture is no longer here.';card.append(note); }
            card.append(canvas,button);grid.appendChild(card);
            }
        }
    }

}
