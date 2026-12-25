# Barkour — a dog's afternoon adventure

## Direction

Choose a companion, discover a place, make satisfying leaps and bring home a photograph. The dogs are the emotional center. Quiet procedural scenery, natural material silhouettes and a restrained cream/forest interface support them. Remove an unconvincing addition instead of compensating with more labels, particles or mechanisms. Clean must still have anticipation, action, consequence and rest.

The picture is drawn at the screen's own sharpness, up to 5120 pixels wide (1000 with Fewer effects). Far scenery is solid and flat: no pale veil over the hills, nothing see-through behind the trail, and sunbeams stay behind the trees.

Owner feedback rejected the prior Neet tongue and Texas machinery. Those decisions and the favorable older reports are superseded. The current game uses original dog expressions and removes the industrial Texas interaction entirely.

## Leap, ownership and recovery

An average dog's full leap is −960 px/s under shared 1650 px/s² gravity (about 279 px high and 1.16 seconds airborne). Holding never changes or repeats it. Intentional 160 ms buffering, concurrent-source ownership and automatic-surface ownership remain. Grounded paws trigger ramps, powder lips, mushrooms and vents: −1080 px/s left alone (about 353 px high, 1.31 seconds airborne), −1240 px/s with a kick (466 px, 1.50 seconds). In the layouts before recovery-5 every launch is −1240 px/s and jumping before one bypasses it.

What a leap depends on (`js/dog-body.js`), kept to subtle differences:

- **Gathering.** A press starts a 0.26 s take-off that grows out of the running stride. The dog hurries the rest of that stride along to the next landing of its hind paws, gathers low over them while the front already rises, and springs nose up. The body tips over at the top of the leap and comes down nose first. The wait is the same wherever in the stride the press comes: if it changed with the stride, some take-off moments could not be reached at all. Pressing again meanwhile does nothing. If the ground ends first, at a ledge or cut bank, the dog leaps from the edge. A ramp, lip or mushroom reached meanwhile takes over.
- **Build.** Each dog has a trunk length, leg length and mass around 1. Lighter and longer-legged dogs leap higher. Neet reaches about 106% of the average height and Buddy 94%. A longer dog has a longer collision body, and a taller one carries its belly higher. Any numbers are clamped so a trail stays fair.
- **Momentum.** It is gone on landing and back after 0.62 s of running, about one stride. A leap asked for before landing takes 0.29 s to leave the ground and reaches about 13% less height, so it is also shorter.
- **Launchers** throw every dog on the same arc, because the ledges ahead are built for it.

The times to press on today's trails are in the next part. Measured on recovery-4 with Super Paws missed and one fixed press timing per run, the unbroken range of clean timings averages 565 ms for Neet and 447 ms for Buddy, against 561 ms with the old equal, instant leap. The tightest is Buddy at the first patrolling crab on Coast Explorer, 280 ms. The press comes about 0.26 s earlier than for an instant leap.

### The dog you see

The physics moves one point. A skeleton (`js/dog-rig.js`) follows that point and the shape of the trail, and the dog's painted parts are stretched over it (`js/dog-shell.js`). It never feeds back: with it or without it, a run is the same to the last digit, and a test holds that.

The forelegs hang where a real dog's do: the point of the shoulder sits at the front of the chest, a still dog's forepaws stand under it, and the elbow stays close to the ribs. The upper arm folds back as the legs gather but doesn't reach level at a run.

Chest and leg are one skin. Trunk and legs come from one painting of the standing dog, and the top of each leg hangs on the ribs and hands over to the leg's own bones on the way down, so the throat runs into the breast and the breast into the foreleg as one line in every pose. The trunk under it gives way with the legs. Buddy's coat hangs over the join; Neet's is short, so the shape itself has to be right.

- Paws stay where they land until they leave the ground. They land on trail only. Past the end of a ledge or ramp a leg reaches out into the drop.
- The last half second of the countdown is the dog's start. It waits about 70 px behind the line, crouches, pushes off and crosses the line at full speed as play begins. The clock, trail and records start at the line as before.
- Landings, ramps and hills move the body over several steps, never in one.
- Where WebGL2 is missing, or while it is lost, the earlier sprite dogs are drawn and the countdown ends without a run-up.

