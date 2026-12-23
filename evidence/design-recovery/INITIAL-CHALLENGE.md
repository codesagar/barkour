# Initial independent product and technical challenge

Date: 2026-09-18 CDT. Scope: read-only runtime/source/test assessment except for this report and its capture script/artifacts. This is a challenge of the starting candidate, not an acceptance review.

## Method and provenance

- Production candidate inspected at `http://127.0.0.1:8013/`. Fetched `index.html`, `js/game.js`, `js/tracks.js`, and `js/character.js` matched the working tree byte-for-byte. Relevant SHA-256 values at inspection: `index.html` `b6d1ba…47e7`, `game.js` `05e0f5…0120`, `tracks.js` `aab521…20ae`, `character.js` `e026a6…550a`.
- Port 8014 was used only to verify the preserved rejected character baseline: `tracks.js` is identical to 8013; `character.js` differs because 8013 has removed the facial attachment. No favorable conclusions from old reports were assumed.
- Five fresh isolated Playwright contexts ran Chrome 153 at 1280×720, real `requestAnimationFrame` time and normal pace, sound off. Each trail received 18 seconds of production play, alternating real `Space` and pointer presses when the next active collider entered a common near-obstacle window. Separate fresh contexts exercised both dogs at 1024×768 and held Space for 2.2 seconds. Raw evidence is in `initial-challenge-capture.json`; normal-size frames are `track-<0..4>-{90,220,390}.png` and `dog-{0,1}-run.png`.
- Bounded engineering diagnostics ran `rc-storage`, `rc-gameplay`, `dynamic-systems`, and `uplift-review`: 33/33 passed in 10.23 seconds. This establishes a stable base for persistence/determinism work; it does not validate presentation, comprehension, or enjoyment.

## Findings that should reject the current direction

### 1. Explorer makes the player's only action optional

This is the most damaging game-design defect outside the owner's art feedback. The automated contract explicitly requires every trail and both dogs to finish from the start with **no jump input**, save a record, and save a photo (`tests/rc-gameplay.test.cjs:107-116`). Explorer is the default saved difficulty (`js/game.js:9`; `js/game-ui.js:27`). A player can therefore start the advertised one-button platform game, never use its one button, collide repeatedly, and still receive the same completion pipeline and keepsake.

Player impact: the trail does not require learning, anticipation, timing, or recovery to reach its core payoff. Treats/stars cannot compensate for the basic action having no consequence. Keep Explorer forgiving, but give mistakes an immediate, legible cost and make some participation necessary for a satisfying completion state; otherwise it behaves as a screensaver with scoring decoration.

Uncertainty: the no-input test does not prove typical players will choose inactivity. It does prove the game rewards inactivity with formal completion and persistence.

### 2. The game communicates through an author overlay because its objects do not communicate themselves

At about 18 seconds / 28% on every trail, a large bottom-center instruction is still present. Source keeps `runHint` visible throughout PLAYING whenever any generated hint exists (`js/game-ui.js:147,163-180`), including prose chosen from obstacle metadata. The captures show it occupying the ground/action zone:

- Texas, `track-0-390.png`: “Watch the striped pistons…” while the visible encounter is a small tumbleweed and dotted path. The instruction refers to a future motif, not the immediate object.
- Alpine, `track-1-390.png`: “Gathering snowball…” is needed to interpret a pale sphere plus speed lines.
- Coast, `track-2-390.png`: “Crab crossing…” labels a tiny crab whose active path/state is otherwise a dotted line.
- Ember, `track-4-390.png`: “Pressure rising…” explains overlapping translucent ovals, a warning triangle, dashed outline, and roof-shaped orange line. The hazard's solid silhouette is not self-evident.

Player impact: eyes must alternate between prose at the bottom and the dog/hazard above it. The overlay covers the terrain where takeoff/contact relationships matter and makes each destination feel like a tutorial diagram. Replace prose dependency with a consistent visual grammar: solid colliders must look solid; harmless previews must look harmless; anticipation should visibly transform the same object. Keep brief onboarding copy only until the first successful input.

### 3. Several “world” marks look like debug annotations

The route and motion vocabulary is dominated by dotted travel lines, dashed outlines, arrows, warning triangles, phase ghosts, and literal labels. `track-3-390.png` includes the word **HIGH** and a dashed diagonal leader inside the forest. Ember presents graph-like strokes and translucent collider previews. Coast and Texas put dotted paths under hazards.

