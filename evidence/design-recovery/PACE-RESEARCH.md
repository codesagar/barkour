# Recovery pacing research

Date: 2026-09-18 CDT  
Scope: read-only review of the current recovery courses. No runtime or track files were changed.

## Method and evidence

I treated the recovery build as an unaccepted candidate. I inspected the current production course manifests and camera, replayed the existing 120 Hz candidate captures, and measured visibility against an actual accelerating Explorer run. The timing model uses `Game.updatePlaying`: acceleration from 6 to 7 world units/tick, the real 1.2× Super Paws easing after a grounded star pickup, and the recovery camera transform.

At both requested sizes, 1366×1024 and 1024×768, the aspect ratio is 4:3. Production therefore chooses the same `viewWidth = 1200` world units at both sizes (`js/game.js:495`). Timing and world-space anticipation are identical. The 1024-wide view simply renders each world unit at 0.853 CSS px versus 1.138 px at 1366, so small reward and hazard silhouettes are 25% smaller on the tablet-sized view. A pacing fix that only passes at 1366 will remain visually late at 1024.

The gap detector counted an encounter as visible when a hazard, launch surface, power pickup, souvenir, or optional reward entered the actual rendered horizontal bounds. Ordinary flat treat lines did not count as decisions. Landmarks were recorded separately. This deliberately distinguishes “there is decoration” from “the player has something to read or choose.” Timings are ±0.1 s because visibility depends on object width and dynamic motion.

Visual evidence includes `evidence/design-recovery/candidate/report.json` and the matched stills `candidate/track-{0..4}-{25,35,40,44,50}.png`. The 35 s set is especially diagnostic: Texas has a visible wash reward contour; Alpine shows the star/powder lip; Coast shows only sea and sand despite the HUD saying “Driftwood landing”; Mosswood shows a passed log while the HUD says “Root combination.” The independent engineering evidence in `technical-recovery-report.md` establishes that zero-input Explorer completion is supported and that optional rewards are physically reachable; it does not establish that a human sees or values them in time.

## Measured visible pacing

| Trail | Run duration | Long decision-empty intervals (real time; course %) | Landmark present | Optional reward visible → center/contact |
|---|---:|---|---|---|
| Texas | 54.9 s | 24.5–34.3 s (41–59%); 42.6–51.6 s (75–94%) | big sky + dry wash; golden-hour finish | canyon 10.0→12.7 (2.7 s); wash 34.9→37.3 (2.4 s); final 52.0→54.4 (2.4 s) |
| Alpine | 53.2 s | 5.4–13.7 s (9–23%); 29.1–33.9 s (51–60%); 39.9–50.1 s (73–94%) | powder breath; cornice; summit finish | summit 20.4→23.0 (2.6 s); final 50.4→52.8 (2.4 s) |
| Coast | 53.2 s | 6.3–14.6 s (11–25%); 23.5–26.6 s (41–47%); 31.5–35.7 s (56–64%); 40.1–49.6 s (73–93%) | shore breath; scatter; sunset finish | shell 20.4→23.0 (2.6 s); final 50.2→52.5 (2.4 s) |
| Mosswood | 53.2 s | 6.3–16.2 s (11–28%); 19.8–23.0 s (34–40%); 26.1–30.2 s (46–53%); 40.9–50.0 s (74–94%) | moss breath; branch fall; forest finish | canopy 16.7→19.3 (2.6 s); final 50.4→52.7 (2.4 s) |
| Ember | 53.2 s | 12.0–16.7 s (21–29%); 19.8–28.2 s (34–50%); 31.6–35.7 s (56–64%); 41.5–49.8 s (76–93%) | ember rest; prism break; ember finish | prism 28.6→31.1 (2.5 s); final 50.3→52.6 (2.4 s) |

Shorter 1–3 s gaps occur between most encounters and are healthy reset time. The table lists intervals that materially affect rhythm. The shared 74–94% vacancy is particularly conspicuous: after the power payoff, every course asks for almost nothing for roughly 9–10 seconds, then reveals the final optional leap only 2.4 seconds before contact. This makes five nominally distinct finishes share the same wait-then-late-arc structure.

## Observation versus inference

Observed:

- Explorer can complete a trail without input. Therefore obstacles create clean-run and collection stakes, not completion stakes.
- Ground-level Super Paws is collected during ordinary running unless the player deliberately jumps over it. Candidate Texas at 44 s records two smashes after only five jumps, confirming that its power payoff commonly triggers without a deliberate acquisition decision.
- Optional reward centers become visible 2.4–2.7 seconds before contact in the 4:3 camera. That is technically enough for one jump, but the first part of that window is spent identifying whether the dots are a low trail, a high trail, a souvenir, or scenery. At 1024×768 the same silhouette is smaller.
- Several HUD section labels arrive while their named material is absent. Coast at captured 35 s/62% says “Driftwood landing” over an empty shore. Mosswood at 35 s/62% says “Root combination” after the visible log is already behind the dog. Texas “Big-sky release” at 35 s is supported by the visible wash/reward approach and reads better.
- The recovery removes clutter successfully. It also exposes broad fields whose only motion is background parallax and the dog's loop.

Inferred:

