# Barkour: next agent implementation brief

You are taking over Barkour as a senior game designer, gameplay engineer, and art director. Your assignment is to implement and refine **all five priorities in the independent review**, creating a substantially more exciting, visually coherent, and replayable game. Work in `/Users/sagar/repo/barkour`.

The owner wants exceptional graphics and engaging gameplay with the ambition of a chart-topping game. Treat that ambition as a quality standard, not a market outcome you can promise. Deliver working improvements, not just a roadmap or another review.

## 1. Read these references before making changes

### Product intent and assessment

1. **Primary improvement specification:** [GAME_REVIEW.md](/Users/sagar/repo/barkour/GAME_REVIEW.md). Read the entire document, including evidence limits, all five priorities, the proposed Texas showcase, and validation recommendations.
2. **Current mechanics and operating instructions:** [README.md](/Users/sagar/repo/barkour/README.md).
3. **Existing design rationale and balancing constraints:** [GAME_DESIGN.md](/Users/sagar/repo/barkour/GAME_DESIGN.md).
4. Read any applicable `AGENTS.md` instructions discovered in the workspace or its parents.

This brief specifies the requested outcome. The review supplies the improvement agenda. Current code establishes actual behavior; design notes explain intent. Older PRD, configuration, and mobile-control documents describe earlier versions and should not silently override these sources.

### Implementation map

- [index.html](/Users/sagar/repo/barkour/index.html) and [css/style.css](/Users/sagar/repo/barkour/css/style.css): application shell, menus, responsive framing, overlays, and accessibility.
- [js/game.js](/Users/sagar/repo/barkour/js/game.js): simulation, game states, powers, health, effects, scoring, and course completion.
- [js/tracks.js](/Users/sagar/repo/barkour/js/tracks.js): destinations, obstacle definitions, deterministic course generation, and pickup placement.
- [js/config.js](/Users/sagar/repo/barkour/js/config.js): physics, difficulty, and power settings.
- [js/character.js](/Users/sagar/repo/barkour/js/character.js) and [js/collision.js](/Users/sagar/repo/barkour/js/collision.js): animation, jump motion, body bounds, and collisions.
- [js/art.js](/Users/sagar/repo/barkour/js/art.js) and [js/background.js](/Users/sagar/repo/barkour/js/background.js): obstacle illustration, scenery, and parallax.
- [js/game-ui.js](/Users/sagar/repo/barkour/js/game-ui.js) and [js/input.js](/Users/sagar/repo/barkour/js/input.js): menus, HUD, results, records, and controls.
- [js/audio.js](/Users/sagar/repo/barkour/js/audio.js): existing synthesized event sounds.
- [js/storage.js](/Users/sagar/repo/barkour/js/storage.js): local progress and record persistence.
- [js/auth.js](/Users/sagar/repo/barkour/js/auth.js) and [js/ui-controller.js](/Users/sagar/repo/barkour/js/ui-controller.js): legacy account/leaderboard integration. Adventure records currently do not sync through that backend.
- [tests/game.test.cjs](/Users/sagar/repo/barkour/tests/game.test.cjs): existing regression suite and automated course runner.

### Character assets and their contracts

- [Neet integration guide](/Users/sagar/repo/barkour/new-assets/neet/INTEGRATION.md) and [animation manifest](/Users/sagar/repo/barkour/new-assets/neet/neet.animations.json).
- [Buddy integration guide](/Users/sagar/repo/barkour/new-assets/buddy/INTEGRATION.md) and [animation manifest](/Users/sagar/repo/barkour/new-assets/buddy/buddy.animations.json).
- Runtime sheets: [assets/characters](/Users/sagar/repo/barkour/assets/characters).
- Generated definitions: [js/character-assets.js](/Users/sagar/repo/barkour/js/character-assets.js).
- Reproducible export script: [scripts/prepare-characters.py](/Users/sagar/repo/barkour/scripts/prepare-characters.py).

Preserve the dogs’ identities and useful animation work. Respect the common paw pivot, uniform frame scale, exported playback order, authored timings, and physics-owned jump arc. Do not resize individual frames to opaque bounds or reorder sheets using source-generation indices.

## 2. Establish a baseline and preserve existing work

Inspect the current working tree before editing. This workspace contains substantial uncommitted and untracked implementation work, including the new character assets. Preserve it; do not reset the repository, discard changes, or recreate the old game from the Git baseline.

Run the existing tests:

```sh
cd /Users/sagar/repo/barkour
node --test tests/game.test.cjs
```

