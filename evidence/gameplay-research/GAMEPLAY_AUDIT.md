# Barkour v3 gameplay audit

**Status:** Design audit of the current local v3 manifests and simulation, September 18, 2026. This is a set of testable hypotheses, not evidence that players find the game fun, readable or replayable.

## What is actually in the current build

The current game is much further along than the older `GAME_REVIEW.md` describes. The active course compiler selects all five v3 manifests; it is not the old generic obstacle loop. The game contains moving roll/patrol/phase hazards, grounded auto-launch surfaces, a Texas elevated pipeline with a recoverable gap, route gates, a timed Super Paws beat, section practice, Flow, and a controlled finish spring.

The course is still a one-axis auto-runner. Outside of pausing, the player can only decide when to press and (in variable mode) when to release jump. There is no steering, manual power activation, braking or lane switch. That is a sound constraint for the audience, but it means every visible system must create a clearly different *timing decision*, not merely a different illustration.

`shield` and `magnet` remain implemented in config, collection and the legacy v2 builder. **Neither appears in any active v3 manifest.** Each v3 course currently places one `star` / Super Paws pickup and no other power pickup. The README and product/design prose promise three powers, a shield trade and magnet trails; that is not current v3 runtime behavior. Treat the manifests as authoritative until the content and documentation agree.

### Active beat map

Coordinates below are Explorer world X (`nominal seconds × 360`). Adventurer uses seconds × 420 and Trailblazer seconds × 480. This makes the locations concrete without pretending nominal time is exact encounter time after acceleration.

| Trail | Distinct active beats (id @ nominal second / Explorer X) | What the player does today |
| --- | --- | --- |
| Texas | `first-hop` 4 / 1440; `first-leap` 8 / 2880; `canyon-fork` 13 / 4680; `tumble-one/two/three` 20/23/26 / 7200/8280/9360; `bridge-run` 38 / 13680; `stampede` 44 / 15840; `golden-arch` 55 / 19800 | Release early or hold; take an optional high gate; time three incoming rollers; stay grounded for pipeline launch, then jump its gap; collect Super Paws low and smash fences. |
| Alpine | `powder-launch` 5 / 1800; `launch-variation` 17 / 6120; `summit-gate` 24 / 8640; `snowball-carry` 31 / 11160; `avalanche-rush` 39 / 14040; `summit-finish` 52 / 18720 | Stay grounded to launch, or jump before it; time a snowball; one generic high gate; stay low for Super Paws. |
| Coast | `first-patrol` 6 / 2160; `patrol-answer` 18 / 6480; `outer-sand` 24 / 8640; `tide-combination` 31 / 11160; `pier-sprint` 41 / 14760; `sunset-pier` 53 / 19080 | Read a crab's moving lane, jump it; make one generic high-gate choice; clear crab then driftwood; stay low for Super Paws. |
| Mosswood | `first-rebound` 6 / 2160; `canopy-choice` 20 / 7200; `second-rebound` 27 / 9720; `root-combination` 35 / 12600; `canopy-bound` 42 / 15120; `forest-opening` 53 / 19080 | Stay grounded for rebound, or bypass it; choose a generic high gate; rebound then clear a grounded obstacle; stay low for Super Paws. |
| Ember | `outlined-prism` 6 / 2160; `solid-prism` 12 / 4320; `returning-prism` 18 / 6480; `prism-gate` 33 / 11880; `prism-break` 41 / 14760; `prism-resolve` 53 / 19080 | Identify harmless/solid/returning phase; jump a solid state; make one generic high-gate choice; stay low for Super Paws. |

This is a promising first set of verbs: **wait/run, jump, release short, stay grounded for launch, take/decline a high line, and smash**. Its weak point is that the choice grammar is repeated. Four trails use the same `routeGate { highY: 505, rejoinOffset: 3.1 }` with the same ground line versus 180/275/330-height reward arc. Their signature is usually a different reason to make the same full leap.

## Is variable jump earning its complexity?

The answer is currently **uncertain, with a strong case for fixed leap as the default experiment**.

The implementation starts every jump at -960 px/s. Releasing only clamps it to -640 px/s; gravity reaches that clamp after **193.94 ms**, so releases after that are mechanically a full leap. An immediate release produces about 124 px height and 0.78 s air time; a held leap produces about 279 px and 1.16 s. A shared live measurement found 50/100/150/175/200 ms releases reach 170/212/250/267/279 px. On a 390 px wide portrait view, the 150 ms versus held height difference is only about 13.6 CSS pixels before camera and animation interpretation.

There is real mechanical separation, but it is hidden in narrow places:

