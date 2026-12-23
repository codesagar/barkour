# Barkour: take the complete simplicity-first product to a release candidate

Act as **lead game designer and accountable development director** for **Barkour — The Great Pawventure**. Use specialist subagents to design, implement, challenge, and validate the work. You own the integrated experience and final quality; delegation does not transfer that responsibility.

This is an **implementation and refinement task**, not another recommendation-only audit. Take the current Stage A build through the complete remaining simplicity-first product pass and deliver a cohesive, polished, locally playable release candidate. Work across multiple milestones in this task. Do not stop after a plan, a menu redesign, one small fix, or the first green test run.

Aim for world-class craft: immediately understandable play, responsive movement, fair encounters, distinctive destinations, lovable dogs, restrained presentation, and a finish worth keeping. Treat that as a quality standard to pursue and substantiate, never a marketing claim that passing tests can prove.

## Owner's direction and authority

Barkour is a simple, welcoming game with exciting moments. It gives the feeling of a race without asking people to study controls, master tricks, or optimize several systems. Simplicity is a positive design choice. The excitement should come from course rhythm, movement, scenery, the dogs, sound, surprises, and celebration.

You are authorized to implement the remaining recommendations in `evidence/gameplay-research/SIMPLICITY_FIRST_REVIEW.md`, make the supporting production/documentation/test changes, and refine demonstrated problems until the result meets the acceptance criteria below. Make routine design and engineering decisions yourself. Internal milestone acceptance is your responsibility, not a reason to ask the owner to approve every stage. Ask only when a material ambiguity or action outside this scope actually blocks progress; continue independent work meanwhile.

This brief supersedes older audit-only stop conditions, mandatory control comparisons, prototype quotas, and the earlier request to implement only Stage A. It does not authorize deployment, publishing, contacting/recruiting people, purchases, accounts, engine migration, or a new platform build.

## Start from the actual current game

Read applicable repository instructions, then `PRODUCT.md`, `GAME_DESIGN.md`, `README.md`, `ENGINE_EVALUATION.md`, `evidence/gameplay-research/SIMPLICITY_FIRST_REVIEW.md`, `STAGE_A_VALIDATION.md`, and `STAGE_A_VALIDATION_REVIEW.md` in that evidence directory. Read current production code and relevant tests before assigning edits. Use older reports as history and verify their claims against the current source.

Stage A already delivers a fixed full leap, truthful teaching, and input regressions. Its independent review reran **81 passing tests** and matched **11 source hashes**. Check whether the source has changed since that review; do not repeat completed work simply because an old checklist still lists it.

The working tree contains substantial existing uncommitted work. Inventory it and preserve it. Git HEAD may substantially predate this game. Do not reset, discard, or start an isolated checkout from HEAD and accidentally lose the current Stage A baseline. If isolation is useful, carry forward the actual working-tree state safely. Record baseline source hashes and test results before changing production behavior.

Keep the custom Canvas engine and deterministic 120 Hz simulation. Preserve Buddy and Neet's identity, original sprite pixels, frame order/timing, proportions, paw pivot, equal gameplay bodies, and asset provenance. Use existing animation/art capabilities thoughtfully. All five destinations remain open; play remains local-first. No currencies, grind, unlock gates, extra gestures, control modes, or sixth track in this effort.

One deliberate press produces the existing full ordinary leap; release cannot change its arc and holding cannot repeat. Preserve the 160 ms intentional buffer and input-source ownership. Clearly marked springs may launch grounded dogs automatically. Fixed versus variable jumping is settled. If a specific encounter needs repair, fix its local warning or geometry before considering global physics changes, and document compatibility implications.

## Organize a real development team

Use up to three concurrent specialist subagents for independent, bounded work:

1. **GPT-5.6 Sol — game and presentation design:** player journey, course rhythm, menu/HUD/results composition, copy, sound and celebration. Give this agent concrete design or implementation ownership and explicit constraints.
2. **GPT-5.6 Terra — gameplay and systems engineering:** recovery rules, course/cue implementation, compatibility, persistence, and regression coverage.
3. **GPT-5.6 Luna — independent quality review:** adversarial scenario testing, accessibility/readability checks, evidence freshness, contradictions, and unnecessary complexity. Have this agent review integrated work as well as individual changes.

If a named model is unavailable, use an available model and state the substitution; do not block the product on model selection. Give each assignment the required context, an acceptance criterion, clear file ownership, and a bounded return point. Avoid concurrent edits to shared integration files. Reassign agents as milestones progress; do not delegate the whole project and wait. As lead, inspect the production game yourself, integrate changes, resolve conflicting recommendations, and decide which findings require action. Agent agreement is not evidence of human enjoyment.

Maintain a compact `evidence/gameplay-research/RELEASE_CANDIDATE_STATUS.md` with milestone status, decisions, current defects, evidence paths, and the next concrete action. Keep it sufficient to resume after context compaction without restarting completed work.