The review reported 12 passing tests, including all 30 track/dog/difficulty combinations. Verify the current state rather than assuming that report still holds.

Inspect the live game at [http://localhost:8000/](http://localhost:8000/). If no server is running, start a local static server from the repository. Capture a useful baseline: representative gameplay/menu frames, input behavior, course rhythm, first-obstacle readability, loading behavior, and browser performance where measurable.

Maintain a recommendation tracker, mapping every review priority to implementation tasks, validation evidence, and status. Do not let a good-looking menu or one successful test stand in for completing the review.

## 3. Implement the five priorities

### A. Distinct course design, pacing, and memorable moments

Replace the repeated single-obstacle cadence and identical treat arcs with authored sections and reusable challenge patterns. Give courses an introduction, variations, combinations, a release of tension, and a recognizable finale. Preserve deterministic replay and fair warning/recovery windows.

Prototype Texas first: a clearly telegraphed rolling tumbleweed, an optional reward choice, contrasting challenge rhythms, and a deliberate Super Paws smash sequence. Treat the review’s proposed mechanics as design hypotheses: prototype, test, and improve them rather than implementing them blindly.

After Texas meets its quality gates, carry the proven approach across **all five existing destinations**. Each needs a mechanically meaningful identity, not only different colors and obstacle art. Consider the review’s snowball/launch-point, crab/wave, mushroom/log-route, and crystal-phase proposals. Choose coherent, readable mechanics that fit the control scheme.

Any platform, gap, moving hazard, launch surface, or alternate-height route must have real simulation and collision support. Decoration must not imply gameplay that does not exist. Keep gravity consistent unless a special surface clearly teaches a different behavior.

### B. Coherent graphics, animation, audio, and physical presence

Keep Buddy and Neet as the visual and emotional center. Establish an in-game Texas art target showing the actual camera, dog, hazards, ground, pickups, and HUD together. Match lighting direction, texture richness, edge softness, environmental color, and contact shadows. Preserve immediate hazard recognition and quiet distant layers.

Use the appropriate available art tools and skills when creating assets. Produce runtime-ready assets with documented origin, transparency/scale requirements, and sensible loading and memory budgets. Avoid unnecessary engine rewrites or visual effects that obscure play.

Add terrain-specific footfalls/landing effects and obstacle-specific break feedback. Develop a musical identity, restrained environmental audio, and coordinated power-up/finale cues. Support mute, user-gesture audio start, and safe pause/resume. Audition audio when possible; code inspection alone is not an audio-quality check.

Extend the coherent treatment to all five destinations after validating Texas. Improve gameplay camera composition without sacrificing obstacle warning time.

### C. Skill expression and purposeful power-ups

Prototype low-hop/full-leap control, such as tap versus hold, and pair it with meaningful reward choices. Preserve generous full-jump clearance, buffered input, responsive touch, and an assisted fixed-jump/no-hold alternative. If the prototype proves less usable, refine or replace it with another equally clear source of player choice and document the evidence.

Develop the existing shield, magnet, and Super Paws before proliferating powers:

- Shield: protection plus an optional, understandable risk/reward opportunity.
- Magnet: treat arrangements that make its advantage obvious.
- Super Paws: a taught, satisfying smash section with an expiration cue and safe exit.

Keep activation simple. Powers should temporarily change the player’s plan, not merely toggle a timer. Test ordinary, assisted, powered, expiration, and recovery paths. Adjust difficulty through richer challenges and fair skill demands, not just faster scrolling.

### D. Mobile, onboarding, and accessibility

Design readable gameplay in portrait and landscape, including camera framing, minimum warning time, touch surface, HUD, power timers, and pause access. A responsive menu is insufficient. Offer a useful landscape/fullscreen path without making orientation mandatory.

Teach the first jump and first power through forgiving interactive encounters. Keep instructions visible when needed. Replace blanket “jump earlier” advice with feedback grounded in what actually went wrong, or use honest neutral guidance when the cause is uncertain.

Check keyboard-only navigation, overlay focus management, visible focus, readable contrast and text, user scaling, sound-off comprehension, and a no-hold alternative. Apply reduced-motion behavior consistently across gameplay effects, weather, parallax, menus, and landing dust.

### E. Mastery and meaningful replay

Preserve approachable three-star goals and keep the five base destinations open. Add a focused mastery layer: a special collectible, perfect sequence, optional challenge route, or comparable goal with a clear next-attempt invitation.

Show goals before play and meaningful progress afterward. Distinguish difficulty records visibly. Results should recognize three-star completion rather than still telling a player to earn three stars. Define combo rules clearly, including the effect of missed treats.

Make route/boost choices meaningful before emphasizing time trials in a largely automatic-speed runner. Evaluate personal ghosts or section comparisons once deterministic replay and course versioning can support them reliably; implement the replay feature that best helps players improve.

Use modest thematic rewards such as souvenirs or cosmetics. Defer daily chores, currencies, and large catalogs unless actual playtesting supports them. Make account/login purpose honest; do not imply adventure cloud sync exists. Preserve or migrate local records safely when course/scoring rules change, and avoid comparing incompatible versions.

## 4. Work iteratively, with explicit quality gates

Use this loop throughout the task:

1. **Identify:** State the player problem and the evidence behind it.
2. **Prototype:** Implement the smallest playable change that can test the idea.
3. **Validate:** Run relevant simulation tests, exercise real browser controls, inspect visuals/motion, and measure performance where possible.
4. **Critique:** Look for regressions, unclear cues, repetition, unfair failures, and mismatched art. Record observed findings separately from assumptions.
5. **Refine:** Fix the highest-impact findings and repeat the affected checks.
6. **Accept:** Advance only when the feature meets its documented acceptance criteria.

First build a complete **45–60 second Texas showcase**. This is an internal milestone, not permission to stop after improving only Texas. Validate its mechanics with existing art, finish its audiovisual treatment, refine the integrated experience, then adapt the successful approach to the remaining courses.

After expansion, perform an integrated review and refinement pass across all five destinations. Prefer evidence-driven iteration over a predetermined number of cosmetic passes. Do not stop just because the first implementation runs or the original tests pass.

### Engineering and gameplay gates

- Both dogs must remain playable through every course and difficulty.
- Extend tests for authored patterns, moving hazards, variable/assisted jumps, alternate paths, power interactions/expiration, safe exits, damage recovery, and record compatibility as applicable.
- Verify warning and input windows quantitatively. Test imperfect timing and recovery, not only an oracle runner with exact obstacle positions.
- Maintain refresh-rate independence and cover restart, pause, tab suspension, result navigation, and repeated course transitions.
- Do not weaken tests merely to make failures disappear. Update obsolete expectations when behavior intentionally changes, and explain why.

### Visual, input, and performance gates

- Inspect actual gameplay at representative desktop, portrait-phone, and landscape-phone dimensions.
- Review still frames and motion: camera composition, contact, silhouette recognition, effects, HUD, overlays, and each destination’s identity.
- Exercise keyboard and pointer controls in the browser. Clearly distinguish simulated input, viewport emulation, and physical-device testing.
- Check console errors, loading failures, resizing/orientation changes, mute, reduced motion, and long-session behavior.
- Measure frame times, decoded asset memory, loading, and repeated-run stability where tools permit. Aim for stable 60fps on supported representative devices with an appropriate quality fallback; do not claim that target is met without measurements.

### Human validation and independent critique

Where subagents are available, use bounded independent gameplay/visual/QA reviews of meaningful milestones. Ask reviewers to challenge the implementation, rank problems by player impact, and verify fixes. Avoid concurrent edits to shared files.

Automated completion is evidence of playability, not proof of fun or retention. Prepare a practical 8–12-person comparative playtest protocol based on the review: counterbalance old/new experience, observe unprompted retries, remembered moments, failure comprehension, route choices, and power understanding. Include smaller phones, sound-off play, and accessibility needs when testers/devices are available.

If actual players or devices are unavailable, continue all independent implementation and validation. Deliver the protocol and state exactly which human/device checks remain unperformed. Never invent testers, feedback, retention measurements, or market success. Use available evidence to refine the game while keeping those limits explicit.

## 5. Completion and handoff

Deliver:

1. The implemented, playable improvements covering all five review priorities and all five destinations.
2. Updated design/operating documentation and a completed recommendation tracker explaining how each recommendation was addressed, including justified alternatives.
3. Relevant regression tests and their results, plus browser/input/visual/performance evidence with honest limits.
4. A concise account of the issues discovered during iteration and the changes made in response.
5. A human playtest protocol and any remaining validation needs or material limitations.
6. A refreshed local preview and a short final summary of the most important changes and remaining risks.

Work autonomously on routine design and engineering decisions. Preserve the existing project and user data. Do not publish/deploy, modify external account data, or purchase assets/services without appropriate authorization. The desired result is a game whose individual moments are fun, readable, and memorable—not merely a longer feature list.
