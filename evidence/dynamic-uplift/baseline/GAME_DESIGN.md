# Barkour release candidate — v4 rules on v3 courses

## Intent

A simple, welcoming dog adventure with the energy of a race. Buddy and Neet, the scenery and the journey carry the experience. One deliberate press makes one predictable ordinary leap. Simplicity is a positive choice; players need not study hold duration or optimize multiple systems.

The release candidate completes the simplicity-first journey: dog/destination/Go arrival, forgiving Explorer, calm progress and encounter cues, and a selected-dog finish photo. Optional challenges and Run details preserve depth without requiring performance study. Course geometry and the ordinary leap remain unchanged.

## Ordinary leap and input

- Space, Up, pointer and touch start the existing full leap on contact: −960 px/s, gravity 1650 px/s², roughly 279 px high and 1.167 simulation seconds airborne. The simulation remains fixed at 120 Hz.
- Release duration has no effect. Holding never starts another jump. Concurrent held sources form one gesture until every source ends. Pointer cancellation/lost capture ends only the matching pointer and cannot cut the arc.
- Another deliberate press while airborne can buffer a full leap for 160 ms before landing. Releasing that press does not turn it into a hop. Early aerial presses expire. Pause clears held and buffered input.
- New full runs, retries and section practice always use fixed leaps, even if the historical saved preference says variable. The preference remains stored. Legacy character hop helpers remain isolated for historical regression coverage, outside the new-run input path.
- No finish-specific exception, gesture, height control or repeated-jump assistance exists.

## Authored courses and teaching

The active manifests author distance in nominal starting-speed seconds, not actual arrival time. Texas has ten beats through nominal 62; each other destination has seven through nominal 60. Actual durations depend on acceleration, pickups and portrait pacing (90% simulation pace); about a minute is the useful player description.

| Trail | Existing encounter sequence |
|---|---|
| Texas | Two forgiving fences → canyon reward line → three rolling tumbleweeds → open sky → pipeline lift, two supported pipes and gap → Super Paws fences → arch/photo |
| Alpine | Automatic powder launch → quiet descent → launch/snowball → summit reward line → snowball → Super Paws snowbanks → arch/photo |
| Coast | Crab patrol → shore breath → patrol → sand reward line → crab then driftwood → Super Paws driftwood → arch/photo |
| Mosswood | Chevron rebound → quiet floor → canopy reward line → spring/log → spring then stump → Super Paws → arch/photo |
| Ember | Harmless outlined prism → solid prism → returning prism/basalt → quiet shelf → reward line → Super Paws crystals → arch/photo |

Texas keeps its original 44 px and 82 px introductory fences, spacing and no-heart-cost contacts. Both teach the same ordinary leap. Failure feedback describes no jump, late takeoff or landing contact; it never blames hold duration.

The initial beat cue has its own notification bookkeeping, independent of section-score transitions, and appears as the first encounter approaches. Opening guidance retires after a clear, contact, automatic launch or bypass on every destination. Brief teaching feedback survives incidental Flow/collection messages. Section practice uses the same control and contextual cues without a tutorial screen. Notification priority is recovery (100), expiry (90), power pickup/miss (80), persistent local encounter guidance (70), then incidental scenery. Collection/Flow cannot replace essential guidance. The pipe-edge cue stays through the relevant approach; spring previews name and draw the spring itself.

## Springs, supports and powers

Springs require grounded contact and retain their original geometry and impulse: powder/chevron launches use −1120 px/s; pipeline/photo launches use −840 px/s. Airborne dogs can bypass them. Release cannot shorten a surface-owned launch. The finish gives a neutral GOOD DOG arch/automatic-photo cue, without asking for a manual jump.

Texas's spring lifts the dog onto two real elevated pipes with a leapable gap. Missing the gap returns safely to the shared ground without heart loss. Other illustrated shelves are scenery unless declared as support geometry. All trails share gravity and equal dog capability.

Current v3 manifests spawn one Super Paws pickup each, no shields or magnets. Ground collection gives six seconds of protection and an eased 20% speed boost. Marked obstacles remain clearable with ordinary leaps when the pickup is missed. Shield/magnet machinery and older course definitions remain preserved, without changing historical outcomes.

## Scores, recovery and compatibility

Scores, the all-treat denominator, rosettes, multipliers, Flow and section scores remain internally. Explorer collisions record damage, reset the active phrase and grant the same 1.6-second immunity, while continuing in place. No checkpoints, automatic ordinary jumps or respawn menu exist. Adventurer and Trailblazer retain three/two-heart endings. Section practice uses the same input and course, and saves no result or photo.

New full-run results are v4 with `explorer-recovery-v1` for Explorer and `heart-challenge-v1` for the two heart difficulties. Course definitions remain v3 with unchanged `*-v3-elevation-1` layouts and the common pet body. Presentation/cue refinements do not alter score geometry. V4 comparisons require matching rules, course version, layout, capability, difficulty and fixed category. V3 results remain readable but are not compared with v4, including heart challenges; this deliberate boundary keeps the new contract explicit.

Original v1/v2/v3 record and photo buckets stay independent and untouched by v4 writes. Unknown/incompatible v4 entries archive before replacement; failed archive writes prevent destructive replacement. Blocked storage still permits play and current in-memory PNG download. Historical variable records retain their labels and star values. A test-only `legacyRules` start option replays the supported historical v3 contract for immutable regression fixtures; the player interface never exposes it.

## Arrival and completion

The selected dog and all five destinations remain visible choices, with Go ready on first load. Difficulty, sound and fewer effects live in labeled Options; saved choices are respected. The public passport quota and obsolete shield/magnet guide are removed. Portrait retains a selected-dog preview.

Completion centers the exact-pose photo and a truthful finish message. Next adventure visits the following destination and wraps from Ember to Texas; Run again repeats the same dog/trail/difficulty. Choose a trail returns to the open selection screen. Save photo requests a PNG download and reports that request accurately; it cannot claim the user kept the file. Stars, score, time, rosettes, damage and compatible comparisons are behind Run details. No missing-goal homework appears.

## Art, camera and access

Preserve the original dog packs, frame timing/order, proportions, paw pivot and equal gameplay body. Quiet procedural scenery remains. No art, animation, camera or collision geometry was changed for Stage A.

Portrait retains its advance silhouette/ETA preview and adjusted pacing. Reduced motion freezes decorative layers and removes particles/dust/shake; necessary hazard motion remains. Sound-off play retains text cues. Pause, focus handling, optional fullscreen, zoom and dialog focus support remain.

Crossing the finish captures the selected dog's exact frame and height before the result overlay. Grounded and airborne photos are valid. The automatic photo spring uses ordinary grounded ownership. GOOD DOG, flags, tape and stripe remain shared by live play and the postcard. Storage failures leave the current in-memory download available.

## Evidence and readiness

See `evidence/gameplay-research/RELEASE_CANDIDATE_REPORT.md` for the final validation matrix, source hashes, screenshots, exported PNG and known limits. Earlier Stage A reports and reviews remain historical. Finite deterministic scenarios support correctness; browser viewport inspection supports composition on those layouts. Neither proves enjoyment, voluntary replay, physical-phone latency/performance, screen-reader playability or audible mix quality.