To add a dog, give it a build in `js/dog-body.js`, a part sheet, a painting of it standing and one of its trunk without legs, and their fit in `scripts/build-dog-shells.py` and `js/dog-shell-data.js`. It then runs, leaps and lands with no code of its own.

Replays under older rules (`legacyRules`, `historicalDynamic`) keep the equal body and the instant leap.

## Today's trails: fitted to the leap (recovery-5)

The owner saw it first: the dogs leapt far higher than anything asked of them. Obstacles had been drawn at a size and then checked for whether a dog could clear them, so most of a leap was wasted above a knee-high fence, and there was no reason to press at one moment rather than another. `js/trails.js` turns that round. A trail is written as a score, one letter per thing to do, with how many seconds the player should have to press. The size of each thing is worked out from the real leap of the dog that is running and its real speed at that spot.

- **Each dog gets its own trail.** Neet leaps higher, so Neet's fences are taller. The time to press is the same for both, and so is the moment the next thing comes.
- **Tall means tall.** Standing things take 50 to 75% of a leap. Heaps (hay, snowbanks, crabs, logs, cinders) are domes, lower at the edges than in the middle, and wide enough that a leap has to be placed.
- **What is drawn is a little bigger than what bumps**, always in the player's favour: paws may brush the top of a fence, which rattles, and "Close one!" says so.
- **Nothing keeps time by the clock.** Rollers, crabs and rising crystals are placed by how far off the dog is, so a trail is the same on every run whatever happened before. A bump or Super Paws never changes how fast the next stretch is run.

### One button, more to do with it

There is still one press and one leap. What changes is what the press means where the dog is.

- **Kick.** A press at the very top of a ramp, or just before a mushroom or a vent, throws the dog higher (−1240 px/s against −1080 left alone). Rosettes and the best treats hang where only a kick goes.
- **Water** (washes, melt, tide, brooks, lava cracks) needs a leap from near the edge. A dog that misses sinks in for a moment and hops out on the far side.
- **Steps and stones** are landed on. Coming up short is a scramble, never a wall.
- **Low boughs** ask for no press at all, right after a run of leaps.
- **Ledges** are reached by a launch and crossed by leaping from one to the next. The way down below is always open.
- **Lakes** are as long as a whole flight. **Giants** (a hay mound, a sleeping snow dog, a sandcastle, an old oak, a geode) end every trail.
- **Super Paws** is a run through things on a beat that tightens, with the biggest last.

### How hard, and how it grows

Each trail gets about 18% faster from start to finish (14% in Explorer), the time to press shrinks and the leaps come closer together. The first thing on a trail is low, with extra room, and its bump costs no heart. A bowl of water in the middle is a rest and the place to carry on from.

| | Explorer | Adventurer | Trailblazer |
|---|---|---|---|
| Speed, start to finish (px/s) | 348 to 396 | 420 to 498 | 480 to 564 |
| Time to press, start to finish | .53 to .42 s | .35 to .26 s | .30 to .20 s |
| Hearts | none lost | three | three |
| Kick counts within | .60 s of the top | .48 s | .38 s |
| Lakes and giants | flown over by themselves | flown over by themselves | need a kick |
| Under the ledges | soft ground | water | water |
| Only here | | a creek in the middle of Super Paws | rollers in pairs |
| Things to press for | 16 to 20 | 22 to 26 | 27 to 33 |

So the modes differ in rules and not only in numbers. In Explorer a dog left to itself still gets home, with one star and no rosettes. It is the mode to relax in: leaps come a little further apart, things stand as tall as ever but give way at the edges (`soft`, 18 px more than usual, so a near miss brushes the top instead of bumping it), and after a bump the help line comes back for the next thing until one is cleared. A player who is new to it, late by a little and off by a seventh of a second, bumps about 1.5 things in a run; it used to be 2.6. In Adventurer and Trailblazer ten things in a row without a touch bring a lost heart back, which gives a shaky start something to play for.

A missed press costs one bump, never two: the leap is cut short, the dog slows, and the next leap is still there at its usual place. Tests hold this for every thing on every trail.

### Five trails that play differently

