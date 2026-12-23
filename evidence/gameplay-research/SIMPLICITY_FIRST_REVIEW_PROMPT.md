# Copy-ready prompt: review Barkour through a simplicity-first philosophy

Act as the lead game designer reviewing **Barkour — The Great Pawventure**. Conduct a thorough review of the current production game and recommend a coherent set of improvements under the owner's revised philosophy below. Question the whole experience, not just jumping or obstacle variety.

This is an **audit and recommendation task**. You may write reports and read-only measurement scripts. Do not implement gameplay changes, rewrite production documents, migrate engines, deploy, or recruit participants. Preserve unrelated working-tree changes.

## The owner's direction — treat this as the design brief

> Barkour is a simple, welcoming game with exciting moments. It is a fun game that gives the feeling of a race, not a competitive game that asks people to study controls, master tricks, or optimize several systems. Everyone should be able to get started and enjoy the dogs and the journey. Simplicity is a positive design choice. We can prototype quickly, but should not prototype merely because we can.

Apply these principles:

- **One predictable action:** the dog runs automatically; a deliberate tap or key press produces one fixed ordinary jump. Holding does not change height or repeat jumps. Use the existing full-leap arc as the initial baseline; check course compatibility before recommending any tuning. Clearly marked springs may launch the dog automatically.
- **Excitement in the experience:** course rhythm, satisfying movement, readable encounters, playful surprises, the dogs' personalities, sound and celebration should carry the fun. More rules or more decisions are not automatically improvements.
- **A race atmosphere without pressure:** momentum, a starting moment, finish tape and a keepsake can provide sporting energy. Scores and personal accomplishments may remain where they help; they should not make a relaxed finish feel inadequate.
- **Forgiving, understandable consequences:** preserve enough cause and effect for interaction to matter, while favoring recovery and encouragement over punishment or repeated failure.
- **Easy to begin, pleasant to repeat:** minimize setup, instruction, menu and reward overhead. Replay should be appealing rather than obligatory.
- **No complexity quota:** recommend keeping, simplifying, combining, hiding or removing existing features as readily as adding something. A new track can earn its place through mood, scenery and rhythm; it does not need a new mechanic.

Fixed jumping is the chosen direction for this review. **Do not propose another fixed-versus-variable A/B experiment or require a preference study to justify that direction.** If a current encounter becomes unfair or impossible, identify the specific conflict and simplest course adjustment. Challenge concrete risks candidly without reopening settled preferences by default.

## Establish what the game actually is

Read `PRODUCT.md`, `GAME_DESIGN.md`, `README.md`, and `ENGINE_EVALUATION.md`. Inspect `js/config.js`, `js/tracks.js`, `js/character.js`, `js/game.js`, `js/input.js`, `js/collision.js`, `js/game-ui.js`, `js/ui-controller.js`, `js/storage.js`, `js/art.js`, `js/audio.js`, `js/finish-photo.js`, the character manifest/assets integration, and relevant tests in `tests/`.

Read `evidence/gameplay-research/RECOMMENDATIONS.md`, `GAMEPLAY_AUDIT.md`, `CONTROLS_RESEARCH.md`, and `jump-measurements.json` as prior evidence. Consult other review/validation artifacts as useful. **This brief supersedes their earlier emphasis on control comparisons, mastery, decision variety and mandatory prototypes.** Repository documents describe previous intentions; they do not override the owner's new philosophy. Verify older findings against current code, including the reported mismatch between documented powers and active course pickups.

The production game uses the custom Canvas engine and deterministic 120 Hz simulation. `spikes/phaser-texas/` is an isolated engine experiment, not the game to review. Keep the custom engine for this task. Preserve Buddy and Neet's identity, original sprite timing/proportions/paw pivot, open destinations, local-first play, accessibility protections and historical records. Do not introduce accounts, currencies, grind, unlock gates or extra gestures.

Use bounded subagents where they can contribute independently: **GPT-5.6 Sol** for design synthesis and relevant external evidence, **GPT-5.6 Terra** for current gameplay/course analysis, and **GPT-5.6 Luna** for checking evidence, contradictions and unnecessary complexity. The lead must reconcile their findings. Agent agreement is not evidence of human enjoyment.

