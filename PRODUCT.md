# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Barkour is for casual players and dog lovers taking a short break. iPad and desktop landscape are the primary experience. iPad portrait remains comfortable; a phone is played on its side, whether its rotation is locked or not. No account or platform-game experience is required.

## Product Purpose

Barkour — The Great Pawventure is a welcoming, one-button dog adventure with natural environmental interactions. Choose Buddy or Neet and any of five open destinations. A deliberate press makes one full leap: the dog hurries its stride to plant its hind paws, gathers low, then springs; the trail supplies anticipation, movement, variation, and breathing room. The exact crossing pose becomes a downloadable finish keepsake.

## Positioning

Five authored, deterministic trails each have a distinct dynamic identity. Texas gallops over fences and tumbleweeds; Alpine flies off powder lips; the Coast waits for crabs, then goes; Mosswood bounces from mushroom to mushroom and ducks under boughs; Ember keeps a beat with rising crystals. Each ends with a flight over something huge. Everything to leap is sized from the real leap of the dog that is running, so a leap always fits what it is for. They do not require more controls, currency, grind, unlocks, or accounts. Every trail is open from the start, and has four hand-written days that come round as the dog comes home, so that another run is another trail.

## Operating Context

- Go works immediately. Options contains difficulty, sound and fewer effects.
- Space, Up, pointer or touch makes one full leap. Holding neither repeats nor changes its arc. A deliberate press within 160 ms before landing can buffer a leap; concurrent sources retain one-gesture ownership.
- All five destinations remain open. Runs take about a minute, with quiet intervals before and after demanding sequences.
- Explorer records bumps and grants recovery immunity but never ends through damage. Adventurer and Trailblazer have three hearts; ten things in a row without a touch bring one back, and a run can carry on from the water bowl halfway. The modes differ in rules as well as speed: Adventurer has water under the ledges, and Trailblazer's lakes and giants need a kick.
- A press at the very top of a ramp, or just before a mushroom, is a kick: the dog flies higher. It is the same one button and never needed in Explorer.
- Gameplay fills the available browser viewport. HUD, Pause and Options are restrained overlays. Browser fullscreen is optional.
- Normal gameplay never changes camera scale or ground position. Resizing/orientation may recompute composition; jumps, launches, boosts and impacts cannot.
- Ramps, powder lips, mushrooms and warm vents launch grounded paws about a quarter higher than an ordinary leap, and two thirds higher with a kick. Elevated routes always have a way through below, wet in the harder modes.
- Super Paws gives protection and an eased speed boost for as long as there are things to run through. Contact visibly breaks material into harmless, short-lived fragments. Missing the pickup always leaves ordinary-leap solutions.

## Capabilities and Constraints

- Static HTML5 Canvas, CSS, vanilla JavaScript. Deterministic fixed 120 Hz simulation. No engine migration or third-party runtime requests.
- Shared gravity 1650 px/s². The ordinary leap is −960 px/s for an average dog, adjusted by each dog's build and momentum (owner decision, December 2026). Differences stay subtle, 10 to 20%, and every trail must be fair for every dog. The numbers are in `js/dog-body.js`; the rules are in GAME_DESIGN.md.
- All five trails use `<track>-v3-recovery-5`, written as scores in `js/trails.js` and fitted to the leap of the dog that runs; compiler version remains 3 and records use version 4 with explicit Explorer/challenge rules. The later days of a trail (`js/trail-days.js`) add `-day-2` to `-day-4` to that id and keep their own records, rosettes and photos. Historical elevation-1, dynamic-2 and recovery-1 to recovery-4 manifests and fixture inputs remain available unchanged.
- Comparisons require matching layout, course, rules, capability, difficulty and input category. Incompatible record replacement must archive successfully first. Historical awards are never recomputed.
- Current finish photos have an independent recovery-5 bucket. Original v1–v4 buckets and readers remain available. Blocked storage cannot prevent play or downloading the current finish photo.

## Brand Commitments

Buddy and Neet remain identifiable through their original raster art. Buddy keeps his dark markings, floppy ears, long tail and integrated pant. Neet keeps his tan coat, pointed ears, short tail and alert closed muzzle, which opens only to lick the winner. The rejected vector tongue overlay is removed. Original sheets, frame order and paw pivots remain intact. In play, menus and new photos the dogs are painted parts on a shared skeleton, in the same likeness; the original frames remain for browsers without WebGL2 and for older photos. Quiet procedural scenery supports the dogs; industrial machinery and decorative false platforms do not belong in the current game.

Buddy and Neet are both male. They stand about the same height, so they share one display size. Buddy is the sturdier, more solidly built dog; Neet is lean and light. Buddy's torso is 43% longer than the average dog's and fuller (owner decisions, December 2026: first 30% longer, then 10% more in both length and fullness). Both have bright, light brown eyes (owner decision, December 2026). Their art, skeletons and leaps keep those builds: same standing height, different length and mass. Neet is quick and springy and leaps a little higher; Buddy is longer-striding, heavier on landing and leaps a little lower.

## Future Direction: Your Own Dog

The long-term vision is that players photograph their own dog and play as that dog. Nothing is built for this yet; the owner set it as a foundation on 2026-12-23. Design toward it now:

- **Identity-neutral by default.** Player-facing text (UI, toasts, results, photo captions, accessibility labels) refers to the dog by name or as "your dog", never with he/she pronouns. Don't add gendered copy, gendered cosmetics or gendered defaults. Buddy and Neet are male, and internal docs may say so, but nothing in the game should depend on a dog's gender.
- **Characters are data, not code.** A dog is a presentation asset (`js/pet-manifest.js`) plus the per-dog data below. Keep new character features (motion profiles, frame data, expressions) in per-dog data that a generated pack could supply, with safe defaults, rather than branching on `assetId`.
- **Build and temperament are parameters.** A dog is a build (`js/dog-body.js`), a sheet of painted parts (`js/dog-art.js`) and how they fit the shared skeleton (`js/dog-shell-data.js`). Motion follows from those, so a new dog's pack can bring its own.
- **Privacy.** A player's photos would be personal data. Any future pipeline needs an owner decision on where processing happens; today the game makes no network requests and that stays true until decided (see `docs/PLATFORM.md`).

## Product Principles

1. One deliberate action; physical response supplies depth.
2. Anticipation before consequence, then recovery space.
3. Dynamic behavior must have a visible physical cause, continuous motion and a readable consequence.
4. Local impacts supply force while the camera stays steady. A missed press costs one bump, never two: the next leap is still there at its usual place.
5. Completing a trail is an accomplishment; replay belongs to the player.
6. Local-first history, open destinations, no progression economy.

## Accessibility & Inclusion

Keyboard, pointer and touch share the same policy. Focus loss pauses and clears input. Dialogs retain focus; controls remain keyboard navigable. Sound is optional. Necessary hazard movement and warnings remain visible with fewer effects or reduced motion. Reduced effects retain compact material fracture. Menu controls are at least 44 CSS pixels; browser zoom remains enabled.

Browser viewport testing is not physical iPad testing. Automated completion does not establish enjoyment, voluntary replay, audible mix quality or screen-reader gameplay. Current implementation and precise evidence limits are in `evidence/traversal-revision/REPORT.md`; previous release reports are historical and their tongue/machinery judgments are superseded by owner feedback.