| Trail | What it is about | Its own things | Ends |
|---|---|---|---|
| Texas | Galloping: fences in twos and threes, a bench to leap off | Tumbleweeds, a creek, ledges that climb, haystacks and mesa steps | Over the harvest mound at sundown |
| Alpine | Flying: a powder lip first of all | Snow walls, snowballs, a frozen lake, shelves that step down | Two lips in a row, the second over a sleeping snow dog |
| Coast | Waiting, then going: opens on tide rocks | Piles of crabs, tide channels, driftwood arches, beach balls, a dive off the pier | Over a sandcastle |
| Mosswood | Bouncing and ducking: mushrooms in chains | Low boughs, root walls, a canopy, a brook | A chain of mushrooms up over the old oak |
| Ember | Keeping a beat: crystals that rise in time | A vent over lava to open, basalt columns that climb, lava rocks | Over a geode by moonlight |

Three rosettes per trail each hang where a different skill reaches: off an edge, off a kick, between ledges, over the giant. Treats on the ground are strewn in each trail's own pattern. The light moves on through the run, so each trail ends at another time of day than it began. The other dog waits past the gate.

### Four days on every trail: why run it again

A finished trail used to be over. The same presses in the same places, a second time, are practice; only a few people want that. So each trail has four days, all written out by hand in `js/trail-days.js`, with the same letters and the same rules as the first. Nothing is dealt at random, and the day that is up stays the same however often it is tried.

| Trail | First day | Second | Third | Fourth, by night |
|---|---|---|---|---|
| Texas | Clear skies | High water: up on the ledges first, then stones and a lake | Tumbleweed wind: everything rolls, the harvest mound early, the stampede runs home | Starlight: slow and high, ledges and ramp after ramp |
| Alpine | Powder day | The big melt: a lake jump, the shelf, thin ice | Snowball fight: the snow dog first of all, then rolling snowballs and stairs | Northern lights: silver trees, the mirror lake, twin lips |
| Coast | Fair tide | Low tide: mud flats, up the reef, the longest row of rocks | Crab parade: crabs at a trot, the castle early | Lantern night: two lagoons, a dive off the pier |
| Mosswood | Mushroom morning | After the rain: water at every turn, a deep pool | Falling leaves: low branches, ramps in place of mushrooms, a storm of leaves to the gate | Firefly night: the canopy in the dark, long chains of mushrooms |
| Ember | Crystal dusk | Rising glow: vents, a lake of light, columns out of it | Rolling rocks: by daylight, the geode in the middle | Shooting stars: the long row, more time in the air than on the ground |

- **A gait of its own.** New things in the old rhythm feel like the old trail, so a day also has a `tempo` (time from leap to leap) and a `pace` (how fast the ground goes by). The second day is wide and even, the third quick, with three leaps close together and then a gallop, the fourth slow and mostly in the air. The big one, the stampede and the bowl stand somewhere else each day.

