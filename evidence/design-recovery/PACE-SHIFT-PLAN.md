# Scoped recovery pacing shift plan

Date: 2026-09-18 CDT  
Status: recommendation only; no runtime or manifest edits made in this turn.

## Decision

Use a small **recovery-2** candidate rather than adding more hazards or tutorial UI. Shorten the shared post-power tail by four nominal seconds on every trail, move two existing natural beats earlier, and add one optional Coast reward phrase in its empty midrun interval. Keep physics, camera, speed curves, obstacle counts, power duration, and final-reward-to-finish spacing unchanged.

The current 2.4–2.7 seconds from first visible reward geometry to contact is physically sufficient for one press, as the recovery gameplay traces demonstrate. The problem is recognition: the player must identify the material and decide within that same interval. A 3.5-second pickup preview is impossible with the fixed 1200-unit 4:3 camera unless the pickup line is made excessively long or the camera changes. This proposal instead lets natural approach geometry identify the choice before the pickups enter while preserving the compact collectible line and avoiding intrusive UI.

Because course length and beat coordinates affect persisted comparison, use layout IDs `<track>-v3-recovery-2`. Do not silently change `recovery-1` geometry under the same ID. Historical elevation-1, dynamic-2, and recovery-1 data should remain readable and non-comparable to recovery-2.

## Exact coordinate changes

Coordinates are nominal manifest seconds. Real Explorer savings are approximately 3.3–3.6 seconds because acceleration and power boost compress nominal spacing.

| Trail | Current | Proposed | Purpose |
|---|---|---|---|
| Texas | `nominalSeconds:62`, final beat 55 | `nominalSeconds:58`, final beat 51 | Remove four nominal seconds from the common finale wait while preserving every final primitive offset. Final optional line remains at 57.32 nominal and its last pickup remains about 0.2 s before finish. |
| Alpine | `60`, final beat 52 | `56`, final beat 48 | Same tail trim. Final snowflake line remains at 55.44 nominal. |
| Coast | `60`, final beat 53 | `56`, final beat 49 | Same tail trim. Final pearl line remains at 55.20 nominal. |
| Mosswood | `60`, final beat 53 | `56`, final beat 49 | Same tail trim. Final acorn line remains at 55.44 nominal. |
| Ember | `60`, final beat 53 | `56`, final beat 49 | Same tail trim. Final prism line remains at 55.32 nominal. |

“Preserving primitive offsets” is important. Do not move the final line within its beat. The current final traces prove that its late jump can collect slot 2 and be photographed airborne, while no input produces a grounded finish. Shifting the beat and course end together preserves that relationship.

### Texas wash

- Move `bridge-run` / recovered `Dry-wash choice` from 38 → **35**.
- Move its recovery end from 43 → **40**.
- Keep all wash primitive offsets unchanged: wash-floor `+1.25`, wash-rim `+2.05`, souvenir `+2.29`.
- Keep `big-sky` at 31. This produces about four nominal seconds of genuine release before the wash bank, instead of roughly seven.
- Keep power at 44. The wash finishes by nominal 40, leaving four nominal seconds of clear ground before Super Paws.

Expected Explorer visibility: wash optional onset moves from about 34.9 real seconds to roughly **32.3–32.5**, reducing the 24.5–34.3 decision-empty interval by about 2.5 seconds without adding collision.

### Mosswood consolidation

- Move `canopy-choice` from 20 → **17**; move recovery end 24.5 → **21.5**.
- Move `second-rebound` from 27 → **24**; move recovery end 32 → **29**.
- Keep `mossy-floor` at 13 and `root-combination` at 35 for this experiment. Do not move the power beat.
- Keep canopy-choice reward offsets and the actual y=500 branch platform geometry unchanged.

This forms one episode: moss breath → visible optional acorn line → three nominal seconds later the supported branch rebound. It does not add a second elevated route or hazard. Moving `root-combination` in the same experiment would make the causal result harder to read and is unnecessary until the consolidated canopy episode is watched.

Expected Explorer visibility: first optional onset moves from about 16.7 real seconds to roughly **14.2**, ending the 6.3–16.2 vacancy earlier. The second branch episode moves from a 26.1 onset toward **23.5**, reducing the repeated empty forest wall while retaining recovery between actions.

### Coast optional pearl action

Add one optional `treatLine` to the existing `tide-combination` / recovered `Driftwood landing` beat at 31:

```js
{ kind: 'treatLine', offset: 4.0, phrase: 'foam-pearls', optional: true,
  heights: [95, 145, 215, 275] }
```

Constraints:

- No souvenir: slot 1 remains the existing physical souvenir at `+2.25`; slot 2 remains the final pearl.
- No route gate, surface, collider, wave, or new mandatory input.
- The four-point rising line spans 0.72 nominal seconds under the compiler's 0.24 spacing and fits one ordinary leap.
- The first pickup is at nominal 34.64, after the crab/driftwood landing sequence but well before the power at 41.
- Mark it optional/bonus so missing it cannot break Flow/combo.

This puts a voluntary second leap into the measured 31.5–35.7 real-time vacancy. Material art should let retreating foam reveal the line, but the gameplay proposal stands without adding a colliding wave.

### Alpine and Ember

Apply only the four-second shared tail trim in the first experiment. Do not move their midrun collisions or rewards yet.

- Alpine's 29.1–33.9 gap should first be addressed through the existing cornice/powder material approach, since its next encounter is already a power sequence and adding another action risks crowding.
- Ember's 19.8–28.2 rest is the most defensible long quiet interval. Keep it. The prism choice already follows it, and the earlier warning-state collision showed the cost of adding timing pressure casually.

## Power and expiry constraints

Super Paws lasts six real seconds. The four-second course trim must not move the finish ahead of expiry or place the final reward inside a still-powered collision sequence.

Required relationships in compiled world coordinates and actual runs:

1. Last smash contact occurs before power expiry on every difficulty and both dogs.
2. Power expiry occurs before the first final optional pickup. A minimum **0.75 real seconds** of ordinary-speed control between expiry and the player's final-leap takeoff is the acceptance floor; prefer 1.0 s.
3. No smash obstacle moves. The tail trim changes only the final beat and end, so current fallback windows remain intact.
4. Power speed easing must return toward base speed before the final reward trace chooses its takeoff. Test actual `gameSpeed`; do not infer this from six nominal manifest seconds.
5. The course must retain at least 1.5 real seconds after the final smash even if expiry happens later, so fracture/effect cleanup cannot overlap the finish capture pathologically.

Likely margins are adequate: the last recovered smash content ends around nominal 43–45.5, while final optional lines remain around 55.2–57.3 after the paired shift. The exact real-time trace is still required because power pickup and easing differ from nominal spacing.

## Tests to add or adjust

Do not weaken historical or dynamic tests. Recovery tests should derive authored counts and coordinates from recovery-2 rather than encode a universal two-obstacle template.

1. **Provenance/storage:** recovery-2 archives recovery-1 before comparison; archive failure preserves recovery-1 bytes; photo buckets remain independently readable.
2. **All-combination completion:** both dogs × five trails × three difficulties, with early/central/late ordinary-leap timing and power deliberately missed. Existing recovery physical traces should run unchanged except expected layout ID and shorter total duration.
3. **Power timeline:** record pickup, every smash contact, expiry, first final optional pickup, chosen takeoff, and finish. Assert the relationships above, including ≥0.75 s ordinary-control margin.
4. **Final choice:** retain the current 30 airborne chosen-finish traces and 30 grounded no-input traces. They should continue collecting/not collecting slot 2 respectively after the paired beat/end shift.
5. **Coast foam pearls:** on both dogs and all difficulties, search the same bounded takeoff leads used by the independent reward harness. At least one lead must collect the entire `foam-pearls` phrase with zero damage; no-input and a deliberate miss must still finish cleanly and must not break combo for missed optional pickups.
6. **Mosswood supports:** retain actual y=500 support, clear-floor, camera/HUD, and launch-partition checks. Add ordering assertions: mossy-floor < canopy-choice < second-rebound < root-combination, with at least 2 nominal seconds between the optional line's last pickup and the rebound trigger.
7. **Pacing measurements:** recompute real visibility gaps at 1200 world units. Acceptance for this scoped candidate: shared post-power gap decreases by at least 3 real seconds on every trail; Texas wash decision enters at least 2 real seconds earlier; Coast has no decision-empty interval longer than 3 seconds from 55–67% course progress; Mosswood has no decision-empty interval longer than 7 seconds from 10–55%.

Existing tests that assert exact finish durations or recovery-1 layout IDs must be updated to recovery-2 expectations. Tests of historical photo springs, route gates, pipelines, and dynamic-2 remain unchanged because they validate preserved layouts, not the recovery candidate.

## Playable comparison and rejection rule

Capture matched recovery-1 and recovery-2 normal-speed runs at both 4:3 viewports with:

- no input Explorer;
- ordinary clean inputs with power deliberately missed;
- optional-reward inputs.

Review only the modified windows: Texas 27–40 s, Coast 28–39 s, Mosswood 11–30 s, and all trails from power expiry through finish. Keep recovery-2 only if the modified action is identifiable before its pickups demand input, the quiet interval still reads as a change of mood, and the final airborne/grounded choice remains legible. Reject or revert a shift if it makes two cues compete, causes power effects to run into the final decision, or merely increases collectible density without producing a distinct path or payoff.

