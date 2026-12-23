# Barkour: autonomous design recovery and complete game refinement

Act as the accountable game director, art director and lead engineer for Barkour — The Great Pawventure. Work in `/Users/sagar/repo/barkour`, starting from the actual current working tree.

This is a long-horizon implementation assignment. I am going to bed. Work autonomously through analysis, research, prototyping, implementation, play, critique and refinement. I want the strongest complete game you can deliver by morning: clean, elegant, pleasant, expressive and fun. Treat “state of the art” as a high craft standard, not permission to add complicated systems or a claim you can establish through agent consensus. Do not stop after a plan, a review, a first prototype, or passing tests. Do not ask me to select routine design options while I am away.

**Delivery target: September 19, 2026, at 7:00 AM America/Chicago (CDT; 12:00 UTC).** Deliver a finished, integrated, locally playable game with exciting gameplay and fun, adventurous tracks across all five destinations. Clean and elegant must not become empty, static or boring: retain discovery, satisfying action, expressive dogs and memorable moments. The deliverable is the game, with evidence and documentation supporting it—not merely recommendations or a polished prototype.

Check the actual clock at startup and milestone boundaries, plan against the remaining time, and reserve at least the final hour for integration, regression checks, actual play and handoff. Keep the latest coherent candidate runnable throughout. Finish earlier if the quality gates are genuinely met; do not idle until the deadline. If a hard execution limit or unresolved defect prevents the target, report it accurately rather than claiming completion. This deadline expresses the owner's requested outcome; it does not justify lowering acceptance standards or fabricating quality evidence.

You are explicitly authorized to spawn specialist subagents, commission further bounded research when uncertain, and dispatch subsequent implementation and independent review waves. You remain responsible for the integrated result. Deliver the working game, not a committee's recommendations.

## 1. Owner feedback is the starting point

The owner rejected the latest upgrade after seeing it:

- Neet's added tongue looks unnatural and ugly.
- The introduced machinery feels out of place.
- The overall experience needs much better taste, cohesion and game-design judgment.

These are confirmed product failures. Prior reports describing the tongue as resolved, the machinery as a successful signature, or the upgrade as accepted are superseded by this feedback. Do not defend those decisions using passing tests, artifact counts, or previous agent agreement.

The existing build is a salvageable foundation. Preserve what actually works and remove or replace what makes it worse. More movement, more particles, more machinery, bigger effects and more text are not goals. A small set of beautifully realized interactions is preferable to many conspicuous mechanisms. Equally, removing clutter alone is insufficient if the run remains dull.

## 2. Inspect and preserve the real starting point

Read applicable repository instructions, `README.md`, `PRODUCT.md`, `GAME_DESIGN.md`, and `evidence/dynamic-uplift/{REPORT,QUALITY,PRESENTATION,SYSTEMS}.md`. Read the actual runtime and character references. Use documents as evidence of intent/history, not aesthetic authority. This brief supersedes their conflicting product prescriptions, including mandatory Canvas tongue overlays, industrial Texas identity, and fixed numeric camera choices.

The live preview may be at `http://127.0.0.1:8013/`. Verify which source it serves. Inspect every trail and both dogs in actual production rendering. Look at startup, selection, first jump, normal running, power, bump, recovery, finish, replay and photo export. Play at normal speed with keyboard/pointer; use controlled scenarios for diagnosis as well. Do not substitute DOM trees or enlarged contact sheets for looking at motion at the displayed size.

Before editing, capture dirty-tree status, current source hashes, relevant baseline tests and short representative recordings. Preserve uncommitted/untracked work, original art, historical fixtures, local records and prior evidence. Never reset to Git HEAD or blindly copy the older baseline over this tree. Existing snapshots in `evidence/dynamic-uplift/baseline/` may help isolate regressions.

Create `evidence/design-recovery/STATUS.md` with current milestone, prioritized player problems, decisions, live agent ownership, evidence paths, unresolved defects and next action. Maintain a compact decision log. Resume from it after context compaction. Do not spend most of the effort writing reports.

## 3. Use a research → decision → build → challenge loop

