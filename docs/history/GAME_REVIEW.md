# Barkour: independent game design review

**Reviewed:** September 14, 2026  
**Scope:** Current local adventure build; recommendations only.

## Verdict

Barkour has a likable identity, appealing dogs, a welcoming menu, and a reliable basic runner. Its biggest remaining weakness is that it asks almost the same question repeatedly: **when should I perform this same jump?** Five destinations currently provide more visual variety than mechanical variety.

The next investment should be **one exceptional, replayable Texas course**, with a distinctive sequence of challenges and a coherent art treatment. Prove that course is fun before multiplying its content across five worlds. More destinations, particles, currencies, or power-up types by themselves will not solve the current repetition.

This is a product assessment, not evidence of likely chart performance. Audience response must come from human playtesting.

## Evidence and limits

- Read the current design notes, README, course generator, physics, character rendering, game loop, input, audio, UI, CSS, and relevant tests.
- Inspected the live desktop menu, Texas gameplay and jumping, pause flow, and Alpine menu art in a separate temporary browser tab. Closed that tab afterward; did not finish a browser course, change character/sound preferences, or save a new course record.
- Independently ran `node --test tests/game.test.cjs`: **12/12 tests passed**. The simulated runner completes all 30 course/dog/difficulty combinations with three stars using a common apex-timing rule.
- Did not perform a full human play session, mobile hardware profiling, audio listening evaluation, accessibility audit, or retention study. Recommendations about excitement, comprehension, and replay motivation below are hypotheses to validate.

**What the tests establish:** These layouts are traversable under tested inputs, major systems behave as expected, and the simulation is consistent across tested update rates. **What they do not establish:** Whether players understand the timing, find the game exciting, enjoy its sound, willingly replay, or return later. The automated runner knows obstacle positions directly; a player must recognize and interpret them on screen.

## Strengths to preserve

- **Buddy and Neet are the emotional center.** The recognizable, detailed dogs give this game more personality than a generic runner avatar. Keep their identity and animation assets.
- **Welcoming art direction and writing.** The warm palettes, destination previews, affectionate finish language, and simple menus form a promising identity.
- **Low input burden.** One-button jumping, immediate pointer response, buffered landing input, recoverable damage, and pausing on focus loss make the game approachable.
- **Finite, repeatable courses.** A visible finish, deterministic layouts, and all destinations open give players a clear goal without unnecessary grind.
- **Useful engineering foundation.** Fixed-step simulation, separated art/course/UI modules, and regression coverage make iterative design feasible. There is no demonstrated reason to rewrite the engine now.

## Top five improvements

Effort is relative: **Small** = contained adjustment; **Medium** = several connected systems or an asset pass; **Large** = new mechanics plus authored content, art, and iteration. These are scope estimates, not delivery promises.

| Priority | Improvement | Expected impact | Effort |
| --- | --- | --- | --- |
| 1 | Author courses with changing rhythms, choices, and a finale | Very high: gives each run memorable moments and each destination a reason to exist | Large |
| 2 | Match world art and audiovisual feedback to the dogs | Very high: improves visual coherence, physical presence, and perceived quality | Large |
| 3 | Add skill expression and make powers change the player's plan | High: creates agency beyond repeating one jump | Medium–Large |
| 4 | Design an actual mobile play experience and clearer onboarding | High for a broad audience: improves readability and first-run success | Medium |
| 5 | Build replay goals around demonstrated mastery | High after the core course is fun: gives players a meaningful next attempt | Medium |

### 1. Build courses, not just obstacle sequences

**Observed:** `js/tracks.js:42–60` cycles each destination's three obstacle types, repeats the same five-treat arc, and inserts a shield at the start, magnet around one-third, and Super Paws around two-thirds. All hazards use static ground-level collision boxes. A cactus, pine, or crystal changes the silhouette and dimensions, but not the basic response. Ground height stays fixed throughout every course.

**Recommendation:** Replace the single spacing loop with authored sections using a small reusable library of obstacle patterns. Use an introduction → variation → combination → release → finale structure. Preserve safe recovery windows inside those patterns rather than forcing uniform gaps everywhere.

Possible mechanical identities, to prototype one at a time:

| Destination | Signature challenge | Memorable set piece |
| --- | --- | --- |
| Texas | Clearly telegraphed rolling tumbleweeds; optional higher treat arcs | A canyon approach ending in a safe, spectacular long leap |
| Alpine | Rolling snowballs and clearly marked snowbank launch points | A powder rush beside an avalanche in the background |
| Coast | Crabs with readable movement phases; rising spray as advance warning | A wave chase along a pier |
| Mosswood | Spring mushrooms and optional elevated log paths | A connected canopy route |
| Ember | Pulsing crystal hazards with readable safe phases | A final burst through breakable crystal clusters |

These are proposed mechanics, not existing features. Start Texas with one moving hazard and one optional reward choice. Terrain/platform collision and alternate heights need new engineering and tests; do not silently simulate them with decorative artwork. Keep gravity consistent between destinations and communicate any special surface explicitly.

**Validate:** After a run, ask players to describe its most memorable moment and what changed along the route. Track where they fail and where they stop interacting. Compare replay choice against the current Texas course.

### 2. Commit to a coherent illustrated world

**Observed:** The detailed fur, shading, and natural proportions of Buddy contrast with broad, minimally textured hills and geometric scenery. Texas and Alpine screenshots demonstrate this clearly. Smooth rendering has removed the coarse-pixel clash, but not the difference in material richness. The visible playfield also contains a large amount of empty sky and foreground relative to the dog and hazards.

**Recommendation:** Keep the detailed dogs and develop a softly painted adventure world around them. Start with a Texas art target showing the actual game camera, dog, cactus, ground, pickups, and HUD together. Match light direction, edge softness, texture scale, ground contact, and environmental color. Use more detailed foreground assets, quieter distant layers, and selective atmospheric depth. Do not add equally sharp detail everywhere: the danger must read instantly.

Improve physical presence through terrain-colored landing effects, subtle footprints, dust or snow displaced by paws, and obstacle-specific break effects. Test a slightly tighter game camera while preserving sufficient advance warning. Increase excitement through animation and sound at important moments instead of constant screen shake.

**Audio evidence from code:** `js/audio.js` provides synthesized event tones, with no music or ambient soundscape. Add a melodic identity, restrained environmental layers, material-specific footfalls/landings, and a musical rise into the finale. Coordinate the power-up cue, visual state, and expiration warning. Listening tests are needed; the review did not audition the audio.

**Validate:** Show players representative still frames and short clips without menu context. Test whether dog, obstacle, and scenery appear to belong together and whether hazards remain readable. Profile the real device before increasing texture or effect budgets.

### 3. Give the player a reason to vary their action

**Observed:** Every jump uses the same takeoff velocity and gravity; there is no hold/release distinction. Power-ups sit between jumps and activate immediately. Magnet mostly makes the existing collection task easier, and Super Paws temporarily removes the need to avoid hazards. Speed increases with difficulty, but the generator also increases spacing, preserving much of the same cadence.

**Recommendation:** Prototype **tap for a low hop, hold for a full leap**, retaining the current full-jump clearance as the safe baseline. Pair it with low and high reward paths that make the choice useful. Keep an assisted fixed-jump option and generous input buffering. Do not simply raise the jump again or add several movement buttons at once.

Build memorable situations around the three existing powers before adding more:

- **Shield:** Maintain its safety role; offer an optional challenging reward opportunity where spending the shield can be an intentional choice.
- **Magnet:** Place tempting split treat trails around its segment so its effect is visibly valuable.
- **Super Paws:** Precede a short breakable-obstacle sequence with a clearly communicated pickup. Give smashing its own satisfying feedback, and end the burst in a safe landing/recovery area. Teach that the player's objective has changed temporarily.

Keep automatic activation for the first version. A collectible on an optional route can provide agency without an inventory or extra activation control.

**Validate:** Can a new player explain the effect and adapt during its first appearance? Does an experienced player take a different route or change jump height? Measure successful choices and perceived control, not just power-up collection counts.

### 4. Treat mobile readability as a design problem

**Code-grounded concern, not a device observation:** The gameplay container remains 2:1 while the mobile stylesheet reduces some HUD text to 7–9px. At a 390px-wide portrait viewport with 20px total horizontal shell padding, the nominal playfield becomes about 370×185px. The 224-world-pixel character frame becomes about 52 CSS pixels wide, with the opaque dog smaller still. A menu that fits a phone does not establish that the game is comfortable to play there.

