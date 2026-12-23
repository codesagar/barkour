# Barkour jump-control research

**Research date:** 2026-09-18  
**Decision in scope:** whether Barkour should keep `tap for a low hop / hold for a full leap`, or make every ordinary press produce the same jump.

## Recommendation

Make a single, fixed-height jump the recommended baseline candidate for the next playtest. Retain the existing variable mode as an isolated comparison condition; do not change production categories. Trigger it on **press**, keep the existing jump buffer, and design mastery around **when the player presses**, terrain, and route choice. Do not start a jump on release and do not add a charge meter.

This is a recommendation for Barkour's current audience and course, not a claim that players generally prefer fixed jumps. The research found successful games on both sides and no credible population-level comparison of fixed versus variable jump height. Super Mario Run and Canabalt use hold duration to add control; Geometry Dash's basic cube jump has a consistent arc and holding repeats it; Alto's Adventure uses a tap for the jump and reserves holding for a clearly different trick. Popularity, ratings, or downloads cannot isolate which control detail people preferred.

Barkour's evidence is more decision-relevant than those analogies: the owner cannot reliably perceive the distinction, the game targets casual and first-time players, both modes already have equal course capability, and the distinction is compressed into a short release window. If later observation shows players deliberately using low hops and enjoying that choice, variable height can return as an opt-in mastery control rather than a second record category presented before play.

## What Barkour currently does

- A press immediately launches at `-960`; in variable mode, releasing while upward velocity is faster than `-640` clamps it to `-640` (`js/character.js`, `js/game.js`, `js/input.js`). Fixed-leap mode simply ignores release. This is a **press-to-jump, release-to-cut-the-rise** system, not a hold-to-charge/release-to-jump system.
- With gravity `1650`, release stops changing the trajectory after about **194 ms**. Production-physics sampling at 120 Hz measured apex heights of 170.05 world px at 50 ms, 211.86 at 100 ms, 249.55 at 150 ms, and 279.27 at 200 ms or a full hold. On the 390 px portrait mapping, the 150 ms and full-hold apexes differ by only **13.64 CSS px**. See [`jump-measurements.json`](./jump-measurements.json). These are simulations, not measured human touch durations.
- A true immediate release is visibly lower (124.11 versus 279.27 world px), so the underlying mechanic is not mathematically broken. The practical issue is that ordinary releases near the end of the short sensitivity window converge on the full leap.
- Automatic launches intentionally ignore release. The Texas pipeline booster, Alpine powder launch, Mosswood rebound, and finish-photo spring therefore cannot demonstrate tap-versus-hold height. If the current Phaser spike uses automatic springs, comparing jumps there will correctly show little or no input-duration difference.
- The current design promises equal capability for fixed and variable control, and automated paths already cover both. That weakens the case for making a subtle second dimension part of the default: the course does not need it for completion.

## Comparable control semantics

| Game | Verified input semantics | What the example establishes | What it does **not** establish |
|---|---|---|---|
| **Super Mario Run** (2016) | Mario auto-runs; tapping jumps; short and long presses produce lower and higher jumps. Nintendo framed the design around one-handed mobile play. | Variable height can preserve expressive platforming inside one touch input when courses are authored around it. | Its sales, reviews, or brand do not prove casual players prefer variable height. The game also adds vaults, spins, wall jumps, pause blocks, and character abilities, so the jump cannot be evaluated in isolation. |
| **Canabalt** (2009) | Press starts a jump immediately; holding sustains upward velocity for up to 0.35 s, with a distinct first 0.08 s hop treatment. Its creator also tuned small hitboxes, late-jump forgiveness, speed-dependent gaps, and rest spacing. | Variable height can feel legible when the low-hop/full-leap difference and the environment are tuned as one system. Forgiveness is part of the control feel. | “One button” does not mean “one fixed outcome,” and the game's influence is not a controlled preference test. |
| **Geometry Dash** (2013) | The in-game instructions say “Tap the screen to jump. Hold down to keep jumping.” The basic cube's hold repeats a consistent jump on contact; other forms change the meaning of hold. Practice mode and authored rhythm provide mastery. | Fixed ordinary jumps can support a very high skill ceiling when timing, repetition, level rhythm, and rapid retry carry the depth. | Its intentionally demanding audience and death/retry loop are a poor direct match for Barkour's friendly one-minute adventure. Store review percentages do not identify a preferred jump model. |
| **Alto's Adventure** (2015) | A tap performs the basic jump; continued hold performs a backflip. The publisher describes an “easy to learn, difficult to master one button trick system.” | A fixed jump can stay simple while hold has a separate, visible, meaningful verb. Depth need not come from subtly modulating jump height. | Barkour should not copy the backflip: adding another midair verb would expand scope and could make the dog harder to read. |

