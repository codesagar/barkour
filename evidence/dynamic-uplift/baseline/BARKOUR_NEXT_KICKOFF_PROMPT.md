# Barkour Next — Implementation Kickoff Prompt

Use the prompt below to begin the next implementation effort. It is written for an engineering agent working in this repository.

---

You are taking over Barkour as a senior game designer, gameplay engineer, interaction designer, and technical art director. Work in `/Users/sagar/repo/barkour` and implement **Barkour Next** as specified in `BARKOUR_NEXT_MANIFEST.md`.

This is an implementation assignment, not a request for another speculative review. Work iteratively through the manifest milestones, deliver playable changes, and validate each meaningful step. Do not stop after writing a plan or after completing only the Texas prototype. Texas is the vertical slice; the manifest's definition of done covers all five destinations.

## 1. Read before editing

Read these files completely in this order:

1. `BARKOUR_NEXT_MANIFEST.md` — authoritative next-version goals, philosophy, scope, milestones, and definition of done.
2. `PRODUCT.md` — durable product commitments and audience.
3. `README.md` — current player-facing behavior and development commands.
4. `GAME_DESIGN.md` — current Adventure v2 rules and constraints.
5. `GAME_REVIEW.md` — prior diagnosis and evidence limits.
6. `evidence/PLAYTEST_PROTOCOL.md` and `evidence/VALIDATION.md` — existing human and engineering validation plans.
7. Applicable `AGENTS.md` instructions, if any exist in the workspace or its parents.

Then inspect the current runtime and tests. Treat current code as the source of truth when older documents conflict, but do not silently violate the new manifest. Record any material conflict and resolve it in favor of the manifest unless doing so would destroy user work or data.

## 2. Preserve the current workspace

The repository may contain substantial uncommitted and untracked work. Inspect `git status` before editing. Do not reset, discard, overwrite, or “clean up” changes you did not create. Do not use destructive Git commands.

Establish a baseline:

```sh
cd /Users/sagar/repo/barkour
node --test tests/*.test.cjs
```

Launch the current game locally and inspect the menu, Texas gameplay, a second destination, pause, failure, completion, records, and finish-photo flows at representative desktop and phone dimensions. Record what was directly observed separately from what documentation claims.

## 3. Hold these product constraints throughout

### Equal pets

- Buddy, Neet, and future pets share physics, jump capability, speed, powers, damage rules, and collectible reach.
- Do not infer gameplay ability from breed, body size, leg length, or visual proportions.
- Separate the canonical gameplay body from pet-specific visual bounds, paw pivot, scale, offset, and focus point.
- Course and camera design must support a tested silhouette envelope for small, medium, tall, long, and fluffy pets.
- Do not implement pet upload or custom-pet generation in this version.
- Do not introduce pet-specific records while capability is equal.

### Simple input

- Preserve tap for a hop, hold for a leap, and the fixed-leap alternative.
- Do not add a mandatory swipe, direction control, virtual joystick, inventory, or extra action button.
- Create depth through terrain, timing, routes, contextual surfaces, moving hazards, Flow feedback, and authored power moments.
- Introduce one unfamiliar gameplay concept at a time and one visible route choice at a time.
- Explorer must always have an obvious safe path using the base control lesson.

### Product integrity

- Preserve all five open destinations.
- Do not add currency, energy, gacha, shops, daily chores, mandatory accounts, or grind.
- Keep core play local-first and available when storage or network access is unavailable.
- Preserve deterministic gameplay and fair warning.
- Do not rewrite the engine or introduce a build framework unless a manifest requirement is demonstrably blocked and the migration is justified with evidence.
- Do not publish, deploy, purchase services/assets, or change external accounts.

## 4. Implement in milestone order

Maintain a concise checklist in `evidence/BARKOUR_NEXT_TRACKER.md`. For every manifest item, record its status, implementation location, acceptance evidence, and remaining limitation. Create the tracker at the beginning; update it after evidence exists, not as a substitute for implementation.

### Milestone 0 — Baseline and pet contract