## Deliver the complete player journey

### 1. Welcoming arrival and coherent presentation

Make arrival about a dog, a destination, and **Go**, with sensible preselected values. First-load play must work without opening another panel. Keep an identifiable selected-dog preview on portrait screens. Use the existing game's visual character to create a coherent, polished interface rather than layering generic cards, badges, and instructions onto it.

Move difficulty and fewer-effects controls into clearly labeled, readily reachable Options. Keep sound, records, and accessibility preferences discoverable, with existing saved choices respected and system reduced motion honored. Remove the arrival performance checklist, passport quota, obsolete shield/magnet guide, and unnecessary instruction overhead. “About a minute” is sufficient; do not present inaccurate portrait timing precision.

Use relevant available interface-design skills for the actual UI work. Validate the first-run path, selected states, keyboard order, touch targets, scrolling, and small-screen composition in the running game.

### 2. Forgiving Explorer with honest consequences

Make Explorer the welcoming default for new players: bumps do not end the run. Preserve existing saved difficulty choices. A collision still gives brief, understandable feedback, respects immunity, records the miss, and lets travel continue from the same position. A later jump must respond normally. Keep the current recovery protection unless a measured defect warrants a documented change. Do not introduce checkpoints, respawn menus, automatic jumping, or a separate forgiveness toggle.

Remove the depleting-heart display from Explorer. Keep Adventurer/Trailblazer as clearly described optional heart challenges, with useful practice still available. Preserve damage and clean-run statistics in optional details. Success remains meaningful through interaction, timing, pickups, routes, and the journey; do not make collisions invisible or pretend a damaged run was clean.

**Compatibility is part of this feature.** Unlimited-recovery Explorer results require a distinct rules contract. Implement all needed version/rules dispatch, validation, storage keys, record grouping/comparison, and photo handling. Current storage supports only versions 2 and 3; writing `version: 4` alone is not an implementation. Preserve original v1/v2/v3 records and photo buckets and their readers. Do not funnel the historical corpus into the bounded 48-entry same-v3 replacement archive, relabel variable records, recompute old stars, replace pet identities, or compare incompatible/unknown provenance. Preserve failure-safe behavior: a failed archive write must not permit destructive replacement. Blocked storage must still allow play and downloading the current in-memory photo. Document exactly which rules/layouts remain comparable.

### 3. A calm HUD and reliable encounter communication

Prioritize progress, a quiet treat count, challenge-only hearts, essential hazard preview, and active power state. Keep scoring/Flow/awards internally where useful, with optional access to details. Remove their demand for constant attention.

Implement a clear notification priority and lifetime policy. Upcoming hazards, recovery guidance, and power expiry must survive incidental collection/Flow celebrations. Retire teaching once it has served its purpose. Preserve portrait warning information; a clean screenshot is not grounds for removing useful preview.

Springs must have consistent local symbols and truthful grounded-launch cues. Keep the Texas pipe-gap cue through the relevant approach. Super Paws must be understandable when collected, missed, active, and expiring. Sound-off players must receive essential information without relying on color alone. Test competing events at real arrival speeds, including boost conditions.

### 4. Completion as a satisfying payoff

Make the selected dog's finish photo and a warm, truthful completion message the center of results. A low-treat or bumped Explorer finish must still feel like a finish. Avoid automatically assigning missing-rosette homework or framing an ordinary completion as inadequate.

Use **Next adventure** as the primary completion action, with **Run again**, **Save photo**, and an accessible **Choose a trail** path. Define predictable behavior after the last destination without introducing locks or obligations. Put stars, score, times, rosettes, and comparisons behind optional **Run details** and records. Preserve challenge game-over/practice behavior where it still applies.

Keep both grounded and airborne finish poses valid. Save/download feedback must be accurate. Actually download and open a resulting PNG as part of validation; verify the selected dog, composition, and readable output. Check the storage-failure path separately. Use motion and audio to support the finish while respecting reduced motion and sound-off play.

### 5. Refine all five existing destinations as one game

Review each trail's introduction, build-up, signature moment, breathing room, recovery, and finish. Improve weak transitions and confusing encounters in production, with before/after evidence. Do not settle for a polished menu wrapped around unresolved gameplay.

Pay particular attention to Texas's lift/pipe edge/safe rejoin; Coast's crab-to-driftwood timing and landing; Mosswood and Alpine's automatic launches; Ember's solid versus outlined prism states; and Super Paws pickup/miss/expiry on every trail. Use existing scenery, foley, anticipation, and animation well. Give destinations a distinct mood and cadence without requiring a new mechanic for each.

