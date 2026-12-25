// Every sound in the game, made on the spot with Web Audio: no files, no timers, and nothing
// at all before a gesture.
//
// Each trail has a tune of its own in two halves, A and B, and the dog plays it. The tempo
// follows the running speed, the drums and bass are the running itself (they stop when the
// paws leave the ground and come back with the landing), treats climb the tune's own scale,
// and a run of clean leaps lifts where that climb begins, a step at a time. Every act adds
// something, the water bowl takes nearly all of it away, and the last act has everything.
//
// How the tables read. A tune is eight bars, one character an eighth note, counted up the
// trail's scale: 8 is the home note and a, b, c .. carry on above 9; a dot is no new note.
// `chords` has one a bar. `bass` is 1 root, 5 fifth, 8 octave. A drum lane is [from what
// energy, up to what energy, which drum, sixteenths of a bar].

const SOUND_SCALES = Object.freeze({ major: [0, 2, 4, 5, 7, 9, 11], dorian: [0, 2, 3, 5, 7, 9, 10] });
const soundTune = text => Object.freeze([...text.replace(/ /g, '')].map(mark => mark === '.' ? 0 : parseInt(mark, 36)));
const TRAIL_TUNES = Object.freeze({
    // A loping fiddle tune on plucked strings, over hooves.
    texas: Object.freeze({
        home: 587.33, scale: SOUND_SCALES.major, sweet: [1, 2, 3, 5, 6], sweetFrom: 8, wave: 'strings', level: 1, bar: 8, pace: 1, swing: 0, ring: .62,
        A: soundTune('a..c8.9a c...a... d..fb.cd c...9... a..c8.9a d...c.a. 9.9ab.9. 8...8...'), chordsA: '11451651',
        B: soundTune('f.ffd.f. c.cca.c. e.eec.9. a.c.f... f.ffd.f. g.f.c.a. b.d.c.9. 8.......'), chordsB: '41514151',
        bass: '1...5.1.', strum: '..x...x.', finish: soundTune('acdf.g'), last: 15, lastChord: 1,
        drums: [[1, 3, 'pat', 'x...x...x...x...'], [2, 9, 'low', 'x.......x.......'], [2, 9, 'tick', '..xx..xx..xx..xx'], [4, 9, 'clap', '....x.......x...'], [5, 9, 'shake', 'x...x...x...x...']],
        kit: { low: [240, 95], tick: [880, 660], pat: [1100, .05], shake: 5200 }, air: [650, 5.5], ground: 'dust'
    }),
    // Three in a bar, all wide leaps, like a call across a valley and its answer.
    alpine: Object.freeze({
        home: 523.25, scale: SOUND_SCALES.major, sweet: [1, 2, 3, 5, 6], sweetFrom: 8, wave: 'zither', level: 1, bar: 6, pace: 1, swing: 0, ring: .74,
        A: soundTune('5.a..8 9.a.c. 8.d..b c...a. 6.a..8 9.b.d. e..dc9 8...5.'), chordsA: '11416251',
        B: soundTune('d.f..d c.f..c e.g..e f..c.a d.f..d c.h..f g.e.c. f.....'), chordsB: '41514151',
        bass: '1.....', strum: '..x.x.', finish: soundTune('c.f..g'), last: 17, lastChord: 1,
        drums: [[1, 3, 'pat', 'x...x...x...'], [2, 9, 'low', 'x...........'], [2, 9, 'shake', '....x...x...'], [4, 9, 'tick', '......x...x.'], [5, 9, 'clap', '....x...x...'], [6, 9, 'shake', '..x...x...x.']],
        kit: { low: [220, 100], tick: [1570, 1570], pat: [1900, .08], shake: 6200 }, air: [1500, 6.5], ground: 'snow'
    }),
    // Three-three-two, sunny, with gaps for the waves to answer in.
    coast: Object.freeze({
        home: 440, scale: SOUND_SCALES.major, sweet: [1, 2, 3, 5, 6], sweetFrom: 10, wave: 'pan', level: 1.12, bar: 8, pace: 1, swing: 0, ring: .6,
        A: soundTune('c..ac.f. d..f..d. e..ce.g. f..c.... h..fh.c. d.fd.f.d c..b..9. 8...c.8.'), chordsA: '14511451',
        B: soundTune('..ddf.d. c....... ..cce.g. h..f.... ..fhf.d. c..f..h. g.fe..c. f.......'), chordsB: '41514151',
        bass: '1..5..8.', strum: '..x..x.x', finish: soundTune('c.acd.'), last: 15, lastChord: 1,
        drums: [[1, 3, 'pat', 'x.....x.....x...'], [2, 9, 'shake', 'x.xxx.xxx.xxx.xx'], [2, 9, 'low', 'x.....x.....x...'], [4, 9, 'tick', '..x..x....x.x...'], [6, 9, 'clap', '....x.......x...']],
        kit: { low: [250, 150], tick: [520, 430], pat: [800, .07], shake: 5600 }, air: [500, 4.6], ground: 'sand'
    }),
    // A bouncing wooden tune, swung: up an octave and tumbling down, then tiptoe.
    forest: Object.freeze({
        home: 466.16, scale: SOUND_SCALES.major, sweet: [1, 2, 3, 5, 6], sweetFrom: 10, wave: 'wood', level: 1.1, bar: 8, pace: 1.02, swing: .24, ring: .42,
        A: soundTune('8.f.dca. c.a.8... 9.g.fdb. c.9.c... 8.f.dca. b.d.f... e.c.9.7. 8..8....'), chordsA: '11251451',
        B: soundTune('dd.aa.d. bb.dd.f. cc.aa.c. g.e.c... dd.aa.d. ff.dd.f. g.ge.c9. 8.c.f...'), chordsB: '64156451',
        bass: '1...5...', strum: '..x...x.', finish: soundTune('8cfc.e'), last: 15, lastChord: 1,
        drums: [[1, 3, 'pat', 'x...x...x...x...'], [2, 9, 'low', 'x.....x.x.......'], [2, 9, 'tick', '..x.x.....x.x...'], [4, 9, 'shake', '..x...x...x...x.'], [5, 9, 'clap', '....x.......x...'], [6, 9, 'tick', '......x.......x.']],
        kit: { low: [205, 140], tick: [740, 700], pat: [700, .06], shake: 4800 }, air: [900, 5.5], ground: 'leaves'
    }),
    // A steady glowing pulse that climbs like the crystals do.
    ember: Object.freeze({
        home: 493.88, scale: SOUND_SCALES.dorian, sweet: [1, 3, 4, 5, 7], sweetFrom: 10, wave: 'glass', level: .88, bar: 8, pace: .97, swing: 0, ring: .62,
        A: soundTune('8.8.c..b c...e... e.e.b..c d...b... 8.8.c..b c.e.h... g.e.b.9. 8.......'), chordsA: '11741371',
        B: soundTune('a.c.e.c. b.e.g.e. d.f.i.f. h...f... a.c.e.c. b.e.g.e. i.h.g.e. f.......'), chordsB: '37413771',
        bass: '1.1.1.5.', strum: '.x.x.x.x', finish: soundTune('acfe.g'), last: 17, lastChord: 3,
        drums: [[1, 3, 'pat', 'x...x...x...x...'], [2, 9, 'low', 'x...x...x...x...'], [2, 9, 'tick', '....x.......x.x.'], [4, 9, 'shake', '..x...x...x...x.'], [5, 9, 'clap', '....x.......x...'], [6, 9, 'tick', '..x...x...x.....']],
        kit: { low: [230, 85], tick: [1180, 980], pat: [2300, .035], shake: 5000 }, air: [320, 5.2], ground: 'stone'
    })
});
// What each act plays with. At 1 there is the tune, a little bass and the paws; at 6, all of it.
const SOUND_ENERGY = Object.freeze([1, 2, 3, 4, 4, 4, 5, 5, 5, 6]);
// Loudness of each overtone, from the lowest: this is what makes strings, bells and wood.
const SOUND_OVERTONES = Object.freeze({
    strings: [1, .6, .36, .2, .11, .06, .04], zither: [1, .34, .4, .1, .14, .04], pan: [1, .8, .2, .24, .06], wood: [1, .06, .1, .32],
    glass: [1, .14, .4, .05, .2, .02, .07], bass: [1, .85, .55, .3, .16, .08], bell: [1, .28, .07], soft: [1, .4, .15, .05]
});
// How the ground answers a paw: [colour of the noise, how long it lasts, its loudness, the knock under it].
const SOUND_GROUNDS = Object.freeze({ dust: [1300, .14, .2, 290], snow: [3000, .24, .17, 190], sand: [750, .26, .3, 170], leaves: [2100, .18, .15, 240], stone: [3600, .05, .16, 430] });
// What things are made of, for being bumped or burst through.
const SOUND_MATTER = Object.freeze(Object.fromEntries(Object.entries({
    snow: 'snowwall snowbank snowball snowpile snowblock pine', dry: 'saguaro cactus tumbleweed hay beachball', glass: 'crystal phaseCrystal',
    stone: 'basalt cinders lavarock emberstone rock column searock sandstone mesa icestone', shell: 'crabs', water: 'wave', metal: 'piston'
}).flatMap(([matter, types]) => types.split(' ').map(type => [type, matter]))));