- The 275/300-height apex treats and 300-height route rosettes require the full arc; a hop cannot reach those collision volumes. The automatic -1120 launch can reach its own 255/300-height rewards.
- A short hop has some safe timing windows for low-to-medium obstacles, but a quick local sweep of static collision geometry found no Explorer-speed safe takeoff slot for 112/118-height cactus/pine boxes and no slot for the 113-height crystal box. The active solid Ember prism uses that crystal height. A full leap has deliberately generous obstacle windows in the test suite.
- Most v3 hazards do not punish a full leap. The high gate itself is selected at paw Y < 505, so either a well-timed hop or full leap can take it. The consequence is collection height, not a visibly different route action.
- The current onboarding says “Tap for a low hop” at `first-hop` and “Hold for a longer leap” at `first-leap`, but the first clear feedback for an insufficient hold can be a collision diagnosis. The player does not receive a strong positive signal that a 100–175 ms release chose a distinct useful action.

This does **not** mean short-hop is broken. It means the current course makes the more forgiving full leap the rational default, while the benefit of a short hop is mainly precision collection. That is exactly the pattern likely to feel like an imperceptible control complication to a casual player.

### Recommended control decision

For the next human study, make **Fixed Leap the default condition** and retain Variable Jump as an explicitly labelled experimental/control-access option. Compare equal first-run cohorts:

1. fixed, copy says “Tap to jump”;
2. variable, copy says “Quick tap = hop; hold past the paw-ring = leap,” with a visible ring/arc preview during the first two encounters.

Measure first-obstacle success, whether people can explain how to reach a high rosette, accidental misses of ground powers, voluntary retries, and stated preference. If variable does not create a remembered choice or a voluntary mastery goal for several players, simplify to a single full jump. The engine already supports this path and records modes separately.

Only keep variable as a central promise if one prototype makes it indispensable: a readable **over-under gate** with a low hurdle and a clearly marked high banner/branch. A low hop clears the hurdle beneath the banner; a full leap strikes the banner; a full leap is required by a separately telegraphed gap. This needs a small height-band collision primitive and careful fairness testing. It gives both jump heights a positive, visible job instead of using short-hop only to make treat collection fussier.

## Five current problems worth testing first

| Priority | Evidence from current v3 | Hypothesis | Smallest useful change / study |
| --- | --- | --- | --- |
| 1. Control ambiguity | Release saturates at 194 ms; high rewards are the main full-only use; full leap is the broadly forgiving obstacle answer. | Casual players will either hold every time or fail to form a useful tap/hold model. | Default fixed leap in a counterbalanced first-run test. If testing variable, add immediate arc/ring feedback and one legible height-specific challenge. |
| 2. Repeated route grammar | `canyon-fork`, `summit-gate`, `outer-sand`, `canopy-choice`, and `prism-gate` compile the same highY/rejoin shape and reward heights. | Players may remember “there was a high collectible” rather than why Texas, Coast, Mosswood and Ember played differently. | Replace one gate per trail with a signature-specific commitment; do not add a sixth destination yet. |
| 3. Midcourse power is a scripted pickup, not a plan | Every active v3 course has exactly one Super Paws beat at 39–44 s and two smash obstacles about 2 seconds apart. Shield/magnet choices are absent. | The player experiences a pleasant set piece but has little agency beyond not jumping over the pickup. | Make the approach chooseable: low line collects Super Paws then breaks a reward chain; high line avoids risk but misses it. Keep the ordinary-jump fallback. |
| 4. Signature states mostly ask for another leap | Roll, patrol and phase alter hazard state, yet the common safe response is still “leap.” Launches introduce one good no-jump rule, but their route consequences are thin. | Destination identity is understood visually but does not produce distinctly remembered play. | Turn each signature state into a unique verb pair: Texas wait/jump, Alpine take/bypass launch, Coast observe/commit, Mosswood chain/bail, Ember pass/wait. |
| 5. Product promises overstate active choice density | README/product describe three powers and shield/magnet routes; v3 manifests currently omit those pickups. Flow is score feedback rather than an additional control or route decision. | Players who are taught or marketed a decision may not find it, reducing trust and making the run feel flatter than described. | Either author one meaningful shield and magnet encounter per v3 course, or remove their active-play promises until they return. Do not add more power types. |

## Bounded concepts that deepen the existing one-button game

These are deliberately small prototypes, not a request to rebuild the game or add controls. Each has a player verb, a decision, and a cheap first test.

1. **Texas: tumbleweed alley — wait or commit.** Put two roll objects on crossing approaches, with a safe ground gap between their passes and a high treat line over the earlier one. The player reads motion and chooses an early jump for reward or stays grounded for the later safe window. Prototype by composing the existing `roll` obstacle twice in a single 10-second beat. The meaningful verb is **wait**, which the game currently underuses.

2. **Alpine/Mosswood: launch bargain — take or bypass.** Before a surface, place a low reliable phrase that can only be collected by jumping early and bypassing the auto-launch; let staying grounded launch the player to a rosette and separate high phrase. Rejoin quickly and make both outcomes safe. Existing `surface`, `treatLine`, `souvenir`, and route bookkeeping are enough for the first test. The decision is **take the launch now for a future reward, or keep control now for a certain reward**.

