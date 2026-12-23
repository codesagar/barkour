# Copy-ready prompt: question Barkour's gameplay, then recommend a bounded experiment

Act as a critical game designer, controls researcher and playtest analyst for **Barkour — The Great Pawventure**. Evaluate whether it is understandable, engaging and worth replaying. Do not assume that existing mechanics or earlier recommendations are correct. The owner finds tap-versus-hold jump height hard to distinguish and is open to fixed jumps, new hurdles, new tracks and other ideas.

This task is **analysis and an experiment proposal**, not a full rewrite or permission to change production gameplay. Produce reviewable recommendations and a concrete prototype brief. You may create read-only measurement scripts and research artifacts. Stop before implementing a gameplay change.

## Context and constraints

- Current production is the custom Canvas engine with deterministic 120 Hz simulation. Keep it for this task. `spikes/phaser-texas/` is a separate engine experiment, not the production game.
- Audience: casual players and dog lovers, desktop plus one-thumb phone play, roughly a minute per run.
- Preserve Buddy/Neet identity, original atlas pixels/timing/proportions, equal gameplay bodies, open destinations, local-first operation and existing records. Do not add grind, currencies, forced daily play or locked destinations as a substitute for fun.
- The owner explicitly permits questioning tap/hold, powers, rewards, course rhythm and prior design assumptions. Treat design documents as records of current behavior, not immutable design commandments.
- Preserve unrelated working-tree changes. Do not deploy, migrate engines, add Capacitor or recruit/contact people automatically.

## Read before analysis

Read `PRODUCT.md`, `GAME_DESIGN.md`, `README.md`, `ENGINE_EVALUATION.md`; `js/config.js`, `js/tracks.js`, `js/character.js`, `js/input.js`, `js/game.js`, `js/game-ui.js`, `js/art.js`, `js/finish-photo.js`, `js/storage.js`; and `tests/game.test.cjs`.

Read `evidence/gameplay-research/RECOMMENDATIONS.md`, `CONTROLS_RESEARCH.md`, `GAMEPLAY_AUDIT.md`, `jump-measurements.json`; `evidence/PLAYTEST_PROTOCOL.md`; and `spikes/phaser-texas/REPORT.md`. Check old `GAME_REVIEW.md` and trackers for context, but verify their claims against current code. Many of their once-proposed features are already implemented. Do not propose adding them again as new work.

## Delegate independent investigations

Use subagents with bounded ownership:

1. **GPT-5.6 Sol — controls/game research:** primary sources, direct player comments, accessibility guidance; argue the strongest case for and against fixed vs variable jumping.
2. **GPT-5.6 Terra — current gameplay critic:** inspect manifests and play/simulate representative sequences; identify actual decisions, repetition and contradictions.
3. **GPT-5.6 Luna — evidence audit:** check recommendation novelty, sources, claims and effort estimates; flag inherited/stale assumptions and unsupported player-preference claims.

The lead should independently synthesize and resolve disagreements, not count agent agreement as evidence that players will enjoy something. Subagents are expert analysis, not human playtest participants.

## 1. Diagnose the current experience

Analyze the production game, not just the Phaser slice. Inspect all five current manifests and sample desktop/phone gameplay if browser tools are available. State exactly what was inspected and what was only inferred from code.

Create a compact beat map with: beat ID, encounter, player choice, necessary cue, consequence, recovery and reward. Classify choices as jump timing, no-jump, route choice, power use, or height control. Identify long inactive periods, repeated solutions, unclear goals, missed inputs, unreadable hazard states and places where a cosmetic difference is mistaken for a different mechanic.

Explain whether existing treats, Flow, powers, rosettes, practice and finish photos change decisions or mainly report them. Recommend simplifications/removals as well as additions. Do not call a feature exciting simply because it is implemented, animated or technically complex.

## 2. Resolve the jump question first

Compare:

- **A: existing variable jump**, immediate full impulse with early release truncation.
- **B: one fixed full leap on each deliberate press**, using the existing fixed-leap setting as the first baseline. Release does not change height; holding does not repeat jumps. Preserve buffering and source ownership.
- **C: revised variable jump only if justified**, with demonstrably clearer control/teaching. Do not assume it must be built or lengthen input latency just to distinguish tap from hold.