1. Map the current physics, input, camera, storage, course, asset, and finish-photo contracts.
2. Introduce a versioned canonical pet presentation schema containing a stable identifier, animation mapping, common paw root, visual bounds, focus point, bounded presentation scale/offset, and canonical gameplay-body reference.
3. Refactor name-specific presentation code only where necessary. Do not churn unrelated code.
4. Add schema validation and a safe fallback.
5. Add representative extreme silhouette fixtures for development tests without presenting them as generated user pets.
6. Prove through tests that identical input histories produce equivalent gameplay outcomes across mechanically equal pets.
7. Establish new course/record storage keys before writing incompatible results. Preserve v2 data unchanged and readable.

Do not change the core game feel during this milestone.

### Milestone 1 — Texas playable prototype

1. Create the minimum authored course/terrain primitives required for the Texas sequence. Prefer a small composable grammar over a general platforming engine.
2. Express course beats with teaching intent, safe response, optional mastery response, warning needs, and recovery exit.
3. Build the complete Texas sequence from the manifest using placeholder art first.
4. Implement fast full-run retry and the first reliable collision diagnosis or takeoff clue.
5. Prototype a passive Flow phrase using only a small number of signals.
6. Add tests for safe windows, imperfect timing, missed powers, route rejoins, portrait warning, pause/restart, and both control modes.

Stop expanding systems when the prototype can answer the player questions. Validate the run before polishing it.

### Milestone 2 — Texas showcase quality

1. Refine rhythm, route clarity, recovery, camera composition, and the signature set piece.
2. Build the Texas Super Paws moment as a temporary one-button power fantasy with an ordinary-jump fallback.
3. Make Flow legible through restrained music, animation, and world response rather than a dominant meter.
4. Generalize the homecoming and exact-pose finish photo to pet manifest framing.
5. Verify sound-off, reduced-effects, fixed-leap, browser zoom, keyboard, pointer, portrait, and landscape behavior.
6. Run the existing comparative playtest when real participants are available. If they are unavailable, finish all independent engineering and browser validation and mark the human gate honestly as pending.

Do not claim the showcase is more fun or more retainable without human evidence.

### Milestone 3 — Five destination identities

Use only proven primitives unless a destination genuinely requires one additional readable mechanic.

- Alpine: momentum, snow launch, avalanche spectacle.
- Pacific Coast: patrol/tide cadence, pier or wave finale.
- Mosswood: rebound and low-versus-canopy routing.
- Ember Ridge: phase rhythm and prism-break finale.

For every destination implement and validate one taught mechanic, one variation, one combination, one recovery beat, one signature set piece, and one optional mastery line. Do not clone the Texas timeline with different obstacle skins.

### Milestone 4 — Mastery and release candidate

1. Preserve the approachable three-star contract.
2. Add progressive, context-aware next goals without crowding the first-run menu.
3. Complete practice-mode boundaries so practice never writes ordinary records or rewards.
4. Finish versioned records, archive presentation, finish-photo compatibility, and storage-failure behavior.
5. Run an integrated gameplay, visual, accessibility, responsive, performance, and long-session pass across all destinations.
6. Update `README.md`, `GAME_DESIGN.md`, player-visible instructions, tests, and the tracker to match shipped behavior.

## 5. Delegation and cost-aware model routing

The primary agent owns the product direction, architecture, milestone sequencing, conflict resolution, integration, and final acceptance decision. It should protect its context by delegating bounded implementation, repository analysis, and validation tasks whenever subagents are available and delegation is permitted.

Use the lowest-cost model that can reliably complete the task. Model availability may change, so treat these as routing defaults rather than hard dependencies:

- **`gpt-5.6-luna` by default for narrow work:** repository inventories, focused code reading, running and summarizing existing tests, checking a known acceptance list, inspecting one viewport or flow, documentation consistency checks, small isolated fixes, and collecting evidence in a prescribed format.
- **`gpt-5.6-terra` by default for medium-complexity work:** contained gameplay or UI implementation, test authoring, course-data changes, bug diagnosis, cross-file refactors with a clear contract, responsive/accessibility validation, and independent milestone review.
- **The primary or most capable available model for high-complexity work:** product tradeoffs, physics/collision architecture, storage/version migrations, ambiguous game-feel decisions, cross-system integration, resolving contradictory findings, and milestone acceptance.