3. **Coast: patrol relay — observe, then land, then jump.** Give the crab a marked patrol lane followed by driftwood at a landing distance that requires two readable beats, with a calm sand interval and a low phrase that confirms the landing. Do not turn it into a blind double jump. Existing `patrol` and static driftwood can prove whether cadence, rather than a new asset, creates excitement. The verbs are **observe / jump / reset / jump**.

4. **Ember: courage window — pass or wait.** Use the existing outlined/solid/warning state to place a ground treat phrase through an outlined prism, then make the next returning prism a clearly timed full leap. A player who jumps at every crystal gives up the ground phrase; a player who trusts the outline earns it. This turns phase reading into a decision, rather than colour/state decoration. The verbs are **pass through / wait / clear**.

5. **Texas pipeline: commit or bail.** The platform and recoverable gap already exist. Add an unmissable visual cue at the pipe end plus two outcomes: jump the gap for a short high phrase and rosette, or deliberately drop to ground for a safe long phrase. Score and result copy should name the choice. Prototype by moving existing treats/rosette and logging pipe-gap outcome; no new movement system is required. The decision is **commit to the aerial line or bail safely**.

Do not evaluate all five together. First compare fixed versus variable on identical existing geometry and equivalent teaching. Then test one changed beat using the selected control, so new content does not confound the control comparison. Keep a pattern only if players can describe their choice without being taught the terminology.

## What to simplify before adding tracks or hurdles

- Do not add another destination while four current high gates share the same spatial and reward grammar. Make the five trails individually memorable first.
- Make fixed leap the simple first-run contract unless the variable prototype proves a player-visible payoff.
- Reconcile shield/magnet documentation with the v3 manifests. Adding an unused power icon, a fourth power, currencies, unlocks or another score meter would increase cognitive load without adding an on-course decision.
- Keep Super Paws, but vary its *approach* and its reward consequence rather than cloning one pickup + two smash objects in each trail.
- Keep Flow passive until it can report a choice the player recognizes. It is useful feedback, but should not be positioned as a substitute for route depth.

## Evidence and limits

`node --test tests/game.test.cjs` passed **62/62** on this checkout. The suite establishes deterministic compilation, declared warning/recovery budgets, separate controls/records, physical launch and platform behavior, safe scripted paths, phase safe state, and other runtime contracts. A local static-geometry sweep and direct physics calculation informed the short-hop observations above.

Those checks cannot establish fun, comprehension, tactile feel on a phone, visual noticeability of jump height, audio quality, voluntary replay or later return. The simulation has perfect access to authored timing; players must perceive cues, form a model, and choose under pressure. The prepared 8–12 person protocol remains the appropriate next evidence gate.

## Reusable analysis prompt

> You are reviewing the **current** Barkour v3 build as a game designer and playtest researcher. Treat `js/tracks.js` manifests and `js/game.js`/`js/character.js` runtime behavior as the source of truth; label README, product prose and older reviews as claims to verify, not facts. First inventory every implemented beat with ID, nominal time and Explorer coordinate, input required, reward, failure consequence, recovery and what changes in the next beat. Then map the actual player verbs and decisions. Identify where different art, hazard motion or copy still collapses into the same action. Analyze tap/hold from the code: initial velocity, release clamp timing, apex/airtime, collision/pickup reach, and whether each jump height has a legible advantage. Distinguish implemented facts, measured simulation facts, design hypotheses, and proposed work. Recommend at most five bounded prototypes; each must name the player verb, the meaningful choice, the beat where it belongs, assets/systems reused, engineering cost, and success/failure observation. Prefer changing one existing beat over adding a new track, currency, button, or power. Include an A/B plan for fixed versus variable jump and state plainly that automated tests can establish mechanical contracts but cannot prove fun, readability, replay, or retention.

## Lead review corrections

- In this auto-runner, “wait” means withhold a jump while continuing to move forward. There is no stop/brake action. The current ground-bound `roll` primitive does not move off the collision lane, so the proposed tumbleweed safe pass cannot be achieved merely by placing two existing rollers. A reliable ground-safe window needs a new off-lane motion/gap design, or the idea must be reduced to early-versus-late jump timing.
- The initial fixed/variable comparison must use equivalent teaching. The visible ring suggestion is a separate improved-variable condition; otherwise the test mixes controls and onboarding changes.
- An over-under obstacle requiring a low hop is unsuitable as a mandatory challenge in a shared fixed-jump course. It needs a safe alternate route or must remain a separate variable-only experiment. It is not the recommended next hurdle; a run-through tunnel following adequate landing recovery preserves fixed-jump feasibility.
- The short-hop static geometry sweep mentioned above was exploratory, not a saved exhaustive active-course replay matrix. Its cactus/pine examples include legacy obstacle types; do not interpret them as proof of failures at particular v3 beats.