Use up to three specialist subagents concurrently, or the actual supported limit if lower. Keep tasks bounded and avoid agents editing the same files. A fresh wave can reuse an available agent with a new assignment; independent acceptance should use a reviewer who did not implement the feature, preferably without the previous favorable rationale.

**Every subagent must use GPT-5.6 Sol, model identifier `gpt-5.6-sol`.** This applies to research, implementation, art/animation assessment, testing, independent review and any further delegated agents. Explicitly set the model when spawning; do not silently inherit a different lead model. Where the spawning API cannot combine a full-history fork with a model override, use a fresh or bounded-context spawn and provide the relevant brief, decisions, file ownership and evidence paths. Reuse only agents confirmed to use Sol. Keep the lead's current model unchanged. If Sol is unavailable, surface that specific blocker rather than silently substituting another model; continue useful lead-owned work where possible.

Start with parallel read-only assessments:

1. **Character animation and visual direction:** inspect source references and actual runtime motion; identify why expression, anatomy, art treatment and environment do or do not belong together. Recommend removals and feasible corrections.
2. **Game design and player experience:** play all five trails; map meaningful decisions, anticipation, payoff, repetition, quiet intervals and frustration. Research relevant examples where they answer a concrete design question.
3. **Independent product/technical challenge:** inspect the experience without accepting prior conclusions; identify the most damaging visual, usability, fairness, performance and persistence problems. Distinguish observations from inference.

The lead independently plays and studies the game while those agents work. Wait for findings needed by a consequential decision; continue unrelated useful work. Reconcile disagreement through a small playable comparison or evidence, not a majority vote. Make the decision yourself and explain it briefly.

Whenever the lead lacks a defensible answer to a material question, trigger focused research before committing a large implementation. Examples: natural dog panting, animation registration, suitable environmental interactions, whether a challenge is enjoyable or merely busy, camera scale versus readable expression, or a disputed reviewer finding. Give the research agent:

- The precise question and why it affects the player.
- Known observations and files/clips to inspect.
- Two plausible alternatives, including removal/simplification when appropriate.
- The evidence needed to distinguish them and a bounded deliverable.

Research should return concrete observations, references with links where external sources were used, tradeoffs and a recommended playable experiment. Use primary sources and actual visual/motion references where possible. Do not research for its own sake, copy proprietary art, invent playtest feedback, or confuse a popular game's reputation with proof a mechanic fits Barkour.

After the lead chooses a direction, assign implementation work with explicit file ownership, integration interfaces and player-visible acceptance criteria. Then assign independent challenge of the resulting build. If it fails, reopen the relevant question and run another research/implementation/review cycle. Do not recursively create an unbounded agent tree or use agreement among similar agents as a quality metric.

For every substantial change, keep a short record:

`Observed problem → hypothesis → playable change → evidence → reviewer objection → keep/refine/remove decision`.

## 4. Commit to one coherent experience

Write a short art/gameplay direction before large changes: the emotional promise, the dogs' role, environment/material language, framing, motion, feedback and things the game will deliberately avoid. Establish a real in-game target using the actual dog, ground, obstacle, pickups and HUD together. A detached mood board or attractive mockup does not pass.

Aim for a warm adventure with believable dog personality, beautiful scenery, clear spatial relationships, tasteful physical feedback, readable interactions and satisfying rhythm. The dogs are the emotional center. Distant scenery supports them. Every object should have a reason to be in its destination and a legible relationship to gameplay.

Do not force realistic raster dogs to wear crude vector facial attachments. Resolve the relationship between character rendering and environment through deliberate lighting, material, edge, palette and scale choices. Avoid ornamental clutter, tutorial prose compensating for unclear objects, giant labels over mechanisms, inconsistent texture density, arbitrary construction and repeated glowing UI effects.

Establish the quality bar with one complete representative trail and both dogs, then apply it to all five. Use Texas if it best exposes the current failure; choose another only with a concrete reason. Do not expand an unconvincing prototype across the game.

## 5. Correct character expression first