const SOUND_VOICES = 24, SOUND_MUSIC_VOICES = 15; // the tune never takes the last few: those are for what the dog does
const SOUND_CLIMBS = Object.freeze([[0, 1, 2, 3, 4], [0, 2, 3, 4, 5], [0, 1, 3, 4, 5]]);
const SOUND_AHEAD = .06;                    // seconds of tune written down in advance, so a frame's jitter is never heard

class GameAudio {
    constructor() {
        this.enabled = Storage.read('barkour_sound', true);
        this.context = null; this.voices = new Set(); this.noiseBuffer = null; this.waves = {};
        this.themes = TRAIL_TUNES; this.trackId = 'texas';
        this.limit = SOUND_VOICES; this.grain = 0;
        this.restAt = this.finaleAt = null; this.finaleDue = false; // where this trail rests, and where its last act begins
        this.shift = 0; this.rewind();
    }
    // Back to the first bar, with nothing learned from the run before.
    rewind() {
        this.playing = false; this.half = 'A'; this.root = 1; this.step = 0; this.turn = null; this.turnIn = 0; this.nextAt = 0; this.stepTime = .22; this.pace = 0;
        this.barAt = 0; this.ran = 0; this.rate = 1; this.section = 0; this.grounded = true; this.flow = 0; this.ambientAt = 0;
        this.clean = 0; this.climb = 0; this.arc = 0; this.row = 0; this.combo = 0;
        this.ateAt = this.leftAt = this.landedAt = this.bumpedAt = this.roseAt = this.brokeAt = this.smashedAt = this.movedAt = -Infinity;
    }
    unlock() {
        if (!this.enabled) return;
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        try {
            if (!this.context) {
                this.context = new Audio();
                this.master = this.context.createGain();
                this.master.gain.value = 1;
                // The limiter holds landings, smashes and a full last act under one ceiling.
                if (this.context.createDynamicsCompressor) {
                    this.limiter = this.context.createDynamicsCompressor();
                    this.limiter.threshold.value = -15; this.limiter.knee.value = 8;
                    this.limiter.ratio.value = 14; this.limiter.attack.value = .001; this.limiter.release.value = .14;
                    this.ceiling = this.context.createGain(); this.ceiling.gain.value = .9;
                    this.master.connect(this.limiter); this.limiter.connect(this.ceiling); this.ceiling.connect(this.context.destination);
                } else this.master.connect(this.context.destination);
            }
            this.context.resume().catch(() => {});
        } catch (_) { /* Audio is optional, including on restrictive browsers. */ }
    }
    toggle() {
        this.enabled = !this.enabled; Storage.write('barkour_sound', this.enabled);
        if (this.enabled) this.unlock();
        else this.pause();
    }
    ready() { return this.enabled && this.context?.state === 'running'; }
    // Everything sounding or written down is cut at once, the echo with it.
    silence() {
        for (const voice of this.voices) {
            try { voice.stop(); voice.disconnect(); } catch (_) { /* Already ended. */ }
        }
        this.voices.clear();
        if (this.echo) { this.echo.disconnect(); this.echo.tail.disconnect(); this.echo = null; }
        this.nextAt = 0; this.barAt = 0; this.ambientAt = 0;
    }
    stop() { this.silence(); this.rewind(); }
    // A pause keeps its place in the tune.
    pause() {
        this.silence();
        if (this.context && this.context.state === 'running') this.context.suspend().catch(() => {});
    }