- **Coming round.** A homecoming brings the next day, and after the fourth the first again. Out of hearts, the same day is tried again. A day that has been reached is open in every mode, so Explorer, which nobody can lose, opens them all. From the second day on, the title names the day that is up, and a press brings another.
- **A wish.** The dog who waits past the gate hopes for one thing: dry paws all the way, the crabs left in peace, every kick timed, one very close call. It is said once under the count and again when the game is paused, which also tells whether it can still come true. It can be missed without losing anything; the card at the end says that it is still open. Each day has two, one at a time, and never what the stars or rosettes ask for anyway. After those comes the same one always: a better run than the best. The very first run on a trail asks for nothing.
- **Coming home to each other.** The dog who waits goes down in a play bow as the winner comes in: shoulders well below the rump, a full breast under the throat, elbows and forearms flat on the ground, the paws sliding out ahead of them, and the neck rising out of the shoulders to a low, level head. Neet is as slim as a Chihuahua, so between ear and shoulders there is as much neck as when he stands, and his head stays above his back; Buddy's is lower and hidden by his coat. The measures come from photos of dogs in a play bow; what the bones can't say (breast, throat, belly, rump, the point of the elbow) is moulded on (`mould`, `elbow` and `throat` in js/homecoming.js). Then the one who waited gets up forward over the paws, brings one hind paw after, and stays low while the winner comes to a stand. As the winner lifts his nose the other steps in under it and up beside his face, so the two never meet nose to nose and both mouths stay clear of each other, and licks his cheek: three laps, then a rest, then three more, less and less often. The two are brothers, so the licks stay on the cheek: the tongue comes out on the lower cheek and goes in again just below the eye, well away from the mouth and nose and never on the eye itself (`way` and `face` in `Thanks.mouth`). The one who licks is drawn in front. His muzzle tilts up, the tongue lies out flat and broad over the lower lip, and the whole head sweeps up with it; then the tongue slips in and the head drops back for the next lap. That sweep is what makes it a lick on a phone, where the tongue itself is a few pixels long. The winner tilts his head well back to offer the cheek, so that his own mouth is seen to be free of it, shuts both eyes and is nudged up by every lap; both tails are up and swinging. In between, the one who licks tucks his head under the winner's chin with his eyes shut. The measures come from photos of dogs who lick another dog's cheek or eye. The result card waits for the first two laps, about 3.4 seconds after the line instead of 2, and stands beside the pair while they go on; a press brings it at once. With fewer effects there is no bow, only a slow lean and one lap at a time. None of it happens when the hearts run out.
- **A flag.** It stands where the best run of this day came to: as far as the dog got, until the day has been brought home, and from then on as far as it got without a bump. It stands on open ground, never where something has to be leapt or run through, and is named the first two times.
- **Kept apart.** Every day has rosettes, stars, a best score and photos of its own. The first day keeps the records it always had.
- **On the card at the end.** *Run again* names the day it leads to and why to go: a new day, rosettes left there, a wish, or a score to beat. It is the answer to a press when that day has not come home yet. *Same day again* is below it, smaller. An earlier day chosen on the title doesn't lose the place.

So the second run is another trail in another light and another rhythm, the fifth is the first one again with something to chase in it, and the tenth still has a best to beat.

### What the tests prove, and what they don't

`tests/trails.test.cjs` plays every trail with both dogs in every mode, pressing early, in the middle and late in every stretch. It checks sizes against the leap, times to press, growth along a trail and between modes, kicks, lakes, falls, streaks, and an even picture at any frame rate. `tests/day-2`, `day-3` and `day-4.test.cjs` do the same for the later days, and `tests/days.test.cjs` checks how they open and come round, what is kept for each, that every wish can come true and none does for a dog left to itself, that carrying on from the bowl keeps what was won and lost, that no two days of a trail are built alike, and that the flag never stands in the way. That proves a run is fair. Only people can say whether it is fun, and whether they want another.

A second button, a longer leap for a longer press or a choice of two routes at once would change what the game is. They are left for the owner to decide.

## Earlier layouts

Recovery-1 to recovery-4, dynamic-2 and elevation-1 stay as they were, for old records, photos and replays; `course.fitted` keeps every new rule away from them. In them Explorer continues through bumps with 1.6 seconds of immunity, Adventurer has three hearts and Trailblazer two, the ordinary launch is −1240 px/s, and there is no kick.

Recovery-2 trimmed empty intervals. Recovery-3 answered the owner's rejection of Alpine's apparent random spawning and clutter, and of the loss of exciting ramps and log routes: one snowball from a fixed shoulder, higher launches, raised landings. Recovery-4 (terrain-1) gave all five trails benches, banks, dunes and terraces that the dog climbs and drops from, with hazards on level ground only. Research, rejected alternatives and acceptance evidence are in `evidence/design-recovery/`.

## Deterministic course contract

Production constructs `Course(track, difficulty, {recovery:true})` with the running dog's body, selecting recovery-5 (`<track>-v3-recovery-5`) for all five trails. Explicit `recoveryRevision:1` to `4` selects the preserved earlier geometry, which compiles as it always did. Terrain is a list of `[nominal seconds, height]` knots above the base ground (y=600), eased with smoothstep; an equal pair of times is a drop-off. The validator rejects step-ups and slopes steeper than 0.62 rise per run at Explorer pace. Grounded paws follow terrain that falls up to `TERRAIN_FOLLOW` (8 px) per step; any larger drop becomes a fall. `{dynamic:true}` selects historical dynamic-2; bare construction selects historical elevation-1. Rendering and collision read the same current obstacle geometry. Cosmetic settings cannot change hazard phase or support geometry.

