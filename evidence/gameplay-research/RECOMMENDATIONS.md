# Barkour: simpler controls, more interesting decisions

**Recommendation, September 18, 2026:** test one fixed-height jump as the default. Build excitement through readable timing, choosing whether to jump, real alternate terrain, and a few dog-specific moments. Add a new destination only after a small encounter demonstrates a new kind of decision.

This revises the earlier recommendation to add tap/hold. That was a design hypothesis; implementing it and passing tests did not establish that it improved play. The owner's difficulty noticing the difference is real feedback worth investigating. No production control, course, score or record was changed during this analysis.

## Why the jump can feel indistinct

Production starts both taps and holds at the full jump impulse; an early release cuts the rise. Release only changes the trajectory during roughly the first **194 ms**. The measured 120 Hz behavior is:

| Release after press | Height above ground | Difference from full height at 390 px portrait |
| --- | ---: | ---: |
| 50 ms | 170.05 world px | 50.11 CSS px |
| 100 ms | 211.86 world px | 30.93 CSS px |
| 150 ms | 249.55 world px | 13.64 CSS px |
| 175 ms | 266.84 world px | 5.70 CSS px |
| 200 ms or longer | 279.27 world px | 0 |

These are production-code simulations, not measurements of the owner's finger or typical human tap times. The mathematical difference is large for extremely early release but converges quickly. Both versions initially rise together, so the distinction is not immediate. The pipeline/photo springs intentionally ignore release entirely; if the owner is comparing those in the Phaser slice, identical launch heights are expected. [Measurements](jump-measurements.json), reproducible with `node evidence/gameplay-research/measure-jumps.cjs`.

The existing **Fixed leap · no holding** option already provides a useful baseline: press immediately produces a full leap, release does not change height. It should be presented as a normal candidate control, not treated as an inferior way to play. Initially keep the existing full arc so authored clearance remains valid; do not shorten it and silently break spacing. One press means one jump, not automatic repeated bouncing while held.

## What the research can actually tell us

There is no credible broad fixed-versus-variable player-preference study in the sources reviewed. Successful examples support both approaches. Canabalt's creator describes carefully tuning variable height, generous collision and recovery; this is strong evidence that variable jumping can work, not evidence that Barkour needs it. [Adam Saltsman, Tuning Canabalt](https://www.gamedeveloper.com/design/tuning-canabalt).