    // --- Making one sound ---
    register(source, nodes, end) {
        this.voices.add(source);
        source.onended = () => {
            this.voices.delete(source); source.disconnect();
            for (const node of nodes) node.disconnect();
        };
        source.stop(end);
    }
    // Rises in `attack` seconds, then dies away until there is nothing left to hear.
    envelope(gain, at, length, volume, attack) {
        gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(volume, at + attack);
        gain.gain.exponentialRampToValueAtTime(volume * .003, at + length);
    }
    voiced(oscillator, wave) {
        const parts = SOUND_OVERTONES[wave];
        if (!parts) oscillator.type = wave;
        else if (!this.context.createPeriodicWave) oscillator.type = 'triangle';
        else oscillator.setPeriodicWave(this.waves[wave] ||= this.context.createPeriodicWave(new Float32Array(parts.length + 1), new Float32Array([0, ...parts])));
    }
    note(frequency, at, length, volume, wave = 'sine', glide = 0, attack = .005, wet = false) {
        if (this.voices.size >= this.limit) return;
        const oscillator = this.context.createOscillator(), gain = this.context.createGain();
        this.voiced(oscillator, wave);
        oscillator.frequency.setValueAtTime(frequency, at);
        if (glide) oscillator.frequency.exponentialRampToValueAtTime(glide, at + length * .6);
        this.envelope(gain, at, length, volume, attack);
        oscillator.connect(gain); this.send(gain, wet);
        oscillator.start(at); this.register(oscillator, [gain], at + length);
    }
    // A plucked note: bright for a moment, then only its body rings.
    pluck(frequency, at, length, volume, wave, wet = false) {
        if (this.voices.size >= this.limit) return;
        const oscillator = this.context.createOscillator(), filter = this.context.createBiquadFilter(), gain = this.context.createGain();
        this.voiced(oscillator, wave); oscillator.frequency.setValueAtTime(frequency, at);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(Math.min(4200, frequency * 5), at);
        filter.frequency.exponentialRampToValueAtTime(frequency * 1.3, at + length * .4);
        this.envelope(gain, at, length, volume, .004);
        oscillator.connect(filter); filter.connect(gain); this.send(gain, wet);
        oscillator.start(at); this.register(oscillator, [filter, gain], at + length);
    }
    noise(at, length, volume, frequency, type = 'lowpass', sweep = 0, attack = .004) {
        if (this.voices.size >= this.limit) return;
        if (!this.noiseBuffer) {
            const count = this.context.sampleRate;
            this.noiseBuffer = this.context.createBuffer(1, count, count);
            const data = this.noiseBuffer.getChannelData(0);
            let seed = 314159;
            for (let i = 0; i < count; i++) {
                seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
                data[i] = seed / 2147483648 - 1;
            }
        }
        const source = this.context.createBufferSource(), filter = this.context.createBiquadFilter(), gain = this.context.createGain();
        source.buffer = this.noiseBuffer; source.loop = true;
        filter.type = type; filter.frequency.setValueAtTime(frequency, at);
        if (sweep) filter.frequency.exponentialRampToValueAtTime(sweep, at + length * .7);
        this.envelope(gain, at, length, volume, attack);
        source.connect(filter); filter.connect(gain); gain.connect(this.master);
        // Each one starts somewhere else in the second of noise, or a row of them sounds stamped out.
        source.start(at, this.grain = (this.grain + .137) % .8); this.register(source, [filter, gain], at + length);
    }
    // To the speakers, and for tunes and treats to one quiet echo as well. A single repeat:
    // it cannot build up, and it goes with everything else at a stop.
    send(node, wet) {
        node.connect(this.master);
        if (!wet || !this.context.createDelay) return;
        if (!this.echo) {
            this.echo = this.context.createDelay(1); this.echo.delayTime.value = this.stepTime * 1.5;
            this.echo.tail = this.context.createGain(); this.echo.tail.gain.value = .2;
            this.echo.connect(this.echo.tail); this.echo.tail.connect(this.master);
        }
        node.connect(this.echo);
    }

