# Integrated midpoint review — recovery-1

Date: 2026-09-18 CDT  
Reviewer: independent product/gameplay/visual review (no prior favorable reports read)  
Verdict: **promising recovery, not yet at the requested final quality bar**

## Scope and method

I inspected the live production candidate at `http://127.0.0.1:8013/` after verifying the served cache-busted recovery scripts (`game.js?v=05e0f5fe4f47`, `tracks.js?v=aab5218f6634`) and the recovery-1 storage namespace in source. I completed all five normal-speed trails with Buddy at 1366×1024 desktop and all five with Neet at 1024×768 tablet landscape. Runs used actual browser time, keyboard Space and pointer activation. I intentionally mixed frequent jumps with grounded stretches to expose optional routes, bumps, recovery and powered contact. Sound was off, so audible quality is unverified. I inspected selection, first interactions, ordinary running, power, missed jumps/grounded passage, finishes, photo cards, named-next-trail replay and return-to-menu behavior.

The desktop Buddy sequence was Texas → Alpine → Coast → Mosswood → Ember. The tablet Neet sequence repeated all five after reloading the latest runtime. Representative real-time captures already present under `evidence/design-recovery/midpoint/realtime/` are useful corroboration, but the judgments below come from direct production play at displayed size, not test output or enlarged stills.

I did not complete a second full five-trail pass with each dog at the opposite viewport, iPad portrait, reduced-effects mode, or audible audio. Buddy was still inspected at the tablet selection size and Neet at desktop selection size; the complete moving runs were Buddy/desktop and Neet/tablet.

## Priority findings

### P0 — The removal pass left repeated low-information intervals; the input often feels incidental

The player regularly spends 10–18 seconds seeing only the dog, ground and looping parallax, while the HUD names an interaction that is no longer visible. This is longer and more frequent than a useful recovery breath.

- **Texas, Neet/tablet, about 17 seconds / 24% (“Canyon fork”)**: the entire frame is dog plus layered hills; no fork, route edge, reward, hazard or foreground landmark is visible. The same happened on Buddy/desktop near 34% and 67%, where isolated tumbleweed or rosette objects arrived only near the right edge after long empty spans.
- **Mosswood, Neet/tablet, about 18 seconds / 27% (“Moss breath”)**: no collectible, spring, root, branch or route is visible. The frame is a repeated row of nearly identical round trees. At 38% in the Buddy run, the HUD said “Canopy choice” while the frame again contained no choice.
- **Ember, Neet/tablet, 27–61% (“Solid prism” → “Prism gate”), roughly 15 seconds**: after the treat arc clears, there is no prism or gate in view, only low-contrast hills and ground. The label advances independently of what the player can currently read.
- **Alpine, Neet/tablet, 4–42%**: after the tiny powder mound passes, a grounded no-input stretch lasts about 15 seconds with little more than snow parallax. The route still completes safely and automatically.

Impact: a one-button runner needs the player to anticipate, choose and then see a consequence. Here, frequent Space presses work as a generic collection strategy, while grounded no-input runs also complete. “Choice” mostly exists in section metadata and treat placement rather than a readable moment. The dog animation is pleasant, but it cannot carry a minute-long trail by itself.

Recommendation: shorten each empty interval or give it one legible, place-specific setup/payoff pair. Preserve real breathing room, but keep the next meaningful object visible early enough to plan. A good target is that the player can usually see either the current consequence or the next decision, with only a few deliberate 2–4 second scenic rests per trail.

### P0 — Optional decisions are commonly readable only as generic treat arcs or medallions

The optional rewards have value (treat count, three souvenir goal, finish photo), but their approach language is weak at normal speed. Most choices enter from the far right as the same gold treat arc plus a circular souvenir badge. At 1366×1024 the dog occupies roughly one seventh of the canvas width; the relevant object is often much smaller.

- **Coast, Buddy/desktop, 35% (“Patrol answer”)**: a gold arc and teal circular shell badge appear, but the shape reads first as another UI-like token rather than a pearl/shell discovery in the landscape.
- **Mosswood, Neet/tablet, 69% (“Root combination”)**: the low star is immediately readable as a reward, but the bent branch/root behind it nearly merges with the repeated tree silhouettes. The safe versus mastery route is not clear before contact.
- **Texas, Buddy/desktop, 67% (“Dry-wash choice”)**: the rosette/star sits near the ground with a few grass marks, but there is no visible alternate route structure; it reads as a collectible passed at the same height as normal play.

Impact: the player cannot reliably decide “safe line or risky reward” before pressing. The collection itself is pleasant, but it does not feel earned through route reading.

Recommendation: stage optional routes with a readable fork silhouette and destination-specific reward holder 1.5–2 seconds before takeoff. Keep the collectible icon, but anchor it to a recognizable path: a snow shelf, tide-pool stones, arching root, dry-wash lip or basalt ledge. Make the safe ground line and high reward line visible in one composition.

### P1 — Natural surfaces exist, but several mechanics still need prose to explain them

The recovery direction is right: powder, crab, driftwood, roots, branches and crystals belong to their places. Yet the first-beat copy often supplies the rule that the drawing does not.