The useful pattern is not “tap wins” or “hold wins.” Each successful game makes the consequence of input duration readable and makes the course grammar depend on it. Barkour currently labels tap/hold as a central choice while also guaranteeing every route works with fixed leap; that leaves the duration mechanic with cost but little necessary purpose.

## Preference evidence and its limits

There is no sound basis here for saying most mobile players prefer fixed-height or variable-height jumps.

- Apple's current game guidance says to provide strong defaults, teach through play, use the platform's familiar interaction, and help players personalize controls. Its accessibility guidance favors the simplest gesture for frequent actions and suggests control assistance or reaction-time options. This supports a fixed default plus tested alternatives; it is guidance, not a player-preference survey.
- Microsoft's Xbox Accessibility Guideline 107 says input duration itself can be a barrier and recommends an alternative when prolonged presses are required. Barkour's holds are brief, so this does not prove they are inaccessible; it does support keeping full completion available through a single press.
- Direct player discussions show both the value and discoverability cost of hold semantics. In a 2022 Alto's Odyssey tutorial thread, a player explicitly asked whether the required backflip meant “tap and hold”; in a 2026 Geometry Dash thread, a long-time player described unintended holds creating unwanted follow-up jumps. These are individual troubleshooting anecdotes, not samples from which to infer a majority.
- A developer deep dive on Action Henk argues that variable height adds decisions and mechanical depth. That is credible contrary evidence against declaring fixed jump universally superior. Its implication for Barkour is conditional: keep variable height only if players can perceive it and the course asks them to use it deliberately.

## Barkour-specific design direction

### Fixed baseline

Use the same ordinary jump arc across difficulties and destinations; speed and authored spacing remain separate. Keep takeoff immediate on `pointerdown` / `keydown`, preserve the 160 ms landing buffer, and retain forgiving collision margins. Use the current full-leap arc initially because the authored fixed-leap paths already pass; retune only after watching people overshoot or lose sight of Buddy/Neet.

Replace “tap low / hold high” decisions with press-timing decisions:

1. **Early versus late takeoff:** put an optional treat or rosette near the leading or trailing edge of the same safe arc. The player chooses the landing location by timing, not by guessing how long a brief press lasted.
2. **Jump versus stay grounded:** pair a safe airborne reward with a ground ribbon, shield, or magnet trade so both choices are visible before the obstacle.
3. **Terrain-owned variation:** ramps, pipeline boosters, powder launches, bounces, falling platforms, and gaps can change the resulting arc, provided their launch state is visually and textually distinct. The environment owns the variation, so the same input stays predictable.
4. **Readable chains:** use two or three obstacles whose spacing creates a rhythm: single jump over a close pair, land-and-jump, or deliberately bypass a launch surface. Geometry Dash demonstrates timing depth; Canabalt demonstrates the need for reaction cushions and recovery spacing.

If a later product decision consolidates new runs onto one control contract, keep historic fixed/variable records readable in their original categories. Never merge or relabel their scores. Version any changed course/physics contract and keep experimental runs out of production records.

### If variable height survives a playtest

Keep press-to-jump/release-to-cut semantics, but make it unmistakable: widen the useful release window, increase the low/full visual and airtime separation, and introduce it with one obstacle that cannot be confused with an automatic launch. Give immediate feedback such as `HOP` / `LEAP` during the teaching beat and ask the player afterward what they believed their input changed. Do not merely add more instruction copy to the present physics.

Treat variable height as successful only if first-time players can, without coaching:

- explain that releasing early makes Buddy/Neet land sooner;
- intentionally produce both arcs twice;
- name a course situation where each arc helps; and
- say the extra control is enjoyable rather than accidental work.