    // --- Pitch: everything with a note in it comes from the trail's own scale ---
    get theme() { return this.themes[this.trackId]; }
    pitch(degree, shift = this.shift) {
        const theme = this.theme, place = degree - 8;
        return theme.home * Math.pow(2, (theme.scale[((place % 7) + 7) % 7] + 12 * Math.floor(place / 7) + shift) / 12);
    }
    // The five notes of the scale that never clash with a chord, counted from where treats begin.
    sweet(index, shift = this.shift) {
        const theme = this.theme, from = theme.sweet.indexOf((theme.sweetFrom - 1) % 7 + 1) + Math.max(-5, Math.min(9, index));
        return this.pitch(theme.sweet[((from % 5) + 5) % 5] + 7 * (1 + Math.floor(from / 5)), shift);
    }
    // Note k of a chord, moved by octaves until it sits at `low` or less than an octave above.
    chord(root, k, low) {
        let f = this.pitch(root + 7 + 2 * k);
        while (f < low) f *= 2; while (f >= low * 2) f /= 2;
        return f;
    }

    // --- Time ---
    // Seconds from the start of a beat (two steps) to a place in it; a swung tune leans on the first half.
    lean(place) { const swing = this.theme.swing; return this.stepTime * (place < 1 ? place * (1 + swing) : 1 + swing + (place - 1) * (1 - swing)); }
    // The next sixteenth of the tune, for sounds that may wait a moment to land in time.
    inTime(now) {
        if (!(this.nextAt > now - .02)) return now;
        const beat = this.nextAt - this.lean(this.step % 2);
        for (let place = -2; place < 4; place += .5) {
            const at = beat + Math.floor(place / 2) * 2 * this.stepTime + this.lean(((place % 2) + 2) % 2);
            if (at >= now - .028) return Math.max(at, now);
        }
        return now;
    }