Do not use an expensive model merely because it is available. Do not force a cheaper model onto work whose ambiguity or failure cost exceeds its capability. Escalate from Luna to Terra, or from Terra to the primary/stronger model, when the task crosses file ownership boundaries, exposes conflicting evidence, changes a durable contract, or fails twice for reasons the assigned agent cannot confidently explain.

### Delegation rules

- Delegate concrete tasks with a bounded outcome, not broad instructions such as “improve the game.”
- The primary agent must personally read the manifest, current milestone status, relevant durable decisions, and final reviewer findings. Do not outsource synthesis or acceptance.
- Give each editing agent exclusive file ownership for the duration of its task. Never let multiple agents edit the same files concurrently.
- Make validation agents read-only by default. A validator reports defects and evidence; the primary assigns fixes separately.
- Separate implementation from acceptance. Whenever practical, the agent that built a feature must not be its only reviewer.
- Parallelize independent reading, testing, visual inspection, and destination analysis. Serialize changes that touch shared physics, course schemas, storage, UI state, or global styling.
- Stop or redirect an agent whose task has become materially broader than its packet. Do not let exploratory work silently become architecture.

Every delegated task packet must contain:

1. **Task ID and milestone.**
2. **Single objective and player problem.**
3. **Required context:** exact documents, decision IDs, and files to read.
4. **Scope:** files the agent may edit, or an explicit read-only constraint.
5. **Product invariants:** equal pets, simple input, data preservation, and any feature-specific constraints.
6. **Acceptance criteria and commands to run.**
7. **Return format:** findings, changes, evidence, risks, and recommended next action.
8. **Stop conditions:** decisions or conflicts that must return to the primary rather than being invented locally.

The primary should pass only the context needed for the task. Do not forward entire chat histories, unrelated review output, or every repository document to every agent.

## 6. Milestone validation and feedback loops

No milestone passes on implementation alone. Each milestone needs an evidence loop proportionate to its risk and at least one independent reviewer who did not author the change. Gameplay-facing milestones normally need two independent perspectives: mechanical correctness and player experience.

Use this loop:

1. **Implementer pass:** build the smallest complete milestone slice and self-check its stated acceptance criteria.
2. **Mechanical validation:** an independent agent verifies determinism, physics, collision, storage, state transitions, regressions, and imperfect-input behavior.
3. **Experience validation:** an independent agent inspects live play for simplicity, cue readability, route comprehension, visual contact, responsiveness, accessibility, rhythm, and delight.
4. **Primary synthesis:** deduplicate findings, resolve contradictions, assign severity, and choose the smallest coherent fix batch.
5. **Fix pass:** one owner implements the approved batch without opportunistic scope growth.
6. **Targeted revalidation:** the original validators or fresh equivalents verify the affected areas and the core regression suite.
7. **Gate decision:** the primary records pass, conditional pass, or fail with linked evidence and named limitations.

Classify findings consistently:

- **P0 — Blocker:** data loss, unplayable path, severe accessibility failure, crash, nondeterministic gameplay, or a violation of equal-pet/simple-input principles. The milestone cannot pass.
- **P1 — Must fix:** material fairness, comprehension, control, visual-contact, performance, or regression problem. The milestone cannot pass until fixed.
- **P2 — Bounded follow-up:** meaningful improvement that can be deferred only with a recorded rationale, owner, and trigger.
- **P3 — Backlog:** minor polish or optional exploration that does not threaten the milestone outcome.

Do not run endless polish loops. Collect findings in a bounded review pass, fix the accepted batch, perform one focused confirmation pass, and escalate unresolved P0/P1 conflicts to the primary.

### Milestone-specific review cells

