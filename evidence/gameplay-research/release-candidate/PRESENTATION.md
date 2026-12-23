# Release-candidate presentation

## Implemented journey

- Arrival now asks for one decision at a time: choose a dog, choose a destination, then **Go**. Both dogs remain visibly identifiable on portrait screens, all five trails stay open, and trail duration is described only as “about a minute.”
- Difficulty, fewer effects, and sound moved into a focused **Options** dialog. Difficulty uses the saved `barkour_difficulty` value; Explorer explains its forgiving recovery while Adventurer and Trailblazer remain explicit heart challenges.
- The arrival quota, performance checklist, obsolete power guide, score emphasis, and Flow demand were removed from the visible journey.
- The run HUD now prioritizes destination, progress, treats, optional rosettes, and challenge hearts. Explorer shows no depleting hearts. Essential contextual guidance and portrait warnings remain visible, using the game’s priority guidance and exact warning target.
- Completion centers the automatically captured finish photo and warm dog-specific acknowledgement. **Next adventure** is primary and wraps from the fifth trail to the first. Run again, Save photo, and Choose a trail remain immediately available; statistics, star goals, bumps, and comparisons sit under optional Run details.
- Practice remains useful after a challenge failure and clearly stays separate from saved full-trail progress.
- Records present v4, original v3, v2, and v1 as distinct groups. Finish-photo album buckets are likewise rendered independently, with v4 first, so a full current album cannot hide archived memories.

## Responsive and accessibility intent

- Desktop uses the incumbent painted trail as the dominant surface with one compact arrival card and a restrained trail strip.
- Portrait layouts keep the selected dog visible, preserve 44–48 px controls, use a horizontal trail picker, and keep the primary Go action above it.
- Compact landscape removes surrounding chrome and fits arrival, HUD, results, and Options into the game viewport.
- Dialog focus is trapped by the existing UI controller, opening actions move focus into each dialog, closing actions return focus, and visible controls have high-contrast focus rings.
- System reduced motion remains honored; Fewer effects remains separately saved for players who want it.

## Verification

- `node --check js/game-ui.js`
- `node --test tests/game.test.cjs tests/audio.test.cjs tests/rc-storage.test.cjs tests/rc-gameplay.test.cjs`
- Result: **93 passing, 0 failing** on 2026-09-18.
- Visual acceptance sizes assigned to the integrated browser pass: 1280×720, 390×844, 320×568, and 844×390.

## Removed complexity

The arrival quota, score-first framing, Flow badge, performance checklist, precision timing copy, power guide, and always-visible result statistics were removed because none is required to choose a dog, choose a trail, understand the single leap input, or continue the adventure. Their underlying mechanics and saved evidence remain available where useful.