    update(dt, trackId, sectionIndex = 0, grounded = true, speed = 0, flowPhrase = 0) {
        if (!this.ready() || !Number.isFinite(dt) || dt <= 0) return;
        dt = Math.min(dt, .1); // No burst of overdue sound after a stalled/suspended tab.
        const now = this.context.currentTime, id = this.themes[trackId] ? trackId : 'texas';
        if (this.trackId !== id) { this.stop(); this.trackId = id; this.restAt = this.finaleAt = null; }
        if (!this.playing) { this.playing = true; this.shift = 0; }
        if (this.finaleDue) { this.finaleDue = false; this.finaleAt = sectionIndex; }
        else if (sectionIndex !== this.section && this.section === this.restAt) { this.turn = 'A'; this.turnIn = this.untilHalfBar(); }
        this.section = sectionIndex; this.flow = flowPhrase;
        // Older trails only say whether paws are down, so leaving and landing are noticed here.
        if (grounded !== this.grounded) {
            this.grounded = grounded;
            if (grounded && now - this.landedAt > .1) this.play('land', 900);
            if (!grounded && now - this.leftAt > .1) this.play('leap', 900);
        }
        // The tempo leans after the running speed: a bump makes it sag, Super Paws hurry it.
        const running = speed > 0 ? Math.max(300, Math.min(700, speed)) : 400;
        this.pace = this.pace ? this.pace + (running - this.pace) * Math.min(1, dt * .9) : running;
        this.stepTime = .22 * Math.pow(430 / this.pace, .4) * this.theme.pace / this.rate;
        this.ran += dt;
        if (!(this.nextAt >= now - .03)) { this.nextAt = now + .01; this.barAt = 0; } // starting, or a long frame: carry on from here
        while (this.nextAt < now + SOUND_AHEAD) { this.strike(this.nextAt); this.nextAt += this.stepTime; }
        if (now >= this.ambientAt) { this.limit = SOUND_MUSIC_VOICES; this.breeze(now); this.limit = SOUND_VOICES; this.ambientAt = now + this.theme.air[1]; }
    }
    // Every second clean leap in a row lifts the treats one step.
    get lift() { return Math.min(6, this.clean >> 1); }
    // The step the last treat was sung at. Arcs take turns at three ways up, so that no two in a row are the same.
    get rung() { return this.lift + SOUND_CLIMBS[this.arc % 3][Math.min(4, this.climb)]; }
    get energy() {
        if (this.section === this.restAt) return 0;
        return this.finaleAt !== null && this.section >= this.finaleAt ? 6 : SOUND_ENERGY[Math.min(this.section, SOUND_ENERGY.length - 1)];
    }
    // Steps to the next half bar (a whole one in three-time), where the tune may turn a corner.
    untilHalfBar() { const size = this.theme.bar === 8 ? 4 : 6; return (size - this.step % size) % size; }
    // Plays one step (an eighth note) of the tune and moves on to the next.
    strike(at) {
        const theme = this.theme, size = theme.bar;
        if (this.turn && this.turnIn-- <= 0) { this.half = this.turn; this.step = 0; this.turn = null; }
        const place = this.step % size, bar = Math.floor(this.step / size), root = +theme['chords' + this.half][bar], degree = theme[this.half][this.step];
        const energy = this.energy, down = this.grounded, stumble = at - this.bumpedAt < .55, hush = stumble || this.turn === 'B', beat = at - this.lean(this.step % 2), here = at;
        at = Math.max(at, this.context.currentTime);
        if (place === 0) {
            // On an upright phone the trail runs a little slower than the clock. So does the tune.
            const rate = this.barAt ? this.ran / (here - this.barAt) : 0;
            if (rate > .8 && rate < 1.1) this.rate += (rate - this.rate) * .5;
            this.barAt = here; this.ran = 0;
        }
        this.root = root;
        this.limit = SOUND_MUSIC_VOICES + 4; // tune and bass before what decorates them
        at = Math.max(at, beat + this.lean(this.step % 2)); // a swung second note comes late
        if (energy === 0) { // the water bowl: one slow chord, a note at a time
            if (place % 2 === 0) this.pluck(this.chord(1, [0, 1, 2, 3][place / 2] % 3, place < 6 ? 440 : 880), at, 1.1, .07, theme.wave, true);
        } else {
            const eating = at - this.ateAt < .5, strong = place % (size === 8 ? 4 : 6) === 0 ? 1.12 : 1;
            if (degree && !hush) {
                const volume = (energy < 6 ? .115 + .016 * energy : .225) * theme.level * strong * (eating ? .65 : 1);
                this.pluck(this.pitch(degree), at, theme.ring, volume, theme.wave, true);
                // A second voice once the run is going well: the nearest note of the chord below.
                if (energy >= 5 || this.flow >= 3) for (let k = degree - 2; k > degree - 6; k--)
                    if ([0, 2, 4].includes((((k - root) % 7) + 7) % 7)) { this.pluck(this.pitch(k), at, theme.ring * .8, volume * .5, theme.wave); break; }
                if (energy >= 6) this.pluck(this.pitch(degree - 7), at, theme.ring * .7, volume * .55, theme.wave); // and an octave under it, for the last act
            }
            // The bass runs with the dog. In the air it only marks the bar.
            const low = theme.bass[place];
            if (low !== '.' && this.turn !== 'B' && (down ? energy > 1 || place % 4 === 0 : place === 0))
                this.pluck(this.chord(root, 0, 110) * (low === '8' ? 2 : low === '5' ? 1.5 : 1), at, down ? .42 : .8, down ? .27 : .17, 'bass');
            this.limit = SOUND_MUSIC_VOICES;
            if (theme.strum[place] === 'x' && energy >= 3 && !hush) {
                if (down) for (let k = 0; k < 3; k++) this.note(this.chord(root, k, 330), at + k * .009, .16, .085, 'soft');
                else this.note(this.chord(root, place % 3, 660), at, .3, .05, 'sine', 0, .02); // floating: one soft high note of it
            }
            // Broken chords fill the tune's own gaps.
            if (!degree && (down ? energy >= 4 : energy >= 6) && !eating && !hush) this.pluck(this.chord(root, [0, 2, 1][this.step % 3], 494), at, .26, .06, theme.wave);
            if (down && !stumble) for (const [from, to, drum, lane] of theme.drums) if (energy >= from && energy <= to)
                for (let i = 0; i < 2; i++) if (lane[place * 2 + i] === 'x') this.drum(drum, Math.max(at, beat + this.lean(this.step % 2 + i / 2)), place * 2 + i);
        }
        this.limit = SOUND_VOICES;
        if (++this.step >= size * 8) { this.step = 0; this.half = this.half === 'A' ? 'B' : 'A'; }
    }
    drum(name, at, place) {
        const kit = this.theme.kit;
        if (name === 'low') this.note(kit.low[0], at, .16, .3, 'triangle', kit.low[1], .002);
        if (name === 'tick') this.note(kit.tick[place % 4 === 2 ? 0 : 1], at, .06, .11, 'triangle', 0, .002);
        if (name === 'pat') this.noise(at, kit.pat[1], .24, kit.pat[0]);
        if (name === 'shake') this.noise(at, .045, place % 4 ? .05 : .075, kit.shake, 'highpass');
        if (name === 'clap') { this.noise(at, .1, .26, 1500, 'bandpass'); this.noise(at + .013, .07, .13, 1300, 'bandpass'); }
    }
    // The place itself, far back: wind, surf, a bird.
    breeze(now) {
        const [colour] = this.theme.air;
        if (this.trackId === 'coast') this.noise(now, 2.6, .085, 380, 'lowpass', 1000, 1.1);
        else this.noise(now, 2.4, .04, colour, 'lowpass', 0, .9);
        if (this.trackId === 'forest') [0, .11, .3].forEach((wait, i) => this.note([2350, 2790, 2500][i], now + .8 + wait, .09, .018, 'sine', [2790, 2500, 2790][i], .015));
    }