Nintendo's one-finger Mario runner combines simple input with authored acrobatic routes; its reception cannot isolate jump-height preference from level design, brand, price or other controls. [Nintendo's Super Mario Run description](https://www.nintendo.com/en-gb/Games/Smart-device-games/Super-Mario-Run-1140496.html). Geometry Dash and Alto illustrate other ways to obtain mastery from a simple input, but their audiences and consequences differ from Barkour. The [controls research](CONTROLS_RESEARCH.md) separates those comparisons, developer evidence and individual player anecdotes.

Accessibility guidance supports reducing input demands and providing alternatives; it does not show that everybody dislikes brief holds. Fixed jump still requires timing, so it is not automatically accessible to every player. [Microsoft's input guidance](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107).

**My inference:** the burden of proof should be on retaining variable height as Barkour's main control. It needs a useful choice players can perceive, intentionally execute and enjoy. A fixed arc can still offer timing, route and risk mastery.

## What is already there—and what is missing

The current five v3 courses already have rolling hazards, patrolling crabs, phased crystals, launch surfaces, Flow, practice, rosettes, Super Paws and finish photos. Texas already has a physical elevated run and recoverable gap. Those should not be proposed again as new features.

However, the course compiler currently emits **one star/Super Paws and zero shield/magnet pickups per active v3 course**. Shield/magnet still exist in the underlying systems and older v2 layouts. Current documentation overstates what players encounter. Reconcile that deliberately: either restore purposeful encounters or simplify the claims; adding icons or more powers would not solve it.

All five high-route gates use the same height threshold/rejoin grammar, with especially similar reward shapes on the four non-Texas courses. Changing a hazard's appearance or motion does not guarantee a new decision if a full leap remains the same answer. See the [current manifest audit](GAMEPLAY_AUDIT.md).

## Five priorities

| Order | Proposal | What the player decides | First bounded test / principal risk |
| --- | --- | --- | --- |
| 1 | **One predictable ordinary jump** | When to take off, rather than how long a brief touch lasted | Compare existing fixed and variable modes on the same short course. Risk: losing meaningful early landings or precision collection; measure that rather than assume it. |
| 2 | **A clearly marked “run through” hurdle** | Jump the log, then deliberately stay grounded through a tunnel | Prototype one tunnel with a ground-level treat trail, enough landing time and a friendly bump/fallback. This is a new overhead collision/visibility rule, not a reskinned ground obstacle. Risk: obstructing the dog or creating an unavoidable full-jump collision; test silhouette, approach and recovery. |
| 3 | **A real high path with a worthwhile safe route** | Jump onto/continue an elevated route, or stay/drop to ground | Extend the existing pipeline idea into one optional dogwalk/log route with distinct visible rewards and safe ground. Existing support code can help; merely adding another high rosette is not enough. Risk: a decorative gate pretending to be physical terrain, or an unclear way to enter/leave. |
| 4 | **A short fetch moment** | Intercept a visibly bouncing ball in the air or meet it after a bounce | Prototype a deterministic moving target on a safe 8–10 second segment, with a clear catch/miss result and optional retry. No new button, inventory or required trick animation. Risk: just renaming a treat; retain it only if the moving interception creates a remembered timing choice. |
| 5 | **Distinct encounter rhythms before more full tracks** | Read a patrol, land and reset, then make the next jump; or trust a visibly harmless phase and keep running | Retune one existing Coast/Ember beat with a safe introduction, variation, combination and rest. Preserve preview time and avoid blind rapid tapping. Risk: higher input frequency mistaken for excitement. |

My best *new-track candidate* is **Dog Park Agility**: readable hurdles, tunnels and an optional raised dogwalk naturally explain jump/run/high-route choices and fit Buddy/Neet. Prove a 30–45 second excerpt first; do not build a whole sixth destination yet. **Harbor Docks** with predictable moving landing targets is a later, higher-cost candidate requiring moving-support collision. **Rooftops** could explore early/late route timing, but is weak if it only reskins the pipeline. These are concept hypotheses, not researched player requests.

Simplify before expanding: keep Flow passive; give a run one clear suggested goal; retain existing stars/rosettes/photo keepsakes without adding another progression system. Do not add swipes, double-tap, charged jumps, currency, unlock gates or several new powers just to create apparent depth. Do not merge historic fixed/variable scores: keep old categories/archives readable, and version any genuinely changed control/course contract.

## The next experiment

**First isolate the control question.** Compare existing fixed and variable modes on identical 30–45 second geometry, pacing, rewards and equivalent instruction presentation. Include an ordinary hurdle, an optional high reward, an automatic launch and the recoverable pipe gap. Identify automatic-launch trials separately so they do not contaminate height comparisons. Do not add a special ring tutorial only to one condition and attribute its benefit to the control itself.

Then, using the better-understood control, test **one** new encounter—my choice is hurdle → landing recovery → run-through tunnel → optional dogwalk. This separates control clarity from content improvement. Any enhanced variable-jump teaching/physics is a third follow-up condition, not a silent change to the original comparison.

Use 8–12 counterbalanced formative sessions, including casual phone players and experienced players. Observe unprompted first runs, then ask for intended actions, reasons for misses, useful decisions and which version they would voluntarily replay. Record press duration only with consent; capture device information. Report confusion even when it invalidates a person's understanding of the mechanic: discoverability is itself a result. No participant study has yet been conducted, and agents are not a replacement for one.

Predeclare decision criteria: favor fixed if it improves predictability without removing valued mastery; keep variable central only if players deliberately use different arcs for a benefit they can explain. Report paired counts and exceptions, not a made-up market preference percentage. Recurring confusion among even a few participants prompts revision. Same-session retries are not retention.

## Ready-to-use next prompt

[NEXT_GAMEPLAY_PROMPT.md](NEXT_GAMEPLAY_PROMPT.md) contains a copy-ready brief that delegates research, gameplay critique and evidence review, requires current-code measurements, limits recommendations to five, and stops at a concrete experiment proposal. Production remains unchanged.