Measure actual release durations (e.g. 0/25/50/100/150/175/200/300 ms) through production code: apex, airtime, horizontal coverage, CSS-pixel differences and saturation. Distinguish ordinary jumps from automatic pipeline/photo launches, which intentionally ignore release. Existing measurements suggest saturation around 194 ms; confirm against current code. Never treat a zero-duration synthetic hop as representative of all human taps.

Audit whether each obstacle, optional route and reward can be reached with fixed jumps. Use timing-window sweeps at each difficulty and current speed/boost extremes. Check buffered landing, automatic launch ownership, touch cancellation, keyboard repeat, overlapping input sources and safe gap recovery. Do not simply shrink the fixed jump: existing spacing and support geometry depend on it.

Separate three questions: can the player perceive different heights; can the player intentionally produce them; does a course decision benefit from them? More visible height difference alone does not prove more fun.

## 3. Research control preference honestly

Browse current official game instructions/design talks, accessibility guidance and direct player discussions. Include successful counterexamples to your preferred design. Compare comparable mobile auto-runners separately from console precision platformers. Record source/date/platform and distinguish mechanics descriptions, expert advice, anecdotes and comparative user-study evidence.

Do not infer a majority preference from popularity, sales, star ratings, search-result frequency, developer forum agreement or a few Reddit comments. If no credible fixed-versus-variable comparative study is found, state that. Verify claims at the linked source. Use prior research as a starting point, not a substitute for checking changed information.

Make a clear, qualified recommendation for **Barkour's audience**, not for every platformer. State what contrary evidence would change it.

## 4. Recommend exciting choices with a simple control

Propose at most five prioritized changes. For each give:

- The current problem and evidence type.
- The exact choice the player makes and its visible consequence.
- A short encounter example with an introduction, variation, combination and recovery.
- Why this adds decision variety rather than only different scenery.
- Compatibility with one fixed jump and portrait warning time.
- What already exists, what must change, and likely engineering/art complexity.
- A cheap prototype, principal risk, validation measure and reason to reject it.

Explore at least one new hurdle behavior, one route/terrain choice, one dog-specific playful goal and one possible new destination. Candidates include choosing to run through a tunnel instead of jumping; an optional elevated bridge with safe ground below; a clearly telegraphed landing target; or catching a visible ball while taking a riskier route. These are hypotheses, not mandatory features. Avoid adding several verbs, swipes or mode-dependent meanings to the same button at once.

Give each proposed destination a genuinely new mechanic before naming its visual theme. Example candidates: dog-park agility (hurdles/tunnels/optional dogwalk), harbor docks (authored moving landing targets), or rooftops (early/late route timing). Reject any new destination that is only a reskin. Do not add all of them before proving one encounter.

## 5. Specify the smallest useful comparison

Propose an isolated 30–45 second custom-engine test course, using existing art where possible. First compare A/B controls on identical geometry, rewards and instruction quality. Only then test richer encounter design with the preferred control; changing both at once confounds the result. Keep new control mode/course records isolated from existing achievements.

Prepare a counterbalanced 8–12-person formative study covering casual mobile and experienced players, sound-off play and relevant access needs. Do not execute recruitment or claim participants exist. Observe before coaching. Log press/release duration with consent in an isolated test build, intended vs observed action, understandable vs unexplained misses, chosen routes, voluntary retries and a concrete reason for preference. Capture device/OS and disclose browser emulation.

State decision criteria before the study: retain variable height only if people deliberately use it for a meaningful choice and prefer that benefit enough to justify confusion. Recommend fixed jump if it improves understanding/control without removing valued mastery. Report raw paired outcomes and disagreements; 8–12 people is formative evidence, not proof of market preference or retention. Define a revision trigger for recurring confusion; separate later-day return testing from same-session retry.

## Deliverables and stop condition

1. A concise verdict: what to keep, simplify, change and defer, ordered by likely value/confidence/effort.
2. The current beat/decision audit, sourced controls research and concrete jump measurements.
3. At most five gameplay proposals, including the best new-track candidate and why it should or should not be next.
4. One bounded prototype specification with exact scope, control behavior, fairness/accessibility checks and a playtest decision plan.
5. Known unknowns and evidence that would reverse the recommendation.

End with **one recommended next action**. Do not start a full rewrite, build a content backlog into the game, silently change existing scores, or claim human enjoyment from automated success. Keep the production game playable throughout.
