# Barkour Next — The Great Pawventure

A local, one-button dog adventure starring Buddy and Neet. The release candidate pairs one predictable full leap with forgiving Explorer, a calm interface and five open destinations, with original dog animation, marked automatic springs, optional section practice and finish-photo keepsakes. No build step or account required.

## Play

```sh
python3 -m http.server 8000
```

Open [Barkour](http://localhost:8000/). `index.html` also supports direct-file play. Runtime assets are local. Adventure does not contact the legacy account service.

Runs take **about a minute of active play**, depending on trail, difficulty, pickups and portrait pacing. Countdown and pauses are additional. Courses repeat deterministically within the same version, difficulty and input history. The course clock stops while paused or when the tab loses focus.

## Controls and access

- **Press Space, Up, or the playfield once:** the existing full leap starts immediately. Holding changes neither height nor repetition. Another deliberate press within 160 ms before landing buffers the next full leap. Keyboard, pointer and touch share this policy.
- Every new full run, retry and practice uses fixed leaps. The old saved control preference remains stored but cannot restore variable jumping. Historical fixed and tap/hold records/photos stay separate and readable.
- **Escape / P / Pause:** pause or resume. Tab and Shift+Tab navigate menus; dialogs keep keyboard focus inside their actions.
- **Sound on/off / M:** optional original synthesized music, ambience and terrain sounds. Audio starts after a gesture and stops during pause.
- **Full screen:** optional where the browser supports it. Landscape is useful but never required.
- **Options:** choose Explorer (bumps never end the run), Adventurer (three hearts), or Trailblazer (two hearts). Sound and effects preferences are here too; saved choices are respected.
- **Fewer effects:** removes particles and reduces scenery detail. System reduced motion also freezes decorative parallax, weather and menu poses; moving gameplay hazards keep their necessary motion.

Portrait uses a closer camera and 90% simulation pace. A **silhouette preview with approximate arrival time** warns about hazards before they enter the close view. This preview is part of the portrait control design; the close view alone does not provide the full warning window. Pause targets are at least 44 CSS pixels and gameplay text is at least 12 CSS pixels at tested phone sizes. Browser zoom remains available.

## Five trail identities

Texas has ten authored beats; the other destinations have seven. Familiar leaps, quiet stretches, each destination’s signature encounters, Super Paws and the finish arch supply the journey.

| Destination | What changes the play |
|---|---|
| Texas Suntrail | Tumbleweeds roll toward the dog within a marked approach, then a pipeline spring launches the dog onto two elevated runs with a real leapable gap and high reward line. |
| Alpine Dash | Rolling snowballs plus a blue launch surface that automatically lifts grounded paws toward a summit rosette. |
| Pacific Coast | Crabs patrol a marked patch of sand. Clear the patrol area rather than aiming at one static position. |
| Mosswood Trail | A green chevron spring pad launches grounded paws over a log toward the canopy prize. Jumping before the pad bypasses the launch. |
| Ember Ridge | Crystals alternate solid and harmless phases. A returning warning precedes solidity; jumping is always a valid safe response. |

Gravity is shared by every destination. Launch surfaces apply a visible, explicit impulse. Texas includes real elevated pipeline support and a recoverable gap; every other illustrated route remains honest about the shared ground collision model. Adventurer and Trailblazer are optional three/two-heart challenges; Explorer continues through bumps. The active v3 layouts use the same authored encounter geometry across dogs. All courses remain open.

## Powers and teaching

Each active v3 trail has one **Super Paws** pickup: stay grounded to collect six seconds of protection and an eased 20% speed boost, then run through the marked obstacles. A warning precedes expiration. The obstacles remain clearable with ordinary leaps if the pickup is missed. Shield/magnet support remains for older content, but current courses do not spawn them; the current interface teaches only Super Paws.

Texas’s first two fences teach the same leap at different heights. Both retain forgiving contacts with no heart cost. Every trail gives a brief cue before its first encounter and retires introductory guidance after that encounter resolves, including launches and bypasses. Timing advice distinguishes no jump, late takeoff and landing contact; it never asks for a longer hold.

After a diagnosed later failure, **Practice this section** replays that encounter with the same full leap. Practice saves no stars, scores, records, rosettes or finish photos. **Start full trail** returns to a clean run. Explorer never ends through collision damage. Its 1.6-second recovery protection, timing feedback and miss count remain meaningful; a later deliberate leap responds normally.

Clean clears and completed treat phrases build **Flow**, a passive expression of rhythm. Flow adds internal score and restrained audio feedback but never gates a trail, pet, star or photo; it eases down after inactivity and resets its active phrase after damage. Sound-off and reduced-motion play retain essential text and gameplay cues.

## Stars, souvenirs and records

Earn a star for each:

1. Finish the trail.
2. Collect at least 60% of **all available treats**, including bonus treats.
3. Finish without a damaging bump. Explorer bumps count even though hearts do not deplete. Spending a historical shield does not count as damage.

Bring home all **three rosettes in one completed run** to earn the destination's named souvenir. Optional reward lines and encounter prizes remain in their existing positions. Missing a rosette never prevents normal completion or three stars.

Treats build a multiplier up to ×3: every five consecutive collected treats raises the multiplier by one. Missing a main-trail treat, taking a damaging bump, or going 3.8 seconds without a treat resets it. Missing optional bonus treats or rosettes does not reset it. Finish, obstacle clear, smash and rosette points are separate.

Arrival is a dog, a destination and **Go**. During play, progress and a quiet treat count share space with essential warnings and the active power. Heart counters appear only in the challenge presets. Flow, scores and awards stay behind optional **Run details** and records. A finish celebrates the selected dog without assigning missing-rosette homework.

**Next adventure** visits the next destination and wraps from Ember to Texas. **Run again** repeats the same adventure; **Choose a trail** returns to the open selection screen. Stars, times, score, rosettes, bumps and compatible section comparisons are optional details.

New results use `barkour_adventure_records_v4` with explicit `explorer-recovery-v1` or `heart-challenge-v1` rules, fixed input, current v3 course layout and common pet capability. Comparisons require the same known contract, trail, difficulty and control. Original v1/v2/v3 records remain unchanged in independent archives, including historical tap/hold categories. No old stars are recomputed or compared with v4 results. V4 incompatible replacement requires a successful archive write first; blocked storage never prevents play.

Course geometry remains `*-v3-elevation-1`. The source-level historical `legacyRules` option is retained solely for deterministic fixture playback; it is not a player control mode. Storage's historical `getRecords(2/3)` API is preserved; new results use the explicit `getV4Records()` reader and strict `recordsComparable()` helper. No adventure cloud sync exists; preserved account/leaderboard code is not loaded.

## Finish photo album

Crossing the finish automatically captures only the selected dog's exact animation frame and height, including a jump, with the trail, active finish time (minutes:seconds), difficulty and date. A spring-loaded photo platform launches grounded paws; an ordinary leap can bypass it. The approach cue names the arch and automatic photo without asking for a manual jump. Grounded and airborne photos are both valid. The live finish and postcard share the same overhead **GOOD DOG** race arch, break-through tape, flags and checked ground stripe; the title stays clear behind the frozen runner. Results show the keepsake and a **Save photo** button for a 1200×1000 PNG.

Open **Trail records → Finish photo album** to revisit current v4, previous v3/v2 and classic v1 memories in independent buckets, so 24 current photos cannot hide older versions. Export feedback says that a download was requested, not that the browser saved it to disk. The album stores small pose metadata, separate from scores; download favorites for permanent copies. If a stored pet asset is no longer available, the original pet label remains visible and fallback art is explicitly marked as archived. Private/blocked storage still allows completion and downloading the current finish even when the run or photo cannot be saved. These are illustrated postcards using your actual crossing pose, not replacement animations or full-screen screenshots.

## Art and runtime

- Original character packs, uniform scale, authored frame order/timing and common paw pivot are preserved. Physics owns the jump arc.
- Full leap: −960 px/s, gravity 1650 px/s², approximately 279px high / 1.16s airborne. Release duration has no effect in new runs. Input buffers for 160ms before landing; holding does not repeat.
- Automatic launch: −1120 px/s on powder/chevron springs; −840 px/s on pipeline/photo springs. Grounded contact triggers them; an ordinary leap can bypass them. Release cannot shorten them. There is no special finish input rule.
- Fixed 120Hz simulation, capped stalled frames and interpolated character rendering.
- Quiet procedural scenery restores the earlier visual balance: simple themed silhouettes, soft colors and a clear foreground. Detailed painted panoramas are retained in `assets/scenery/` as archived artwork and are no longer loaded by the game.
- Character atlases total 22MiB decoded: original 256px run/jump exports plus 512px idle sheets. Uniform backing-canvas scaling follows the displayed aspect ratio; browser/GPU copies are additional. See [art notes](evidence/ART_NOTES.md) and [audio notes](evidence/AUDIO_NOTES.md).


## Development and verification

```sh
node --test tests/*.test.cjs
python3 scripts/version-assets.py
```

Run the second command after changing runtime JS/CSS; it updates content-hashed asset URLs to avoid stale browser mixes. It does not bundle or deploy anything.

| File | Responsibility |
|---|---|
| `js/config.js` | Physics, difficulty, powers and camera/preview settings |
| `js/tracks.js` | Versioned authored sections, obstacle motion and launch surfaces |
| `js/game.js` | Simulation, collection, damage, scoring and rendering |
| `js/character.js` | Preserved character animation, jumping and body bounds |
| `js/art.js`, `js/background.js` | Foreground drawing, scenery and effects |
| `js/input.js`, `js/game-ui.js` | Controls, onboarding, HUD, dialogs and records |
| `js/finish-photo.js` | Frozen finish poses, illustrated cards and PNG export |
| `js/storage.js`, `js/audio.js` | Safe local persistence and procedural sound |
| `tests/game.test.cjs`, `tests/audio.test.cjs` | Simulation, mastery, recovery, compatibility and audio regressions |
| `tests/browser-scenarios.js` | Development-only deterministic visual/input harness; never loaded by the game |

Character regeneration remains `python3 scripts/prepare-characters.py`; source packs remain in `new-assets/`.

Release-candidate decisions, source hashes, screenshots, exported PNG and the complete bounded validation matrix are recorded in [RELEASE_CANDIDATE_REPORT.md](evidence/gameplay-research/RELEASE_CANDIDATE_REPORT.md). [RELEASE_CANDIDATE_STATUS.md](evidence/gameplay-research/RELEASE_CANDIDATE_STATUS.md) tracks remaining work. Earlier Stage A and gameplay research reports remain dated history.

Automated simulation and browser emulation establish bounded mechanical and rendering properties. Physical-device touch/audio/performance, screen-reader playability, enjoyment and voluntary replay still require hands-on judgment. No deployment, engine migration, accounts, unlocks or extra mechanics are part of this release candidate.