**Recommendation:** Choose and test a deliberate gameplay framing for portrait and landscape. Reserve a large touch surface and stable HUD space. If portrait uses a closer camera, preserve minimum warning time through camera look-ahead or course tuning. Offer landscape/fullscreen without making orientation mandatory. Make pause reliably reachable and keep power timers and health legible.

Teach the first jump with a forgiving interactive encounter, then explain the first power when it matters. Current instructions disappear after four gameplay seconds, close to the arrival of the first hazard. Results and hit feedback always advise jumping earlier; diagnose late versus early jumps before giving that advice.

Accessibility work should include readable text and contrast, keyboard focus in overlays, a no-hold control alternative, and comprehensive reduced-motion behavior. The current reduced-motion flag suppresses several effects, but weather/parallax continue and character landing dust is independent of that flag. The viewport also explicitly disables user scaling; revisit that for menu accessibility.

**Validate:** Run first-time sessions on actual smaller iPhones and midrange Android phones, in both orientations and with sound off. Measure first-obstacle comprehension, accidental taps, pause use, and frame-time consistency. Check a reduced-motion setup and keyboard-only navigation.

### 5. Turn completion into an invitation to master something

**Observed:** Three stars reward finishing, collecting 60% of treats, and taking no heart damage. Passport stars show the best result across difficulties. Scores and times save per difficulty, but the records screen collapses them into a single best score per destination. The retry label says “Chase three stars” even after earning all three. A combo resets after a timeout or damage, but does not explicitly break when a treat is missed.

**Recommendation:** Keep the approachable three-star layer and add a small, optional mastery layer: a perfect treat sequence, one special collectible, a challenging route, and a no-assist medal. Show the exact next goal before the run and how close the player came afterward. Separate difficulty records visibly so harder accomplishments remain meaningful.

Add a personal score ghost or section comparison once deterministic replay/versioning is in place. Avoid presenting time trials as a central skill contest yet: horizontal speed is largely automatic, so completed runs with the same power collection have little timing variation. Give route or boost decisions real influence before emphasizing speed records.

Use themed souvenirs, postcards, or cosmetic flourishes as rewards for mastery. Keep the five base worlds open. Defer currencies, daily chores, online leaderboards, and large cosmetic catalogs until players voluntarily replay the core experience. If account login cannot sync adventure progress, explain its actual purpose or remove it from this flow.

**Validate:** Observe whether players start another attempt without prompting, choose a specific goal, and improve on it. Ask what they would do differently. Only a later return study can establish retention.

## Recommended next milestone: Texas showcase course

Build a 45–60 second Texas course with:

1. A brief interactive introduction and two contrasting challenge sections.
2. One genuinely new hazard behavior: a telegraphed rolling tumbleweed.
3. One optional reward route using a tested jump-height choice.
4. A deliberately authored Super Paws smash sequence and recognizable finale.
5. A complete Texas art pass, coordinated music/effects, and readable mobile framing.
6. Three approachable goals plus one mastery objective, with an accurate retry invitation.

Prototype the mechanics with existing art first. Validate the choices, then finish the art and audio, then test the complete course. Roll the proven structure into Alpine and the other destinations afterward.

### How to decide whether it worked

- **Engineering gate:** Keep the existing regression suite passing and extend it to the new hazard timing, jump-height choices, warning windows, power expiration, and safe paths. Test actual browser input and rendering separately from headless simulation.
- **Performance gate:** Profile representative real phones; aim for stable 60fps where supported, with a quality fallback. Measure frame times, decoded image memory, initial loading, and sustained play. Both character packs currently load before the menu; additional artwork should use an explicit loading/caching strategy. Do not assume compressed asset size represents runtime memory cost.
- **Initial design study:** Recruit roughly 8–12 people spanning casual mobile players and experienced runners. Counterbalance the old and new Texas course to reduce learning-order effects. Observe unprompted replays, failures, route decisions, and power comprehension, then ask for concrete feedback.
- **Success signal:** A clear directional improvement in voluntary replay, remembered moments, and understandable control without sacrificing first-run fairness. A small study guides iteration; it is not statistical proof of retention or chart potential.
- **Next research step:** Test whether those players choose to return on a later day, then expand the audience after resolving the largest problems.

The immediate aim is a run that players finish and immediately want to improve—not simply a larger feature list.
