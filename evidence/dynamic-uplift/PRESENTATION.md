# Dynamic uplift presentation

## Character diagnosis and correction

Inspected `new-assets/neet/previews/contact-sheet.png`, all 20 full-size Neet run/jump frames, standing frames, both dogs' contact sheets, `PROMPTS.md`, the source manifests, `prepare-characters.py`, and runtime `Character.drawFrame`.

The selected Neet pack has a **closed mouth in every source pose**. Its prompts ask for an “endearingly determined” or “comically serious” expression and omit his tongue. The runtime uses the correct complete, untrimmed source cell and common paw root. This is a selected-source expression omission, not a crop, bad frame timing, or scaling failure.

`Character.drawFrame` now derives a small panting mouth and pink tongue in Canvas, registered to individually inspected muzzle coordinates for every run/jump frame and the stable idle face. The derivation is code-native; no original or runtime raster has been overwritten or re-generated. It shares the sprite's uniform transform and pivot. `character-expression-all-frames.png` is a real browser Canvas capture of all 26 corrected frames at the production 224-world-unit size. The full-viewport screenshots show it at the actual camera scale. The tongue is attached and visible through run, rise, tuck, fall, compression, and idle.

Buddy keeps his existing open pant, floppy ears, longer tail, and dark markings. Neet keeps his pointed ears, short tail, tan coloring and small face. Gameplay collision bodies remain identical. `react` provides short presentation-only impact, bump, compression, launch and finish poses; powered running increases gait cadence modestly. These do not change position, sprite proportions, input or physics.

## Scene integration contract

`Art.destinationEvent(ctx, course, distance, time, viewWidth, reduced)` uses only dynamic courses and visible authored mechanisms. Large scenery stops behind the ground action plane at world y568. Quiet sections contain no extra event structure.

- Texas: connected pumping housings, pipes, flywheels and a linkage whose stroke follows the actual piston height. Contact releases steam and retracts the structure. The collidable ram uses metal construction and warning stripes.
- Alpine: diagonal snow movement on the slope and a developing front accompany growing snowballs and actual avalanche banks.
- Coast: withdrawal, wet sand, foam and sea basins track actual surf states. Foreground collision is the blue crest; inactive surf stays low and reads as foam.
- Mosswood: flexing branch structures anticipate falling logs. Elevated canopy decks have ropes, timber and leaves, with their top at the real support y. Spring drawing accepts `compression` and `rebound`.
- Ember: pressure-lit vent cracks build behind growing crystals. Safe states have a dashed full-height crystal outline; warnings retain triangle/ring shapes without sound.

`Art.dynamicCue` consumes mechanism, active, warning, phaseProgress, baseHeight, baseY and current geometry. `Art.platform` accepts optional time/reduced; `Art.launch` accepts the whole surface as its last optional argument.

## Powered impact

`Art.fracture(ctx,event,reduced)` consumes `{type,x,y,groundY,age,duration,seed,speed}`. Game creates it at the actual overlap/contact point, scrolls it with the world, renders it before the dog, caps the list at 18, and removes it after 1.1 seconds.

A brief directional contact arc is followed by analytic forward debris and a low harmless scatter: timber slivers, powder puffs, water droplets, pale metal/stone chunks, crystal facets, straw, and cactus pads. No random simulation state, timers, global camera transforms or per-hit pauses. Normal events draw at most 14 fragments; reduced mode keeps four compact fragments and a contact mark. Fragments fade and settle before the next spaced encounter.

Audio retains the 24-source cap and single shared noise buffer. Breaks have a 75ms cooldown and distinct wood/metal/stone/crystal/powder/water/brush voicings. Optional event foley has a 250ms cooldown. A soft master bus compressor catches coincident transient peaks in browsers providing it. Audio playback was **not listened to** during this specialist's validation; these are implementation and lifecycle checks, not a subjective listening claim.

## Validation and evidence

- `node --test tests/game.test.cjs`: 72/72 passed after preserving legacy drawImage-only spy compatibility.
- `node --test tests/audio.test.cjs`: 9/9 passed, including 450-second bounded score/voice exercise.
- Syntax checks passed for edited runtime scripts.
- `capture-expression.cjs` / `character-expression-all-frames.png`: all derived Neet poses inspected at normal world draw size.
- `capture-presentation-qa.cjs` / `presentation-qa-[0..4].png`: actual production browser courses advanced from their starts by the existing input policy; 1366×1024 Chromium, sound off. Scene/character QA captures, not proof of human enjoyment or physical iPad testing.
- Original assets under `new-assets/` preserved. No source image generation or external service used.

Remaining lead integration/quality judgment: inspect timed before/after gameplay, ensure actual high-speed contacts and reduced-effects scenes stay readable, and judge sound on hardware. Browser emulation is not a physical iPad result.

## Integration refinement and final specialist evidence

The lead/reviewer challenged the first impact pass: initial fragment world velocity was lower than camera travel, so debris remained hidden by the dog and looked like disappearance. Corrected the actual cause: fragment velocity now inherits `speed * 1.05` plus a forward kick of 140–390 world units/sec; the 190–350 upward impulse brings fragments above/forward of the paws. Added 160ms jagged halves of the original obstacle construction, larger material chunks, and a 45-unit directional contact arc. The world and dog remain unshifted. Four-fragment reduced mode has the same readable contact/deconstruction sequence. Previewed the resulting reduced contacts and aftermath; metal pieces and water droplets now visibly emerge ahead while leaving the next hazard clear.

The Coast basin was challenged as an opaque patch over the continuous ocean. Removed the opaque water fill; the event uses open foam contours against the existing sea. Avalanche hits now clear the slope plume and collapse the powder front. Crystal hits extinguish pressure and leave a dark open vent. Rolling art accepts displacement-derived `rotation` for matching actual snowball/tumbleweed travel.

Additional evidence (1024×768 Chrome headless; real courses advanced from their starts; no position/collision injection):

- `expression-gameplay-0.png` and `expression-gameplay-1.png`: Buddy and Neet at actual gameplay camera size.
- `reduced-impact-[0..4]-contact.png` and `reduced-impact-[0..4]-aftermath.png`: actual powered piston, snowpile, wave, log and crystal contact, then 350ms later, with reduced effects on.
- `expression-impact-proof.json`: impact records, camera state, method and empty browser error list.
- `capture-expression-impact-proof.cjs`: reproducible capture harness.

Art APIs are now frozen for the lead's final integration. No critical presentation defect known from this specialist's inspection; final motion review and audio listening remain lead/hardware validation responsibilities.

Final refresh: `capture-expression-impact-proof.cjs normal` produced `normal-impact-[0..4]-{contact,aftermath}.png`; default mode refreshed the reduced set after the avalanche/vent resolution change. `normal-expression-impact-proof.json` and `reduced-expression-impact-proof.json` are the current reports (the earlier unprefixed JSON is superseded). Both modes found all five actual powered contact materials with zero browser page errors. Inspected the final normal aftermath for all five: chunks clear the runner's silhouette, materials differ visibly, the next obstacle stays readable, the contacted snow plume collapses while the next bank retains its full plume, and spent crystal pressure is dark.