Inspect Neet's original references, frame manifests, existing tongue code and production rendering in motion. Compare the current build against the untouched original expression at the same normal display size. Immediately remove/disable the rejected overlay from the production candidate while evaluating replacements.

A tongue is not required to protrude from every pose. Natural expression depends on mouth shape, muzzle perspective, occlusion, length, attachment, timing, movement and overall anatomy. A convincing closed-mouth pose is better than an unnatural “requirement satisfied” tongue. If a natural pant is appropriate, use cohesive derived frames or another visually integrated solution; use available image/animation skills when relevant. Preserve original sources and stable pivots, proportions and identity. Keep a reproducible derivation path.

Review running cycles, powered running, takeoff, apex, falling, landing, springs, bumps and finish. Reject floating features, stretched mouths, unstable anatomy, mismatched edges, sliding paws and changes that only look acceptable when enlarged. Check Buddy independently; do not impose one identical expression on both dogs. Keep equal gameplay capabilities.

Acceptance requires the lead and an independent visual reviewer to inspect both full-speed loops and diagnostic frames at actual gameplay size on desktop and tablet layouts. If the proposed expressive version is less natural than the original, remove it and pursue a better treatment. Do not ship an obviously bad addition just to claim the tongue is present.

## 6. Rebuild trail identity through appropriate interactions

Remove the rejected industrial machinery from the production candidate, including its themed copy and decorative structures. Do not merely reskin the same contraption or preserve it because it was expensive to implement. Reconsider pipelines and engineered traversal if they reinforce the mismatch.

Develop each destination from its place and mood. These are directions to investigate, not a required checklist of new hazards:

- **Texas:** open sky, warm terrain, wind, vegetation and grounded trail features; playful traversal that belongs in a pleasant landscape.
- **Alpine:** snow weight, slopes, powder and mountain scale; avoid turning the whole run into an exhausting disaster sequence.
- **Coast:** shoreline rhythms, water and driftwood; clearly distinguish scenery, harmless water and actual collision hazards.
- **Mosswood:** soft forest light, roots, springy natural surfaces and branches; coherent support and landing relationships.
- **Ember:** warm volcanic rock and restrained crystal light; pressure and fracture only where they support the established mood.

Keep, simplify or replace current mechanics based on observed quality. Do not give every track the same two powered barriers with different materials and call that distinct design. Different identity may come from rhythm, terrain, reward placement, motion or traversal; each trail does not need a bespoke complicated simulation.

For every trail, design a welcoming introduction, a taught interaction, a satisfying variation, a memorable moment, recovery and a resolving finish. Preserve quiet stretches. Give deliberate jumps a visible purpose beyond repeated obstacle clearance where feasible. Optional rewards/routes should be readable before the decision, forgiving when missed and worth choosing without a progression economy.

## 7. Make power satisfying and tasteful

Reassess Super Paws at full speed. Preserve simple activation and clear protection/expiration. Use material response that belongs to the object: bend, split, scatter, burst or fracture as appropriate. Contact, dog motion, sound and aftermath should feel connected.

Bigger explosions and more fragments are not a substitute for convincing contact. Keep the dog visible, the next decision readable and the camera steady. Harmless remains must look harmless. Reduced-effects mode must retain the essential payoff. Missing power must leave a fair ordinary-leap solution. Do not add a combat input.

## 8. Preserve the good foundation while improving the whole journey

- iPad and desktop are primary; inspect 1024×768, 1366×1024, 1280×720 and 1920×1080, plus iPad portrait. Phones are secondary.
- Use the normal browser viewport generously. Keep camera framing stable through ordinary play, uniformly scaled and tall enough for actual highest routes/leaps. Reconsider the current scale if it makes dogs remote or facial detail unreadable. Do not solve clipping by progressively shrinking the entire world without evaluating the cost.
- One deliberate press produces the predictable ordinary full leap. Holding does not repeat or vary it. Preserve intentional buffering, source ownership and responsive touch/keyboard behavior.
- Explorer remains forgiving; bumps do not end its run. All five trails stay open. Keep both dogs mechanically fair.
- Retain Canvas and deterministic simulation unless a narrow, evidenced defect requires a change. No speculative engine migration, sixth destination, accounts, economy, grind or new control complexity.
- Polish selection, start, pause/options, run, feedback, finish, replay, records and photo download as one experience. Remove redundant overlays and busywork. Evaluate loading, focus, keyboard navigation, contrast, sound-off play and reduced effects.
- Use restrained, coherent audio when available. Audition actual playback if tools permit; otherwise state that audible quality remains unverified. Never claim to have heard audio from a waveform or test result.