- **Milestone 0:** pet-contract implementer; independent physics/schema validator; storage/version-compatibility reviewer. The primary approves the durable contract.
- **Milestone 1:** gameplay implementer; mechanical timing/safe-window validator; live-play simplicity and route-readability reviewer.
- **Milestone 2:** Texas integrator; visual/audio/motion reviewer; mobile/accessibility reviewer; regression/performance validator; human-playtest evidence when people are available.
- **Milestone 3:** destination implementers may analyze or prototype independently, but shared-engine edits remain serialized. Use one cross-destination reviewer to detect cloned rhythms and one regression validator across all combinations.
- **Milestone 4:** independent full-regression validator; storage/migration reviewer; accessibility/responsive reviewer; design-director pass across the complete player journey; primary release-candidate synthesis.

Human playtesting is not delegable to simulated agents. Agents can prepare scripts, analyze anonymized observations supplied from real sessions, and improve the build from that evidence, but they must never fabricate participants, quotations, preferences, or retention.

## 7. Project memory and agent communication

Use repository artifacts—not agent memory or chat history—as the reliable bridge between historical agents and new agents. Create `evidence/barkour-next/` at the beginning of implementation with this deliberately small structure:

```text
evidence/barkour-next/
  INDEX.md              # map of authoritative artifacts and how to read them
  STATUS.md             # current milestone, gate state, owners, blockers, next actions
  DECISIONS.md          # durable product/architecture decisions only
  RISKS.md              # active assumptions, risks, triggers, owners, mitigations
  milestones/
    M0.md               # frozen milestone closeout and evidence links
    M1.md
    M2.md
    M3.md
    M4.md
```

Keep `evidence/BARKOUR_NEXT_TRACKER.md` as the manifest-requirement index. It answers “what is implemented and where?” The `barkour-next` directory answers “why, what is currently true, and what must happen next?” Do not duplicate the same content in both.

### Reading protocol for a new agent

A new primary or subagent reads, in order:

1. `BARKOUR_NEXT_MANIFEST.md`.
2. `evidence/barkour-next/INDEX.md`.
3. `evidence/barkour-next/STATUS.md`.
4. The current milestone closeout or working section.
5. Only the decision and risk IDs referenced by its task packet.
6. The source files and evidence directly relevant to its assignment.

Historical milestone reports are not required reading unless the current task references them. This keeps context focused while preserving traceability.

### Writing protocol

- **`INDEX.md`:** keep it short and stable. List each authoritative artifact, its purpose, and its owner. Change it only when the knowledge structure changes.
- **`STATUS.md`:** keep it to roughly one page. Replace stale status rather than appending a diary. Include current milestone, gate state, active task IDs/owners, blockers, next three actions, and last verified test/evidence stamp.
- **`DECISIONS.md`:** add an entry only when a decision constrains future work, resolves a material ambiguity, rejects a likely recurring alternative, or changes a durable contract. Use IDs such as `D-001`. Each entry contains date, status, context, decision, rationale, consequences, evidence links, and any superseded ID.
- **`RISKS.md`:** contain active items only, with IDs such as `R-001`, severity, trigger, owner, mitigation, and review milestone. Move resolved risks into the applicable milestone closeout rather than letting the active list grow forever.
- **`milestones/M#.md`:** write once at gate close. Include delivered outcome, gate result, P0/P1 resolution, accepted P2s, commands/results, browser/human evidence links, decisions created, and remaining limitations. Link raw artifacts; do not paste them.
- **Tracker:** map each manifest requirement to status, implementation files, tests/evidence, and remaining limitation. Do not use it as a chronological log.

The primary agent is the curator of durable project memory. Subagents propose decision, risk, and evidence updates in their return report; they do not independently turn every observation into permanent documentation.

### Anti-dump rules

Do not store:

- Raw chat transcripts or subagent conversations.
- Repeated copies of test output.
- Unfiltered browser logs, screenshots, or performance traces inside Markdown.
- Speculation that does not affect a decision, risk, or next action.
- The same rationale in the manifest, tracker, decision log, status page, and milestone report.
- Long lists of closed tasks in `STATUS.md`.

