# Recovery 3 traversal challenge

## Verdict

**Keep the Recovery 3 traversal revision.** I do not find a release-blocking visual or playability defect in the frozen candidate. The revised launches produce conspicuously higher motion and lead to real raised-surface landings. The final Alpine snowball is one object with a continuous descent-to-roll story. The final foothill is still restrained, especially in the narrower view, but it is coherent enough and avoids the rejected floating-rail/clutter problem.

This is an independent challenge, not an acceptance based on the implementation rationale. I first rejected the prior Alpine art in my own normal-time run, then replayed the frozen replacement from fresh contexts.

## Method and evidence

- Candidate: `http://127.0.0.1:8013`, production `requestAnimationFrame`; final Alpine `js/art.js` SHA-256 `95c947f6f4b21d26f1f9c60f7ae8acaf865b598a0bfa0068611c5580cd3f599a`.
- Viewports: 1280×720 and 1024×768.
- Dogs: Buddy and Neet. Buddy received no jump input. Neet received browser-level `Space` key events on a mechanically scheduled varied cadence. This was an input policy, not a claim of human improvisation; the visual judgment and frame inspection were manual.
- Starts used the visible menu with pointer clicks for dog, trail, and **Go**. There was no teleport, clock mutation, or simulation stepping.
- The first full group covered Texas and Forest at both sizes and both dogs. The final Alpine group again covered both sizes and both dogs after the source was frozen. All final Alpine runs completed in about 52.2 seconds.
- The Alpine capture trace is [alpine-final-trace.json](challenge/alpine-final-trace.json). It records screenshot time, course progress, ball phase and screen position. Earlier full-run samples are preserved in [initial-trace.json](challenge/initial-trace.json); the screenshots cited below are permanent evidence.

## Texas Suntrail

**Keep.** The log ramp is an obvious low object, the dog leaves it on a much higher-than-normal automatic arc, an overhead treat/souvenir arc makes the reward legible, and the dog lands on the raised log rather than merely passing in front of it.

- At 1280×720, Buddy is visibly launched above the ramp into the high reward arc at 35.2 seconds / 60%: [Texas Buddy ramp](challenge/texas-buddy-1280-grounded-60.png).
- The same beat remains readable at 1024×768: [Texas Buddy narrow ramp](challenge/texas-buddy-1024-grounded-60.png).
- Runtime observation in the 1024×768 Buddy run records the automatic `log-ramp` as used, then changes support from ground `600` to platform `450`: airborne at 33.94 seconds of play, landed at 34.21 seconds, and continuously supported on the first raised log through 34.99 seconds. Neet repeats the raised landing at 34.22 seconds despite the independent key cadence.
- Both dogs remain identifiable against the quiet desert palette. The ramp, grounded fallback, two raised logs, and high reward line remain separable at both sizes. The parallel grass strokes are subtle scene scale marks and do not resemble collision hazards.

The 10% first-fence frame also shows that ordinary fence language remains distinct from the new traversal language: [Texas first fence](challenge/texas-buddy-1280-grounded-10.png).

## Mosswood Trail

**Keep.** The red mushroom reads as a spring before contact. Its launch is dramatic, the high acorn/treat arc shows why the player was lifted, and the later branch is a real landing surface rather than decoration.

- At 8.3 seconds / 10%, Buddy is already well above ordinary jump height directly after the red mushroom, with an aligned reward arc: [Forest first launch](challenge/forest-buddy-1280-grounded-10.png).
- At 24.0 seconds / 40%, the next mushroom and overhead branch are visible together, making the intended relationship understandable before contact: [Forest approach](challenge/forest-buddy-1280-grounded-40.png).
- In the 1024×768 no-input run, the automatic canopy surface is recorded used. Buddy reaches raised support `450` at 24.36 seconds of play and remains on it through 25.14 seconds. Neet independently lands and remains supported there from 24.17 through 25.22 seconds. This resolves the still-frame uncertainty about whether the dogs actually land.
- The low route remains a plain readable fallback. Fern pockets add ground scale without looking like hazards. Both dogs remain readable at 1024×768.

## Alpine Dash

### Launch and gap

**Keep.** The powder launch is unmistakably larger than an ordinary leap: Buddy reaches approximately world `y=150` in the 1280×720 no-input run and `y=159` at 1024×768, from ground `600`. The high snowflake/reward line makes the consequence visible. The subsequent broad ice/snow slabs and their gap occupy enough screen area to read as traversable surfaces, while the uninterrupted snowfield below communicates the simple fallback.

Representative normal-time frames from the full run are [Alpine launch at 10%](challenge/alpine-buddy-1280-grounded-10.png) and [Alpine gap at 30%](challenge/alpine-buddy-1280-grounded-30.png). The final art revision only changes the later snowball source; these launch/gap frames precede it and their gameplay geometry did not change.

### Snowball source, descent, and roll

**Keep, with a minor narrow-view reservation.** The final frozen art replaces the rejected pair of thin floating rails with a broad stationary foothill at the right edge and one snowy contour connected to the ground. Exactly one sphere moves down that contour, reaches ground, and rolls toward the dog. There is no moving wedge, second sphere, plume, speed-bar decoration, or phantom wall.

At 1280×720 the normal-time sequence is particularly clear:

1. At 28.85 seconds wall time / 49–50%, the fixed foothill and its single snowy edge enter from the right; the sphere has just begun its descent: [descent begins](challenge/alpine-final-buddy-1280-00-descending.png).
2. At 29.25 seconds / 50%, the one sphere is visibly partway down the edge while the hill remains fixed: [mid descent](challenge/alpine-final-buddy-1280-01-descending.png).
3. At 29.65 seconds / 51%, it reaches the lower contour: [low descent](challenge/alpine-final-buddy-1280-02-descending.png).
4. At 30.05 seconds / 52%, it is on the snowfield as an active roller: [ground roll](challenge/alpine-final-buddy-1280-03-rolling.png).

The same state transition repeats for Neet and at 1024×768. At the narrower viewport the earliest portion begins outside the visible right edge, so the source is less anticipatory. By 29.65–30.05 seconds / 51–52%, however, the fixed shoulder, connected snowy edge, one descending sphere, and ground roll are all visible: [1024 low descent](challenge/alpine-final-buddy-1024-02-descending.png), [1024 ground roll](challenge/alpine-final-buddy-1024-03-rolling.png). This is a modest composition weakness, not a return of the phantom-source defect.

### Rejected intermediate retained for comparison

I rejected the earlier frozen art before seeing the final replacement. At 29.5–29.8 seconds / 50%, the sphere appeared perched over two faint translucent rails; the rails looked detached from the mountain and could read as a floating ski jump or graph. The defect was worse at 1024×768 because the source was mostly offscreen. Those frames remain as [rejected 1280 intermediate](challenge/alpine-buddy-1280-grounded-50.png) and [rejected 1024 intermediate](challenge/alpine-buddy-1024-grounded-50.png). They must not be treated as evidence of the final hash.

## Limits

This review exercised desktop browser rendering with real pointer/keyboard events and normal wall-clock animation. I did not have a physical iPad, so touch feel, device GPU behavior, and physical-speaker audio remain unverified. The 1024×768 browser result covers layout/readability at that CSS viewport, not iPad hardware behavior.
