# Procedural audio pass

## Implemented

All audio in `js/audio.js` is original synthesis written for this game. There are no external recordings, licensed clips, downloads, audio timers, or additional asset requests.

- Shared 32-step pentatonic identity with statement, answer, and rests. Texas uses a warm triangle pluck; Alpine a higher, longer bell; Coast a soft rounded voice; Mosswood a low short pluck; Ember a low, sustained bell.
- Quiet filtered environmental texture: dry air, alpine air, recurring coastal wash, woodland air with small bird-like tones, low ridge wind. These are deliberately abstract synthesized textures.
- Grounded distance schedules paw contacts; airborne-to-grounded transitions trigger a stronger landing. Filter cutoff and contact pitch distinguish the five terrains.
- Material break families: brittle crystal/stone, soft powder, and woody impacts.
- Related ascending power motif, descending expiration warning, finale call, stronger final-section harmony, and a resolving finish phrase.

## Runtime integration

- `unlock()` must be called from a player gesture (existing start/resume/sound controls).
- `update(dt, trackId, sectionIndex, grounded, speed)` is called only during active simulation. `speed` is world pixels per second. Sections 5 and 6 provide the musical rise.
- `play('break', obstacle.type)` selects the material cue; numeric old arguments still fall back safely.
- `play('expire')` signals the warning before Super Paws expires; `play('finale')` marks finale entry.
- `pause()` stops pending and active sources, resets clocks, and suspends the context; `unlock()` resumes from a gesture. `stop()` clears sources and clocks without suspending, suitable for reset/course transitions. `play('finish')` clears the running score before the resolving phrase.
- Muting stops already scheduled notes and suspends the context immediately. Unmuting starts again from a gesture. Muted updates do not accumulate musical debt.

## Resource and safety constraints

One lazily generated mono one-second noise buffer is reused: approximately 188 KiB at 48 kHz. A maximum of 24 simultaneous/scheduled voices limits nodes. Each node disconnects on completion. Simulation owns scheduling; there are no intervals, recurring timeouts, or perpetual ambient sources. Stalled updates clamp to 100 ms and schedule at most one score step rather than catching up with a burst. The music is intentionally quieter than important pickup and expiration cues; actual mix balance needs listening validation.

## Validation performed

- `node --check js/audio.js`: passed.
- Node VM with an instrumented Web Audio mock: passed 450 simulated seconds across all five themes, jumping/landing, frequent treats and breaks, late-section/expiration cues, and repeated pause/resume cycles. Peak tracked voices: 10 (cap 24).
- Assertions verified no AudioContext before unlock; zero sources after pause/stop; no new sources while paused or muted; unmute resumes; a 20-second stalled update does not schedule an overdue note burst.

## Evidence limits

These are code/scheduling checks, not listening tests or real browser AudioContext performance measurements. No audio was auditioned by this agent, and no claim about perceived musical quality or device loudness is made. Listen in the browser on speakers and headphones, compare all five terrain cues, check repeated pause/mute transitions, and confirm expiration remains recognizable during a smash sequence before accepting the mix. Sound-off visual communication remains required in the game.