## Review the complete player journey

Inspect all five active course manifests. Play representative production sequences on desktop and portrait phone layouts, including 1280×720 and 390×844, if browser tools permit. Include a first run, a miss and recovery, completion and replay. Inspect both dogs and sample all destinations. State what was played, simulated, read or left unverified. Browser emulation is not a physical-phone test.

Evaluate:

1. **Arrival and first success:** choices before play, instructions, defaults, time to the first satisfying action, and whether a novice can understand the game without a tutorial lecture.
2. **Moment-to-moment play:** responsiveness, ordinary jumps versus automatic launches, obstacle readability, camera warning, collision fairness, landing, pace, breathing room and recovery. Distinguish exciting flow from relentless tapping.
3. **Course identity:** whether each destination feels pleasant and distinct, which moments are memorable, where repetition supports familiarity, and where it becomes dull. Audit the Texas pipe gap and finish spring specifically.
4. **Cognitive burden:** difficulty settings, control settings, hearts, treats, combo, Flow, powers, rosettes, stars, section records, practice, goals and result messages. Which must players understand? Which work pleasantly in the background? Which make a friendly run feel like an assessment?
5. **Emotional payoff:** Buddy and Neet's presence, animation, sound, reactions, scenery, finish arch/tape/photo, and the difference between celebrating completion and judging performance. Do not mistake visual clutter for delight.
6. **Access and convenience:** one-thumb play, keyboard/pointer/touch parity, sound-off comprehension, reduced effects/motion, pause/resume, small screens, readable cues and storage failure. Simple controls still require fair timing and clear feedback.

Provide a compact course beat map and feature inventory. For each meaningful issue, give a concrete example and separate implementation fact, direct observation, owner feedback, external evidence and design hypothesis. Automated completion does not establish fun.

## Use evidence to resolve actual questions

Reuse verified research and browse official instructions, developer talks or accessibility guidance where they would inform a concrete recommendation. Do not turn this into an exhaustive genre survey. Successful comparison games are examples, not proof that Barkour needs their mechanics. Label player anecdotes and state when preference evidence is absent.

Check fixed-jump compatibility against current geometry, speed/boost conditions, difficulties, elevated supports, rewards, buffering and spring ownership. Report specific problems and timing constraints, not a vague assertion that fixed jumping works everywhere. Preserve historical control categories and records in any future transition; do not silently merge incompatible scores.

Distinguish three kinds of validation: correctness/fairness checks, useful informal observation, and an optional prototype for a genuinely unresolved costly design choice. Recommend the least work that answers the question. Do not prescribe a new build or formal study as a universal gate.

## Deliver a focused recommendation

Write `evidence/gameplay-research/SIMPLICITY_FIRST_REVIEW.md` containing:

1. **A short revised design statement** and 5–7 practical principles, including what Barkour should stop asking players to do. Propose wording for the product/design documents without editing them yet.
2. **An honest current-state diagnosis:** what already fits, what conflicts, what is merely undocumented, and what remains uncertain. Include file/beat references and the journey/course inventory.
3. **A keep / simplify / remove / defer assessment** of the existing systems. Removal needs a player benefit and a transition plan where saved progress is involved. Do not assume that every optional feature is harmful.
4. **At most five prioritized changes**, each with the observed problem, exact player-visible before/after behavior, expected benefit, evidence/confidence, implementation scope, risk and proportionate validation. State what learning or UI burden it adds or removes. Prefer a few mutually supportive changes over a catalog of ideas.
5. **A content direction:** explain whether to improve existing tracks or add one. Offer at most one new-track concept and a few encounter examples only if they support this philosophy. Tunnels, fetch, branching paths and moving platforms are candidates, not requirements. New mechanics must earn their complexity; a charming variation can be enough.
6. **A staged implementation plan** that keeps production playable after each stage, with clear acceptance criteria, record compatibility and appropriate regression checks. Include `node --test tests/*.test.cjs` and desktop/phone inspection when implementation occurs. Separate likely improvements from speculative additions.

Finish with **one recommended next implementation step**, explaining why it is worth doing now. Do not end with a menu of experiments or ask the owner to choose among several game philosophies. Stop after the review and plan; do not implement them in this session.