- Because completion and power collection are nearly automatic in Explorer, a reward choice becomes meaningful primarily when it is legible early, changes the dog's path, and produces a visible place response. More treats alone are weak stakes.
- A ten-second empty interval is earned when it follows concentration and changes the landscape mood. It feels dead when the HUD names a missing interaction or when it repeats after every course's power beat.
- Moving every final reward earlier would improve planning but weaken the airborne-photo resolution. The better fix is an earlier environmental preview of the final choice while keeping the collectible trajectory near the finish.

## Earned quiet and dead space

**Earned:** Texas 24.5–31 s is a genuine release after three tumbleweeds; retain about 4–5 seconds of it. Alpine's powder-breath portion and Coast's shore breath are thematically useful for about 3–4 seconds. Ember 19.8–24 s is the strongest pause because sparse embers and color shift support the rest. The first half of each finish approach can remain quiet if the destination visibly changes toward home.

**Dead:** Texas 31–34.3 s delays the wash choice after the rest has already landed. Alpine 9–13.7 s and 29.1–33.9 s repeat open snow without a new read. Coast 31.5–35.7 s is empty under an interaction label. Mosswood has four separate vacancies and repeats the same dense tree wall, so none gains contrast. The universal 41–50 s finish wait is dead in Coast and Mosswood and only partially earned in Texas/Alpine/Ember.

## Two refinement strategies

### A — retain sparse geometry, strengthen approaches

Use when the gap already has emotional purpose. Add no collision. Begin a material landmark 1.5–2.5 seconds before the optional pickups enter: wind bending grass toward the Texas rim; a powder ribbon climbing toward Alpine's upper line; retreating foam revealing shells; a shaft of light selecting a Mosswood branch; a crystal pulse traveling toward Ember's upper shelf. Keep these cues low contrast until the decision becomes actionable. For finishes, show the destination-specific souvenir silhouette or route contour around 46–47 s while keeping the collectible leap at 50–53 s.

This is safest for Texas and Ember. It preserves the successful declutter and makes quiet directional rather than inert.

### B — reshape the weakest gap and add one purposeful optional action

Use once per trail, not in every empty interval. Pull one existing reward/terrain beat 2–4 seconds earlier or extend its approach. The action should be optional, previewed, safe to miss, and cause a visible payoff. Do not add another mandatory hazard.

- **Texas:** keep 24.5–30 s quiet, then begin the dry-wash bank and wind trace around 30.5 s. Let a low line remain on the wash floor and let one rim leap make grass/seed heads stream outward. No new obstacle. This shortens only the dead tail of the 9.8 s gap.
- **Alpine:** move the second powder/snowball setup into 30–32 s so the currently empty “cornice” approach becomes a choice: stay grounded for a shallow powder carry that catches a rising treat line, or jump the low bank normally. The payoff is a compact powder plume, not another smash target. Retain 4 s of summit quiet, preview flags/snowflake from about 46.5 s.
- **Coast:** this is the highest-priority B experiment. At 31–36 s, expose the driftwood in the wet sand before the HUD names it. A deliberately timed leap can skim a short pearl line while staying grounded passes safely beside the timber. Use retreating foam to reveal the choice by ~32 s; do not restore a colliding wave. Shorten the post-power vacancy by showing the pier/sunset silhouette at ~46 s.
- **Mosswood:** highest repetition risk. Consolidate the 19.8–30.2 s sequence into one readable canopy episode: preview the supporting branch before the rebound, keep the safe forest floor, and place a staggered acorn line across the one real branch gap. Remove or visually suppress the redundant root-combination label when its log is offscreen. After power, open the tree wall gradually from ~46 s so the finish feels like emerging into light.
- **Ember:** prefer A. Preserve the long ember rest, but send one restrained pressure/glow pulse across the ground at ~25.5 s toward the optional prism line that enters at 28.6 s. The choice is “follow quiet ground / leap through glints,” with no new collider. Preview the final shelf's glints around 47 s.

## Recommended playable experiment

Build one comparison across **Coast and Mosswood only** before changing all five:

1. Coast B: reveal driftwood and pearl path 2.5–3 seconds earlier using foam draw-back; retain the same collision count and safe ground.
2. Mosswood B: make the existing branch gap/acorn path visible before rebound and open the background toward the finish at 46 s; retain exactly one supported elevated route.
3. Add Texas/Alpine/Ember finish previews using A, without moving collision or collectible coordinates.

Record matched real-time no-input and ordinary-play runs at 1366×1024 and 1024×768. For each, annotate the first frame where a new player can identify the optional action, the input moment, payoff frame, and next quiet frame. Acceptance target: optional action readable at least 3.5 seconds before contact at 1024×768; no course has more than one decision-empty interval longer than 6 seconds between 25% and 85%; every retained long quiet interval visibly changes place or mood; Coast and Mosswood HUD labels correspond to material currently onscreen.

Also compare three behavioral traces: no-input Explorer, ordinary clean run, and deliberate power miss. If the screen and outcome look almost the same across them, the new cue is decoration rather than a meaningful choice. Keep the refinement only when the optional input creates a visibly distinct dog path or environmental response while a miss remains calm and safe.

## Limits

The timeline is a deterministic visibility measurement and matched-frame review, not human playtest evidence. It does not establish how quickly a first-time player recognizes each material cue. Audio was not assessed. Both requested viewports share the same 4:3 world framing, so this report does not generalize to portrait or wide desktop timing. The candidate stills sample discrete moments; motion quality should be judged from the requested matched real-time recordings.