- **Alpine, Neet/tablet, 4%**: “Blue powder ahead: stay grounded and let it launch you.” The powder surface is a shallow white mound only a few pixels above an already white ground plane. Without the text it looks like scenery. Later powered contact at 73% produces a compact burst of rounded snow pieces; this is the best material response in the set and should inform the teaching moment.
- **Mosswood, Buddy/desktop, 4%**: the mushroom spring rule is described in a full sentence. The surface itself is not visually dominant enough to communicate “land here to bounce” before contact.
- **Ember, Buddy/desktop, 4%**: the first cue combines pressure ring, outlined safe vents and solid crystal in one message. That is too much rule decoding for the opening seconds. At 27% on Neet/tablet the HUD says “Solid prism” after the visible prism has already passed, leaving no object to connect with the term.

Impact: onboarding competes with live action, and players who ignore toast copy cannot infer the interaction consistently.

Recommendation: enlarge and isolate the first spring/powder surface, use one unmistakable anticipation animation, and teach only one response in the opening beat. Defer variants until the base surface has paid off once.

### P1 — Power is clear as a state, but the authored payoff is too easy to miss

The pale gold ring, trailing stars, HUD timer and “Run right through” cue clearly communicate protection. Powered grounded passes produced destination-appropriate remains: Alpine snow clumps, Coast driftwood, Texas tumbleweed and Ember crystal. The contact effects are restrained and do not hide the dog.

However, the powered obstacle often crosses and resolves between normal 2–3 second observation beats. At Texas 71–85% and Coast 68–82%, the player sees “Super Paws” and then empty ground; the fragment event is brief and behind the dog almost immediately. Repeated jumping can skip the smash altogether while keeping the same power ring.

Impact: activation is legible, but the emotional payoff is not reliably the peak of the sequence.

Recommendation: hold the authored obstacle farther ahead when power begins, make one contact silhouette large and unmistakable, and let 2–3 harmless remnants persist in front/midground long enough to register. Keep the current restrained camera and particle scale.

### P1 — Destination identity is coherent but uneven in richness

No Texas industry or machinery appeared in either complete pass. That owner-rejected direction is successfully gone. Materials and palettes now belong together.

- **Best:** Coast at 27% has an animated crab with a small direction mark and a readable treat arc. It is playful, specific and understandable without machinery. Alpine’s powered snow burst at 73% also feels materially grounded.
- **Mixed:** Texas is warm and coherent, with brush and tumbleweeds, but its giant sky plus tiny sparse foreground makes it feel vacant rather than expansive. Ember has an attractive twilight palette, but most of the minute is layered purple hills with tiny low-contrast crystals.
- **Weakest:** Mosswood relies on many copies of the same circular-canopy tree and diagonal light shaft. Its branch/root interactions are place-appropriate, but they blend into that repeated pattern. The forest feels like wallpaper between beats.

Recommendation: add depth through a small number of authored foreground compositions rather than more particles or object counts. One distinctive landmark per third of each course would be enough: eroded wash walls and grass movement in Texas; snowbank/shelf silhouettes in Alpine; tide line and wet-sand reflections in Coast; varied trunks, fallen moss and a real clearing in Mosswood; basalt shelves and a restrained glowing seam in Ember.

### P2 — The dog and results presentation are the strongest recovered elements

Neet’s original closed-mouth expression looks natural in idle, running, leap, landing and finish frames at tablet gameplay size. There is no floating tongue or face overlay. His upright ears, compact stride and silhouette remain recognizable throughout motion. Buddy also reads as a separate individual; his softer ears and longer body are stable in jump and run frames. Neither dog showed registration jumps, stretched facial anatomy or obvious sprite-edge mismatch during these passes.

The results overlay is polished and emotionally appropriate. The automatic finish photo is prominent, both dogs are caught clearly under the GOOD DOG arch, the proud-moment line now reflects the run (“You burst through the powder,” “You bounded through the fallen branches,” “You broke through the crystal glow”), and the primary action names the next destination. “Run again,” “Save photo” and “Choose a trail” are well ordered. The finish image is more rewarding than most mid-course moments, which is both a success and a sign that the run needs one or two stronger peaks.

No character-expression defect was found in the inspected normal-size loops. Remaining uncertainty: I did not inspect reduced-effects variants, portrait tablet motion, every animation frame in isolation, or physical-device scaling.

## Trail-by-trail judgment

| Trail | Clear/rewarding moment | Main problem | Current judgment |
|---|---|---|---|
| Texas Suntrail | Powered tumbleweeds and warm open-sky palette belong together | Repeated 10+ second vacant frames; “fork/choice” is rarely visible as a fork | Coherent recovery, still dull |
| Alpine Dash | Snow burst at 73% is tasteful, readable material feedback | First powder launch blends into white ground; long automatic middle | One strong payoff, weak teaching/rhythm |
| Pacific Coast | Crab patrol at 27% is the clearest playful landmark; driftwood fits | Souvenir still looks like a generic badge; powered contact passes too quickly | Best integrated trail |
| Mosswood Trail | Root/branch language belongs to the forest | Repeated tree wallpaper, low-contrast obstacles, choice often absent from frame | Weakest visual rhythm |
| Ember Ridge | Quiet palette and crystal material are cohesive | Too much opening terminology; long empty 27–61% span; small prisms vanish into scenery | Attractive mood, thin play |

## Acceptance call

This candidate is clearly better in taste than the rejected industrial/tongue build in the two owner-critical areas: Neet looks natural, and Texas no longer contains out-of-place machinery. It should remain the recovery base.

It should **not** be treated as final yet. The blocking design issue is not missing object quantity; it is missing anticipation and authored composition. The next pass should make each promised choice visible before input, compress the longest low-information intervals, and strengthen one place-specific peak per trail. Preserve the current dogs, restrained power effects, stable camera and finish/photo flow.