Allow targeted spacing, warning, reward-placement, visual, and audio adjustments when a concrete problem justifies them. Change layout/rules provenance whenever comparability changes. Preserve relaxed breathing room; do not equate more obstacles, particles, text, or mechanics with better quality. Do not add features just to fill time or satisfy a prototype quota.

## Work in milestones, then integrate and refine

Choose a dependency-aware implementation order and keep production playable at each milestone. Establish the persistence contract before saving results under changed rules. Use narrow interfaces and explicit ownership where agents work in parallel.

For each milestone: state the player-visible outcome and acceptance criteria; implement; run relevant checks; inspect the running experience; have a reviewer challenge the result; fix substantive findings; update evidence. These are internal checkpoints. Continue into the next milestone without waiting for another owner prompt.

After all five workstreams are integrated, perform a complete journey review and fix cross-system problems. Repeat targeted validation after fixes. Passing unit tests is necessary but insufficient; assess actual composition, cue timing, transitions, sound, recovery, and finish output. Conversely, do not rerun unchanged broad suites or add speculative features indefinitely. Iterate while a concrete acceptance failure, regression, or consequential design issue remains.

## Verification and evidence

Use tests that protect behavior and compatibility, not tests that merely mirror implementation. Keep prior historical fixtures immutable; if intended new rules change an expectation, retain coverage of the old supported contract and add explicit new-contract cases rather than rewriting the baseline to make tests pass.

- Run `node --test tests/*.test.cjs` at baseline, meaningful integration boundaries, and on the final source. Maintain frame-rate equivalence at 30/60/120/144 Hz, stalled-frame caps, equal-pet physics, sprite timing/pivot, input-handler release/hold/cancel/overlap/buffer behavior, and grounded spring ownership.
- Cover all five trails × three difficulties × both dogs for safe completion and relevant optional/fallback paths. Use real approach, acceleration, boost pickup/miss/expiry, elevated support, and safe pipe-drop scenarios. Measure warning/timing problems rather than inferring fairness from one ideal bot trajectory.
- On every Explorer trail, deliberately miss damaging encounters, verify immunity prevents repeated contact penalties, and finish/save exactly once without a survival game-over. Check a miss followed by a successful deliberate jump. Verify challenge hearts still end runs correctly and practice cannot write full-run records.
- Test compatible, incompatible, unknown, historical, malformed, and blocked-storage cases; cross-session reload; independent photo archives; selected-dog identity and fallback behavior. Verify old records remain readable and unchanged after new-rule saves.
- Inspect the integrated production build at desktop 1280×720 and portrait 390×844, with small-screen 320×568 and landscape 844×390 checks. Cover both dogs, all destinations, arrival, Options, first success, misses, pause/resume, finish, replay, next adventure, details, records, and photo export. Use a practical matrix rather than an unnecessary Cartesian product of every visual state.
- Include real keyboard/pointer interactions and some real-time runs, alongside deterministic scenario stepping. Check sound-off, reduced motion/effects, visible focus, keyboard access, touch-target usability, text contrast/size, zoom/scroll reach, and no essential cue conveyed by sound/color alone. Check audio lifecycle and mix if playback inspection is available; do not claim to have heard audio from source inspection.
- Inspect console/network failures and measure sustained performance on the available browser/device with a stated duration and method. Check for accumulating listeners, audio voices, effects, or memory across repeated runs. Distinguish emulation from physical-device evidence and scripted completion from human experience.

Save representative final screenshots and test output, record source hashes and scenario setup, and keep measured facts separate from design judgment. Refresh asset-version references with the repository's supported script if required; run `git diff --check`. Update product/design/readme documents to describe what actually shipped.

If physical phones, human participants, audio playback, or a particular tool are unavailable, finish all independent work and state the exact unverified claim. Do not fabricate evidence, recruit people, wait indefinitely, or use that limitation to abandon achievable implementation. If authorized human feedback becomes available, use it to refine the experience; otherwise prepare a short, practical hands-on checklist without making a formal study a universal gate.

## Definition of done and final handoff

The task is complete when the five workstreams are implemented and integrated; the full journey is coherent on the verified layouts; the required correctness/compatibility checks pass; no known critical/high-impact gameplay, persistence, or access defect remains within available validation; and the final evidence describes the actual final source. Important known problems must be fixed or explicitly identified as blockers, not buried under a “world-class” label.

Write `evidence/gameplay-research/RELEASE_CANDIDATE_REPORT.md` covering the player-visible result, material design decisions, compatibility contract, validation matrix/results, representative artifacts, remaining risks, and the precise readiness level. Keep the status file current. Provide a local launch/preview route and a concise final explanation of what changed, what was verified, and what needs actual device or human judgment. Do not deploy.

If the task spans context compactions or execution limits, leave an exact continuation state and resume toward this same objective. Do not redefine completion as “one milestone finished.” The intended outcome is a complete, refined Barkour release candidate, with honest evidence of its strengths and limits.