Player impact: these marks break the warm-adventure fiction and still fail to communicate precise collision timing. They also compete with treat arcs, whose pale circular tokens already resemble interface widgets. Remove literal author annotations from normal landscape play. Use grounded cues belonging to the place—bent grass/dust for motion, footprints/sand disturbance, snow spray, swaying plants, rock glow—while preserving one consistent collision silhouette.

### 4. Character art and environment do not share a visual world, and the camera makes expression unreadable

Both dogs are photographic/raster cutouts with detailed fur and lighting, while environments are flat, low-detail vector layers. At 1024×768 Neet's visible body is roughly 120×85 pixels (`dog-1-run.png`); at 1280×720 both dogs occupy only about 8–10% of screen width against large empty fields. Neet's face is only a few pixels at normal play size. Removing the rejected attachment is correct, but the promised expressive character cannot be judged or enjoyed at this scale.

Player impact: the emotional center reads as a pasted sticker, and pose/personality changes are too small to carry feedback. Establish one integrated in-game target frame before authoring more mechanisms: enlarge/reframe the dog, harmonize edge/lighting/material treatment, and judge both dogs in motion at the shipping size. Do not reintroduce a vector facial layer merely because the face is unreadable.

### 5. Destination identity is primarily palette, prose, and generic hazard substitution

Across `track-0-390.png` through `track-4-390.png`, the composition is almost identical: dog fixed left, broad empty middle, layered hills/trees, circular treat arcs, small annotated object, large helper bubble, identical cream HUD. Track distinction comes from color and noun replacement more than spatial rhythm. Mosswood has the strongest place silhouette, but the author label undermines it. Texas's later pipeline/piston sequence (`js/tracks.js:79-92`, dynamic journey override around `js/tracks.js:227`) is also directly contrary to the owner's grounded-landscape direction.

Player impact: five destinations risk feeling like one template reskinned five times. Recovery should vary terrain rhythm, routes, anticipation, rest, and reward placement while using a small shared interaction vocabulary. Remove the Texas pipeline/pistons/gates rather than renaming or recoloring them.

### 6. Coast timing needs a targeted fairness retest

Under the same simple near-collider policy, four trails were clean through 18 seconds, while Coast recorded one hit after two real jumps (`initial-challenge-capture.json`, track 2). The captured crab is small, moves within a dotted range, and has crouch/scuttle/rest phases; its body and timing are less legible than the fixed leap.

Player impact if reproduced manually: a deterministic full leap can feel arbitrary when a small collider changes relative motion after takeoff. Before retaining the crab, record contact time, dog/hazard bounds, phase, input time, and comparable normal-speed video. Increase advance reading and make the active phase visually unmistakable, or simplify/remove it.

Uncertainty: this controller used a common distance threshold rather than a crab-specific optimal policy. One contact is a risk signal, not proof that the encounter is impossible or unfair.

## Technical observations worth preserving

- No page errors or failed requests occurred in the five real-time contexts.
- Four runs had frame maxima of 16.8–33.4 ms; Coast had one 150 ms sample. Render p95 was 0.4–0.6 ms and max 0.7–1.6 ms. The isolated spike needs reproduction before being called a performance defect.
- Holding Space produced exactly one jump for Buddy and Neet; input ownership cleared after normal presses. This supports preserving the fixed-leap/input foundation.
- The 33 bounded tests passed, including archive-before-replace failure safety, historical bucket isolation, dynamic fallback timing, frame partition equivalence, camera stability, blocked persistence play, and both dogs/all trails/difficulties. Preserve these contracts and immutable fixtures while assigning a new recovery layout identity.
- Candidate 8013 correctly removes the rejected Neet facial attachment. Documentation still claims the tongue/pant derivation is a brand commitment and describes rejected machinery; it must be updated after the replacement direction is actually implemented.

## Acceptance questions for the next playable milestone

1. Can a first-time player identify the next solid object and its timing without reading a sentence?
2. Does Explorer still forgive mistakes while making the player's leap materially affect the run and finish quality?
3. At 1024×768 and 1280×720, are both dogs large and coherent enough that takeoff, landing, bump, power, and finish expressions are visible?
4. Does each track produce a different rhythm or route decision with its scenery removed from the explanation text?
5. Does a fresh normal-speed Coast run reproduce or eliminate the crab contact under imperfect early/late timing?
6. Are all new records/photos isolated under a recovery layout identity while every historical reader, fixture, and archive-failure guarantee remains intact?