If those checks fail, use fixed jump and spend complexity on track-specific hazards and meaningful route choices.

## Small comparative playtest

Use the existing 8–12 participant protocol as a directional product test, not a statistical preference claim. Counterbalance order: half play fixed first, half play variable first. Give each person the same short course twice per mode and do not explain the difference before the first run.

Capture input-down duration, actual apex, damage, chosen line, restarts, and whether the run used an automatic launch. Then ask: “What did holding longer change?”, “Which version felt more predictable?”, “Which gave you useful control?”, and “Which would you choose for another run?” Record preference alongside understanding; misunderstanding is itself valuable evidence about discoverability, not a reason to discard negative feedback. Report raw counts and quotes with the tiny sample size; do not turn them into a market-wide percentage.

Ship fixed as the baseline if variable does not clearly win on **both** comprehension and useful intentional use. A split preference is a reason to retain an accessibility option only if maintaining two course/record contracts is worth the product cost.

## Sources

1. Nintendo, [Super Mario Run official site](https://supermariorun.com/en/index.html), released 2016; current page accessed 2026-09-18. Official description of auto-running, tapping, one-handed play, course and character variation.
2. Matt Peckham, [“Shigeru Miyamoto Explains Nintendo's New iPhone Game”](https://time.com/4594652/super-mario-run-shigeru-miyamoto-interview-iphone-apple-2016/), *TIME*, 2016-12-08. Developer interview on choosing one-handed jump control for a broad audience.
3. Matt Peckham, [“Check Out This Sneak Peek at Super Mario Run”](https://time.com/4594610/super-mario-run-gameplay/), *TIME*, 2016-12-08. Hands-on confirmation that longer presses produce higher jumps. This was a pre-release press demo, not longitudinal player research.
4. Adam Saltsman, [“Tuning Canabalt”](https://www.gamedeveloper.com/design/tuning-canabalt), *Game Developer*, 2010-09-03. Creator-authored implementation and tuning details for variable-height jumping, hitbox forgiveness, gap generation, and rest cadence.
5. RobTop community documentation, [Geometry Dash settings: in-game “How to play” text](https://geometrydash.wiki.gg/wiki/Settings), current page accessed 2026-09-18. Reproduces the game's instruction “Tap … to jump. Hold down to keep jumping.” Community-maintained, so used only to verify control semantics.
6. RobTop Games, [Geometry Dash on Steam](https://store.steampowered.com/app/322170/Geometry_Dash/), released 2014-12-22; accessed 2026-09-18. Official product page confirming rhythm platforming, practice mode, high challenge, and authored/user levels. Review counts are not used as control-preference evidence.
7. Noodlecake Studios, [Alto's Adventure](https://noodlecake.com/games/altos-adventure/), released 2015; accessed 2026-09-18. Publisher page describing the one-button trick system and mastery goals. [AppUnwrapper's 2015 review](https://www.appunwrapper.com/2015/02/19/altos-adventure-review/) is used only to disambiguate tap-to-jump from hold-to-backflip semantics.
8. Apple, [Designing for games](https://developer.apple.com/design/human-interface-guidelines/designing-for-games/) and [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility), updated 2024–2025; accessed 2026-09-18. Guidance on defaults, teaching through play, simple gestures, personalization, reaction time, and control assistance.
9. Microsoft, [Xbox Accessibility Guideline 107: Input](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/107), current page accessed 2026-09-18. Guidance on duration, timing, alternative inputs, and single-press digital access.
10. Roel Ezendam, [“Game Design Deep Dive: Action Henk's jump physics”](https://www.gamedeveloper.com/design/game-design-deep-dive-i-action-henk-s-i-jump-physics), *Game Developer*, 2015. Developer case for variable height as a source of player decisions and mechanical depth.

### Player anecdotes, kept separate from general evidence

- Reddit / r/AltosOdyssey, [“please help me”](https://www.reddit.com/r/AltosOdyssey/comments/t1o2fg/), 2022-02-25. One player's tutorial/control confusion.
- Reddit / r/geometrydash, [“Any way to fix this?”](https://www.reddit.com/r/geometrydash/comments/1q5k83l/any_way_to_fix_this/), 2026-01-06. One long-time player's unintended hold behavior and community workarounds.