The simulation uses a fixed 120 Hz step, caps stalled frames and interpolates rendering. On the fitted trails frame times are snapped to the screen's own rhythm and everything on the trail is drawn between its last two steps, so the picture moves as evenly as the clock. None of that changes a run: the same presses give the same run at 30, 60, 120 or an uneven number of frames. Course events, fragments and particles are bounded. No per-run event listeners, new combat input or engine migration are introduced.

## Framing and expression

The stage fills the browser viewport during play, pause and results. Ground is at 88% of stage height on a wide screen and 77% upright. View width is `max(1180 + 60 × mode, 820 × aspect)` with mode 1 to 3, and `max(990, 780 + 105 × mode)` upright, so the harder modes show more of what is coming. Sideways a thing comes into view about 3.5 seconds before its press, upright about 1.3, which is why a phone plays on its side. In a window lower than 400 px the ground line rises just enough to leave 48 px under it, room for the help line above a phone's home bar. Scaling is uniform. Dog x stays 260 world units. Only viewport or orientation changes recompute this; leaps, boosts, bumps and launches do not. Earlier layouts keep their own framing.

A phone plays on its side. Where its browser turns the page along with it, that is all. Where the page stays upright, because rotation is locked or an app never turns, the whole game lies on its side in it (`js/sideways.js`), so that turning the phone is enough: menus, cards, album and options as well. The first two times a sign says “Turn your phone”, the right way up for a phone held upright. Computers and tablets never see any of this and keep their upright layout.

Instructions are few and always in one place, on the ground just under the dog: a line the first time something new comes, a ring that fills towards the moment to press, and "Now!" when it is there. They stop once the player has shown they know. Rosettes, hearts, treats and the way home share one small strip at the top.

## Contact and sound

Super Paws lasts as long as the run of things it is for, with protection and an eased 20% speed boost. It doesn't help over water. Missing it leaves ordinary-leap solutions. Destruction originates at body/obstacle contact, with brush, timber, powder and crystal fragments. Debris is harmless, capped at 18 events and 1.05 seconds per event, and drawn behind the dog. Reduced effects retain compact fragments. No screen shake or simulation pause accompanies contact. On the fitted trails a bump shows one short burst where the dog touched, the thing itself is knocked away, and nothing is drawn over the dog's face.

Audio is local synthesis, gesture-unlocked, optional and suspended on pause. Cooldowns and a 24-voice cap limit repetition. Lifecycle checks are engineering evidence; audible mix quality remains unverified without hardware listening.

## Keepsakes and history

Version-4 results carry explicit Explorer/challenge rules, course layout and body capability: `dog-bodies-v1` now, `equal-pet-v1` for runs from before the dogs had their own builds. Comparisons require matching provenance. Replacement must archive the exact incompatible record successfully first. Historical stars and values are read as recorded.

Current photos use `barkour_finish_photos_v4_recovery_5`, independently capped at 24; earlier recovery-4, recovery-3 and recovery-2 photos appear together as earlier trail memories. Every earlier bucket and reader remains available. A photo freezes the actual animation frame and normalized height at crossing, plus, when present, the motion layer's drawn pose (frame, pitch, squash); malformed motion data is dropped and the sprite frame renders instead. A painted dog also stores its whole pose as a short list of numbers, checked the same way, so the picture shows the exact stride or leap. Photos from before the painted dogs keep their sprites. The static composition adds headroom for a high pose without changing its recorded height or live camera. Export is 1200×1000 PNG and remains available when persistence is blocked.

## Evidence and acceptance

Tests reject physics, timing, input, framing and storage regressions. They do not establish natural expression, artistic cohesion or enjoyment. The recovery workflow combines actual normal-time keyboard/pointer runs, production-size frame inspection, controlled diagnosis and independent critique. Timed frame sequences are labeled separately from real-time videos.

`evidence/traversal-revision/REPORT.md` records the subsequent owner-directed correction; `evidence/design-recovery/REPORT.md` preserves the earlier decision/evidence index; `STATUS.md` preserves the milestone record. The baseline source, hashes and videos are preserved there alongside decision notes, the rejected midpoint, browser/resource checks and the later candidate. Physical iPad behavior, audible mix quality and human replay appeal remain outside what browser automation can prove.