Large raw artifacts may remain in purpose-named files under `evidence/`; link to them from a decision, tracker row, or milestone closeout. Summaries must state what the evidence proves and what it does not prove.

### Standard subagent return format

Every subagent returns:

1. **Scope completed** — task ID, files inspected/changed, and explicit exclusions.
2. **Findings** — ranked P0–P3 with concrete locations or reproduction steps.
3. **Changes** — concise explanation of edits, if authorized.
4. **Evidence** — commands, results, screenshots/artifact paths, and observed limits.
5. **Decision/risk proposals** — only durable items, using suggested IDs if known.
6. **Recommended next action** — one bounded step or `none`.

The primary acknowledges and integrates the report into `STATUS.md`, the tracker, and durable logs as appropriate. A future agent should be able to resume from those files without reading the earlier agent conversation.

## 8. Iteration protocol

For each meaningful feature:

1. **State the player problem.** Tie it to the manifest or observed evidence.
2. **Prototype the smallest playable answer.** Avoid polishing an unproven mechanic.
3. **Validate mechanically.** Test safe and imperfect input, boundaries, recovery, and determinism.
4. **Inspect in the browser.** Check real input and motion, not only static code or headless state.
5. **Challenge the result.** Look for accidental complexity, unclear cues, unfair visual contact, repetitive rhythm, pet-specific assumptions, mobile failures, and performance costs.
6. **Refine once from the collected findings.** Re-run only the affected checks plus the core regression suite.
7. **Record evidence.** Update the tracker with observed results and honest limits.

Use the delegation, validation, and project-memory protocols above throughout this loop. Do not accept a feature solely because its implementing agent reports success.

## 9. Engineering quality gates

- Preserve fixed-step, refresh-rate-independent simulation.
- Keep physics and presentation separated.
- Put authored course data outside the main simulation loop.
- Measure warning and input windows at the fastest relevant speeds.
- Test all pet/destination/difficulty/control combinations and representative imperfect inputs.
- Cover repeated restart, pause/resume, tab suspension, course transitions, result navigation, blocked storage, and stale versioned data.
- Do not weaken a test merely to make a failure disappear. Change obsolete expectations only when the new behavior is intentional and documented.
- Run the asset-versioning script after runtime JS or CSS changes when required by the current project workflow.

## 10. Experience quality gates

- A first-time player can begin without reading a system manual.
- Every gameplay instruction is concise, contextual, and removable once learned.
- Essential warnings do not depend on sound, color, particles, or motion decoration alone.
- The safe route is visually obvious; mastery routes are tempting but optional.
- Pet proportions remain recognizable while collision outcomes remain fair.
- The HUD emphasizes the present decision, not every available system.
- Every destination contains a clear build, peak, release, and finish.
- Retry is fast and guidance is evidence-based.
- Results name one useful next attempt and keep the pet-centered finish memory prominent.

## 11. Completion deliverables

Do not declare completion until all manifest milestones and the manifest's definition of done have been addressed. Deliver:

1. The playable Barkour Next implementation across all five destinations.
2. The canonical pet presentation schema, validation, fixtures, and equivalence tests.
3. Versioned course, score, record, and finish-photo handling with preserved v2 data.
4. Updated automated tests and their final results.
5. Browser/input/responsive/accessibility/performance evidence with exact limits.
6. `evidence/BARKOUR_NEXT_TRACKER.md` mapping every manifest feature to implementation and evidence.
7. The curated `evidence/barkour-next/` knowledge base with current status, durable decisions, active risks, and milestone closeouts—without transcripts or duplicated raw output.
8. Updated product, game-design, operating, and player-facing documentation.
9. Human playtest results when actual testing occurs; otherwise the prepared protocol and an explicit pending gate.
10. A concise handoff describing the most important gameplay changes, issues found during iteration, remaining risks, and the safest next step.

The target is not a larger feature list. The target is a game where any supported pet feels authentically present, the first jump is obvious, each trail produces a memorable moment, and the player finishes knowing what they want to try next.

---