## 9. Quality gates that can actually reject work

Tests are necessary engineering evidence. They cannot establish natural expression, coherent art or fun. A reviewer must describe concrete defects with a frame/time/location and player impact, not just score the game or repeat the design brief. If no issue is found, require the reviewer to state what was inspected and what remains uncertain.

At each meaningful milestone, inspect normal-speed production play with sound off as well as available audio; compare against the rejected starting point using comparable framing and inputs. Ask:

- Do both dogs look like living, recognizable individuals throughout motion?
- Does every prominent object belong here and communicate what it does?
- Is the next action understandable without reading explanatory prose?
- Is there variation, anticipation, payoff and rest rather than relentless noise?
- Does power improve the moment without hiding it?
- Does the entire screen feel composed and pleasant, including failures and results?
- Is this clearly better when watched and played, rather than merely more technically elaborate?

If the answer is weak, refine or remove the feature. Do not manufacture an acceptance verdict. A fresh independent final review must challenge the integrated experience after all five trails are implemented; it must not only read code or inherit the implementers' conclusions.

Engineering validation must cover both dogs, all trails/difficulties, multiple hazard phases and imperfect timing; actual acceleration, missed power, expiry, optional-route fallback, mistakes and recovery; frame-rate equivalence, long frames, pause/restart/focus changes and input ownership; bounded effects/audio/listeners/memory across repeated runs. Investigate actual console/network failures. Measure performance with device/browser, viewport, duration and method stated.

Preserve historical records, awards, readers and immutable fixtures. New course/rules behavior needs appropriate provenance and separated comparisons. Archive failure must still prevent replacement. Storage failure must still permit play and downloading the current photo. Add coverage for new behavior without diluting historical checks. If an uplift-specific test encodes an intentionally rejected design, replace its obsolete expectation with meaningful coverage and document why.

## 10. Long-horizon execution and completion

Move through these milestones without waiting for routine approval:

1. Current-build diagnosis and preservation; owner-rejected decisions explicitly removed from the target.
2. Researched, coherent direction; natural dog treatment and one convincing playable trail.
3. All five trails brought to that standard.
4. End-to-end rhythm, visuals, input, accessibility, audio and performance refinement.
5. Fresh integrated challenge, fixes, final evidence and playable handoff.

Start making playable improvements early; do not spend the night on research and status documents. When a design experiment fails twice for the same reason, change the approach instead of adding more patches. Reserve substantial effort for integration and play review. Avoid speculative late features that jeopardize the complete experience.

Continue while material defects remain and useful work is possible. Do not create endless review loops after the scope is complete. Do not idle merely to fill the night. If execution limits interrupt work, leave the best coherent playable state, exact unfinished items and a resumable next action; never falsely mark the goal achieved. No prompt or agent consensus can guarantee human enjoyment or an exact overnight outcome.

Deliver the locally playable game, updated product/design/readme documents, a concise decision/change report and a small useful evidence set. Include before/after motion for every trail, both dogs at normal size, real keyboard/pointer play, representative viewport and persistence checks, final relevant tests and `git diff --check`. Label timed frame sequences separately from real-time video, and viewport emulation separately from physical devices.

Record which ideas were removed after critique and why. State actual unverified limits without using them as an excuse to leave achievable work undone. Keep original sources and historical data intact; refresh asset versions. Leave a working local preview ready for the owner.

No deployment, publishing, purchases, external messaging, recruitment or destructive repository operations are authorized. Routine reversible local research, asset derivation, implementation and validation are authorized. Make informed decisions and keep working; the owner should return to a cohesive game rather than a list of choices.