    play(name, value = 1) {
        if (!this.ready()) return;
        this.limit = SOUND_VOICES;
        SOUNDS[name]?.(this, this.context.currentTime, value);
    }
}

// One function a moment. `a` is the audio above and `now` the clock to write against.
const SOUNDS = {
    // The press: paws dig in. The leap itself comes when they leave the ground.
    jump(a, now) { const [colour] = SOUND_GROUNDS[a.theme.ground]; a.noise(now, .15, .15, colour * .8, 'lowpass', colour * 1.3, .025); },
    // A press on a ramp, held for the lip: it leans on the note before home, and the kick answers.
    ready(a, now) {
        a.note(a.pitch(5), now, .5, .09, 'soft', a.pitch(7), .16);
        a.note(a.pitch(12), now, .5, .05, 'sine', a.pitch(14), .2);
    },
    kick(a, now) {
        a.noise(now, .4, .13, 500, 'bandpass', 2300, .05);
        a.note(a.chord(a.root, 0, 110), now, .3, .22, 'bass');
        for (let i = 0; i < 5; i++) a.pluck(a.sweet(a.lift + i - 2), now + i * .055, .42, .13, 'bell', i === 4);
    },
    // Paws leave the ground. Nothing pushed off if the ground simply ended.
    leap(a, now, speed) {
        a.leftAt = now;
        const push = Math.min(1.3, (Number(speed) || 0) / 960), [colour, length, loud] = SOUND_GROUNDS[a.theme.ground];
        a.noise(now, .07, loud * (.25 + .3 * push), colour);
        if (push > .3) { a.noise(now, .28, .11 * push, 600, 'bandpass', 1700, .05); a.note(a.pitch(5), now, .2, .06 * push, 'soft', a.pitch(8), .02); }
    },
    // Paws come down, on whatever this trail is made of. From a height it is lower, longer and
    // louder, with a second pat as the hind legs follow.
    land(a, now, speed) {
        a.landedAt = now;
        const heavy = Math.max(0, Math.min(1, ((Number(speed) || 900) - 480) / 860)), [colour, length, loud, knock] = SOUND_GROUNDS[a.theme.ground];
        a.noise(now, length * (.7 + heavy * 1.1), loud * (.6 + 1.5 * heavy), colour * (1.15 - .35 * heavy));
        a.note(knock * (1.15 - .3 * heavy), now, .1 + .12 * heavy, .1 + .16 * heavy, 'triangle', knock * (.6 - .15 * heavy), .002);
        if (heavy > .25) a.note(a.chord(a.root, 0, 110), now, .34, .06 + .08 * heavy, 'bass');
        if (heavy > .7) { a.noise(now + .075, length * 1.3, loud * .6, colour * .7); a.note(knock * .7, now + .075, .14, .14, 'triangle', knock * .4, .002); }
    },
    // A treat: the next note up the trail's scale, in time with the tune.
    treat(a, now) {
        if (now - a.ateAt > .45) { a.climb = 0; a.arc++; } else a.climb++;
        a.ateAt = now;
        const at = a.sungAt = a.inTime(now), step = a.rung;
        const volume = a.energy ? .125 + .004 * a.lift : .095; // softly at the bowl
        a.note(a.sweet(step), at, .4, volume, 'bell', 0, .003, true);
        if (a.lift >= 3) a.note(a.sweet(step - 5), at, .28, volume * .45, 'soft');
    },
    // Two things sound like flow. In the same moment as a treat it was the last of an arc, and
    // that note opens into a chord. Otherwise something was cleared without a touch, and the
    // next arc starts a step higher: a small echo of that step says so.
    flow(a, now) {
        if (now - a.ateAt < .004) {
            const step = a.rung;
            a.note(a.sweet(step - 2), a.sungAt, .5, .1, 'bell', 0, .003);
            a.note(a.sweet(step + 2), a.sungAt + a.stepTime / 2, .5, .09, 'bell', 0, .003, true);
            return;
        }
        a.clean++;
        a.note(a.sweet(a.lift - 5), a.inTime(now), .3, .055, 'soft', 0, .01);
    },
    // Paws just brushed the top of it: a rattle and a grin.
    whisker(a, now, run) {
        const step = 2 + Math.min(6, Number(run) || 0);
        a.noise(now, .035, .12, 2300, 'bandpass'); a.noise(now + .05, .03, .08, 2700, 'bandpass');
        a.note(a.sweet(step), now + .03, .12, .08, 'bell'); a.note(a.sweet(step + 2), now + .1, .3, .1, 'bell', 0, .004, true);
    },
    // Many in a row: a run up the trail's own scale that ends on two notes together.
    streak(a, now, run) {
        const top = run >= 20 ? 6 : run >= 10 ? 5 : 4;
        for (let i = 0; i < top; i++) a.note(a.sweet(i), now + i * .055, .16, .07 + .012 * i, 'bell');
        a.note(a.sweet(top), now + top * .055, .5, .13, 'bell', 0, .004, true); a.note(a.sweet(top + 2), now + top * .055, .5, .09, 'bell', 0, .004, true);
    },
    // A crystal comes up out of the ground. One after another in a row, each starts higher.
    rise(a, now) {
        a.row = now - a.roseAt > 2.35 ? 0 : a.row + 1; a.roseAt = now;
        const at = a.inTime(now), half = a.stepTime / 2;
        for (let i = 0; i < 3; i++) a.note(a.sweet(a.row * 2 + i), at + i * half, .5, .05 + .03 * i, 'glass', 0, .006, i === 2);
        a.noise(now, .3, .05, 500, 'bandpass', 1500, .12);
    },
    splash(a, now) {
        a.noise(now, .42, .24, 2600, 'lowpass', 500, .008); a.noise(now + .05, .3, .1, 1500, 'bandpass', 2600, .06);
        [330, 470, 610].forEach((f, i) => a.note(f, now + .08 + i * .07, .08, .08, 'sine', f * 1.6, .006));
        SOUNDS.stumble(a, now);
    },
    rustle(a, now) {
        for (let i = 0; i < 5; i++) a.noise(now + i * .045, .07, .14 - i * .015, 2100 + (i % 2) * 900, 'bandpass', 0, .012);
        a.note(210, now, .12, .12, 'triangle', 150);
        SOUNDS.stumble(a, now);
    },
    // Running into something: what it is made of, then the tune trips and picks itself up.
    hit(a, now, type) {
        SOUNDS.matter(a, now, SOUND_MATTER[type] || 'timber', 1);
        a.note(190, now, .16, .2, 'triangle', 90, .002);
        // With no tune running this was the last heart: a small falling phrase that ends open.
        if (!a.playing) [12, 10, 9, 12].forEach((degree, i) => a.pluck(a.pitch(degree - 7 * (i === 3)), now + .22 + i * .2, .7, .13, a.theme.wave, true));
        else SOUNDS.stumble(a, now);
    },
    // What was won by clean leaps is only half lost, and the notes step down kindly.
    stumble(a, now) {
        if (now - a.bumpedAt > .3) [2, 0].forEach((step, i) => a.note(a.sweet(a.lift + step - 5), now + .14 + i * .15, .32, .085, 'soft', 0, .012));
        a.clean >>= 1; a.bumpedAt = now;
    },
    matter(a, now, matter, size) {
        switch (matter) {
        case 'snow': a.noise(now, .3, .24 * size, 1500, 'lowpass', 700, .012); a.note(170, now, .1, .1, 'sine', 110); break;
        case 'dry': a.noise(now, .1, .2 * size, 2300, 'bandpass'); a.noise(now + .06, .16, .13 * size, 1700, 'bandpass'); a.note(200, now, .09, .1, 'triangle', 140); break;
        case 'glass': a.noise(now, .06, .1 * size, 2600, 'bandpass'); [0, 2, 4].forEach((step, i) => a.note(a.sweet(step), now + i * .03, .32, .075 * size, 'glass')); break;
        case 'stone': a.noise(now, .16, .2 * size, 1300); a.note(150, now, .13, .16, 'triangle', 90); a.note(320, now + .05, .07, .08, 'triangle', 260); break;
        case 'shell': [1050, 820, 980].forEach((f, i) => a.note(f, now + i * .055, .05, .1 * size, 'triangle', 0, .002)); a.noise(now, .06, .08, 2400, 'bandpass'); break;
        case 'water': a.noise(now, .34, .24 * size, 1100, 'lowpass', 500, .02); a.note(210, now, .1, .07, 'sine', 330); break;
        case 'metal': a.noise(now, .13, .16 * size, 1750); a.note(220, now, .15, .1, 'triangle'); a.note(640, now + .035, .2, .06); break;
        default: a.noise(now, .1, .17 * size, 1200); a.note(265, now, .09, .16, 'triangle', 220, .002); a.note(355, now + .035, .08, .1, 'triangle', 300, .002);
        }
    },
    break(a, now, type) {
        if (now - a.brokeAt < .075) return;
        a.brokeAt = now; SOUNDS.matter(a, now, SOUND_MATTER[type] || 'timber', 1.15);
    },
    // Super Paws going through things, one after another: each smash is a step up the chord.
    stampede(a, now) {
        a.combo = now - a.smashedAt < 2.2 ? Math.min(7, a.combo + 1) : 0; a.smashedAt = now;
        const at = a.inTime(now);
        a.note(170, now, .2, .2, 'triangle', 75, .002);
        [0, 2].forEach((step, i) => a.pluck(a.sweet(a.combo + step), at + i * .02, .4, .11, a.theme.wave, i === 1));
    },
    // A drink at the bowl: small drops of water, then the tune's home chord as the heart comes back.
    drink(a, now) {
        a.restAt = a.section;
        [430, 520, 450, 560].forEach((f, i) => { a.note(f, now + .05 + i * .17, .075, .1, 'sine', f * 1.55, .008); a.noise(now + .05 + i * .17, .05, .035, 1800, 'bandpass'); });
        [0, 2, 3, 5].forEach((step, i) => a.note(a.sweet(step), now + .72 + i * .11, .9, .07, 'bell', 0, .02, i === 3));
    },
    power(a, now) {
        const at = a.inTime(now), half = a.stepTime / 2;
        [0, 2, 3, 5, 7].forEach((step, i) => a.pluck(a.sweet(step), at + i * half * .75, .5, .14, i % 2 ? 'bell' : a.theme.wave, i === 4));
        a.noise(now, .5, .05, 1200, 'bandpass', 4200, .2);
    },
    // Super Paws running out.
    expire(a, now) { [4, 2, 0].forEach((step, i) => a.note(a.sweet(step), a.inTime(now) + i * a.stepTime, .34, .11, 'soft', 0, .01)); },
    spring(a, now) {
        if (now - a.movedAt < .25) return;
        a.movedAt = now;
        a.note(170, now, .34, .2, 'triangle', 540, .004); a.note(a.pitch(8), now + .07, .3, .09, 'soft', a.pitch(12), .02);
    },
    // The last act: the tune holds its breath for a run up the scale and a roll of drums, and
    // everything comes in on the other side, a tone higher if the run has been a clean one.
    finale(a, now) {
        const steps = a.untilHalfBar() || (a.theme.bar === 8 ? 4 : 6), from = a.nextAt > now - .02 ? a.nextAt : now, count = Math.min(8, steps * 2);
        a.finaleDue = true; a.turn = 'B'; a.turnIn = steps; a.shift = a.lift >= 4 ? 2 : 0;
        for (let i = 0; i < count; i++) {
            const at = Math.max(now, from + (steps * 2 - count + i) * a.stepTime / 2);
            a.note(a.sweet(i), at, .24, .06 + .014 * i, 'bell');
            if (i % 2 === 0) a.noise(at, .06, .08 + .02 * i, 1700, 'bandpass');
        }
    },
    // Home: the trail's own closing phrase and a big chord.
    finish(a, now) {
        a.stop();
        const theme = a.theme, step = .2, end = now + theme.finish.length * step;
        theme.finish.forEach((degree, i) => {
            if (!degree) return;
            a.pluck(a.pitch(degree), now + i * step, .6, .17, theme.wave, true); a.pluck(a.pitch(degree - 7), now + i * step, .4, .07, theme.wave);
        });
        a.note(a.chord(theme.lastChord, 0, 110), now, .5, .2, 'bass'); a.noise(now, .12, .16, 1500, 'bandpass');
        a.pluck(a.pitch(theme.last), end, 1.5, .17, theme.wave, true);
        for (let k = 0; k < 3; k++) a.pluck(a.chord(theme.lastChord, k, 330), end + k * .012, 1.4, .08, theme.wave);
        a.note(a.chord(theme.lastChord, 0, 110), end, 1.3, .18, 'bass'); a.note(230, end, .18, .16, 'triangle', 90, .002);
        a.noise(end, .12, .17, 1500, 'bandpass'); a.noise(end, .9, .045, 5200, 'highpass', 0, .01);
        [2, 3, 5, 7].forEach((at, i) => a.note(a.sweet(at), end + .16 + i * .1, .7, .065, 'bell'));
    },
    // The tape gives way: a soft snap and a ribbon of air.
    tape(a, now) { a.noise(now, .05, .16, 2600, 'bandpass', 1500, .002); a.noise(now + .03, .42, .07, 1500, 'bandpass', 3800, .05); },
    // The two dogs meet: a little question from one and an answer from the other.
    greet(a, now) { [[0, 3], [.2, 5], [.5, 4], [.66, 7]].forEach(([wait, step], i) => a.pluck(a.sweet(step), now + wait, .3, .1, i < 2 ? 'soft' : 'bell')); },
    // Things that move by themselves on the older trails.
    piston(a, now) { if (now - a.movedAt < .25) return; a.movedAt = now; a.noise(now, .2, .13, 750); a.note(150, now, .15, .09, 'triangle', 100); },
    eruption(a, now) { if (now - a.movedAt < .25) return; a.movedAt = now; a.noise(now, .32, .14, 420, 'lowpass', 900, .06); a.note(130, now, .3, .1, 'triangle', 90); },
    surf(a, now) { if (now - a.movedAt < .25) return; a.movedAt = now; a.noise(now, .55, .15, 500, 'lowpass', 1100, .15); },
    avalanche(a, now) { if (now - a.movedAt < .25) return; a.movedAt = now; a.noise(now, .45, .14, 1500, 'lowpass', 700, .1); }
};
if (typeof module !== 'undefined') module.exports = { TRAIL_TUNES, GameAudio };
