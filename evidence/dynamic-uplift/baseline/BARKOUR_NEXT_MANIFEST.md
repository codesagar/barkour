# Barkour Next — Product and Gameplay Manifest

**Status:** Approved direction for the next major gameplay iteration  
**Working name:** Barkour Next  
**Technical version note:** The current repository already calls its course and record format `Adventure v2`. This manifest describes the owner's next product iteration. Any incompatible course, scoring, replay, or record changes must therefore use a new internal version (normally `v3`) rather than overwriting existing v2 data. A public-facing version name can be chosen later.

## 1. Purpose

Barkour Next should turn the current polished one-button runner into a short, memorable adventure that is immediately understandable, exciting to play, and rewarding to master. A new player should be able to choose a dog and start running without studying systems. A returning player should discover better routes, cleaner timing, stronger flow, and a specific reason to try again.

The game must also be designed for a future in which players can upload a photograph of their own pet and receive a Barkour-ready cartoon character. Custom-pet generation itself is not part of this version. The gameplay and rendering contracts introduced now must avoid choices that would make that future needlessly unfair or brittle.

## 2. North star

> A one-minute playable adventure film starring your dog: one button to understand, meaningful timing and routes to master, and one moment from every trail worth remembering.

The desired emotional sequence is:

1. **Recognition:** “That is my dog, and I can play immediately.”
2. **Confidence:** “I understand what the game wants from me.”
3. **Surprise:** “That moment was exciting.”
4. **Ownership:** “I chose that route and performed that run.”
5. **Invitation:** “I know exactly what I want to try next.”

## 3. Non-negotiable product principles

### 3.1 Perceived size, equal capability

The default Barkour contract is **mechanical equality across pets**.

- Every dog uses the same input rules, gravity, jump envelope, run speed, powers, damage rules, and collectible reach.
- Breed, apparent body size, leg length, weight, age, or fluffiness must not automatically grant an advantage or disadvantage.
- Records do not need to be separated by pet identity while pets share the same capability contract.
- A player's favorite pet must never feel like the “wrong” competitive choice.

Pets may still look meaningfully different. A labradoodle should not be rendered as though it has the proportions of a chihuahua. The solution is to separate presentation geometry from gameplay geometry:

- **Paw root:** a common world-space contact point under the feet.
- **Gameplay body:** one canonical, forgiving collision body used by every mechanically equal pet.
- **Visual bounds:** pet-specific metadata describing the visible body, including long torsos, tall ears, tails, and fur.
- **Presentation scale:** a bounded visual scale and offset that preserve recognizable proportions without changing physics.
- **Focus point:** pet-specific metadata for menu framing, cameras, effects, and finish photos.
- **Silhouette envelope:** the maximum visual space courses must keep readable around all supported pet shapes.

Decorative extremities such as ears, tails, and fluffy fur do not collide. Course clearances and camera framing must be tested against representative small, medium, tall, long, and fluffy silhouettes so that equal mechanics do not produce visibly absurd contact.

If mechanically distinct pets are explored later, they must be an explicit, opt-in product decision. Abilities must not be inferred from a real animal's breed or body. Capability-changing modes would require separate records and must preserve a viable route for every pet. This manifest does not authorize those differences.

### 3.2 Simple surface, deep mastery

Excitement must not come from control complexity.

- The core control remains **tap for a hop, hold for a leap**.
- Fixed leap remains available for players who do not want hold-duration timing.
- Do not add a mandatory swipe, directional control, virtual joystick, action button, inventory, or mid-run ability selector.
- Terrain, timing, route placement, contextual surfaces, moving hazards, audiovisual rhythm, and temporary automatic transformations create variety around the same input.
- Introduce at most one unfamiliar gameplay concept at a time.
- Present at most one meaningful route decision at a time.
- Keep the safe route visually obvious. Optional mastery routes may be harder but never visually deceptive.
- Explorer difficulty must be completable using only the base jump lesson. Advanced scoring cannot be required for ordinary completion.
- The ordinary HUD shows only information needed for the current decision. Deeper comparisons belong before or after a run.
- Powers remain automatically collected and activated unless later playtesting establishes a compelling, simple alternative.

The game should be easy to operate and difficult to perfect—not difficult to parse.

### 3.3 Fair spectacle

- Each destination must contain one authored signature moment that changes the emotional intensity of the run.
- Set pieces may look dangerous while preserving a clear, tested safe response.
- Essential hazards are always telegraphed with shape and motion; sound and color reinforce but never carry the warning alone.
- Surprises may change the scenery or stakes, not invalidate an input the player could reasonably believe was correct.
- Quiet recovery beats remain part of the course rhythm.

### 3.4 Attachment before economy

- Buddy, Neet, and future pets remain the emotional center.
- Finish photos, reactions, expressive animation, trail memories, and personal improvement are preferred rewards.
- Do not add currency, energy, loot, consumable inventory, mandatory accounts, daily chores, or locked base destinations.
- Custom pets should eventually deepen attachment, not create a marketplace of gameplay advantages.

### 3.5 Local-first, deterministic, and resilient

- Core play remains available without an account, network connection, cloud storage, or persistent browser storage.
- Course outcomes remain deterministic for the same version, category, and input history.
- Gameplay state never depends on decorative randomness.
- Existing records are preserved as versioned archives when compatibility changes.

## 4. Version outcomes

Barkour Next is complete when it achieves all of the following:

1. **Pet-neutral foundation:** Buddy and Neet run through the canonical pet contract, and the runtime can accept new character manifests without dog-specific physics code.
2. **One showcase-quality course:** Texas proves the new movement, rhythm, set-piece, mastery, art, and retry model before it is replicated.
3. **Five mechanically distinct destinations:** Each destination has a unique course rhythm and signature interaction while retaining the same input language.
4. **Visible skill expression:** Better timing and route choice produce stronger flow, audiovisual response, and results without making the beginner path harder to understand.
5. **Excellent learning loop:** Failure is understandable, retry is fast, and practice does not corrupt full-run records.
6. **A clear next goal:** Results identify one useful next attempt rather than displaying an undifferentiated list of systems.
7. **Mobile-ready spectacle:** Portrait, landscape, desktop, reduced-effects, fixed-leap, keyboard, pointer, and touch paths remain first-class.
8. **Honest evidence:** Automated validation establishes correctness; human testing separately evaluates comprehension, excitement, voluntary replay, and later return.

## 5. Feature scope

### 5.1 Canonical pet presentation contract

Create a stable character interface that can support future generated pets without implementing image upload or generation.

Required manifest concepts:

- Stable pet/asset identifier and display name.
- Animation clips and state mapping.
- Common paw-root pivot.
- Visual bounds and focus point.
- Bounded presentation scale and baseline offset.
- Canonical gameplay-body reference rather than pet-specific collision power.
- Optional presentation-only tags for framing and effects, such as `small`, `tall`, `long`, or `fluffy`.
- Schema version and validation errors that fail safely to a known character rather than preventing play.

Acceptance:

- Identical input histories produce equivalent gameplay outcomes for Buddy and Neet.
- Representative extreme silhouette fixtures can be rendered without changing course geometry or physics.
- Menu, gameplay, HUD, effects, and finish-photo framing use manifest metadata rather than hard-coded pet names.
- No new system branches on `Buddy`, `Neet`, breed, or apparent size to determine capability.

### 5.2 Authored course and terrain grammar

Replace destination variations of one shared obstacle template with a small, reusable authored grammar. Add only the terrain primitives required by proven course designs.

Initial primitives:

- Flat and gently sloped ground with a continuous paw surface.
- Explicit launch surfaces.
- One-way raised routes that reconnect safely to the main route.
- Moving hazards with bounded, deterministic motion.
- Breakable obstacles during a clearly signaled power state.
- Treat and rosette paths authored independently from obstacle arcs.
- Recovery zones and camera landmarks.

The course data must express beats and intent, not only a sequence of obstacle timestamps. Each beat should declare its teaching purpose, safe response, optional mastery response, warning requirement, and recovery exit.

Acceptance:

- Every obstacle pattern has a tested safe input window.
- Explorer always has a readable safe route.
- Portrait warnings preserve sufficient reaction time despite the closer camera.
- Visual scenery never implies an unsupported collision surface.
- A course author can change a beat without editing the simulation loop.

### 5.3 Texas showcase trail

Texas is the vertical slice and quality bar for the other destinations. Target roughly 50–70 active seconds, subject to playtesting.

Proposed dramatic sequence:

1. **First paws:** two generous actions teach hop and leap through play.
2. **Canyon fork:** one clear safe route and one optional rosette route.
3. **Tumbleweed rhythm:** a readable, escalating sequence of moving hazards.
4. **Big-sky release:** a quiet stretch with ground treats and character presence.
5. **Bridge run:** spectacle rises while the valid response remains simple.
6. **Super Paws stampede:** an automatic power fantasy built from the same input.
7. **Golden arch finale:** an ordinary finish plus an optional expressive finishing leap.
8. **Homecoming:** the run resolves into a pet-centered celebration and finish photo.

The bridge and stampede are hypotheses. Prototype them with simple geometry first. Keep, revise, or replace them based on comprehension and enjoyment evidence.

Acceptance:

- A first-time player can state the basic control and explain a collision.
- The signature moment is memorable without an explanatory paragraph.
- The safe route never requires an advanced technique.
- At least one route choice changes what the player does, not just which collectible they touch.
- The run contains a clear build, peak, release, and finish.

### 5.4 Passive Flow system

Add a simple performance layer that rewards skill without adding another control or resource-management burden.

Flow can recognize:

- Clean obstacle clears.
- Intentionally close clears within a fair, visible margin.
- Complete treat phrases.
- Rosette routes.
- Clean landings or authored rebound sequences.
- Consecutive successful beats.

Flow must be communicated primarily through the world: musical layers, confident pet animation, restrained trails, environmental reactions, and concise callouts. It must not become a large meter the player must constantly manage.

Rules:

- Flow builds from successful play and decays gently during inactivity.
- Damage breaks the current phrase but does not erase the entire run's accomplishments.
- Missing an optional item does not punish the player.
- Flow may improve score and presentation but does not gate course completion, destinations, pets, or the finish photo.
- Reduced-effects mode limits decorative Flow output without hiding its essential state.

Acceptance:

- New players can ignore Flow and complete the run.
- Returning players can explain at least one action that improves Flow.
- Audio-off and reduced-effects players receive equivalent essential feedback.

### 5.5 Destination-specific power moments

Keep the same powers and capabilities for every pet, but make Super Paws feel authored for each trail. A power moment may temporarily change presentation or contextual movement while preserving a single input and a tested ordinary-jump fallback.

Candidate identities:

- **Texas:** fence-smashing stampede.
- **Alpine:** downhill powder rush.
- **Pacific Coast:** wave or pier sprint.
- **Mosswood:** connected canopy bound.
- **Ember Ridge:** prism-break rhythm.

These are directions, not immutable specifications. The shared rule is that the player understands the temporary objective within one safe encounter.

### 5.6 Distinct destination courses

After Texas passes its gates, adapt the successful grammar without cloning its exact sequence.

- **Alpine Dash:** momentum, snow launches, and an avalanche spectacle.
- **Pacific Coast:** patrol timing, tide or wave cadence, and a pier finale.
- **Mosswood Trail:** rebound surfaces, low-versus-canopy routing, and a forest opening.
- **Ember Ridge:** clearly signaled phase rhythm, breakable clusters, and a musical prism finale.

Each destination receives:

- One mechanic it teaches.
- One variation of that mechanic.
- One combination with a previously learned action.
- One quiet recovery beat.
- One signature set piece.
- One optional mastery line.

Do not add a destination mechanic if it requires another permanent control or cannot be read without text during normal play.

### 5.7 Retry, practice, and failure guidance

- Restart the full trail quickly without returning through the menu.
- Add optional section practice for authored challenge beats.
- Practice never writes full-run stars, scores, records, or souvenirs.
- When technically reliable and visually unobtrusive, show the previous takeoff point or a short trajectory clue for the failed encounter.
- Guidance distinguishes early takeoff, late takeoff, insufficient hold, landing contact, and unavoidable-looking presentation errors.
- Game-over and results screens recommend one next action.

Acceptance:

- Retry controls are immediately reachable by touch and keyboard.
- Repeated restart does not leak input, audio, animation, or course state.
- Advice matches the recorded collision evidence.
- Practice can be exited into a clean full run.

### 5.8 Progressive mastery goals

Keep the approachable three-star contract. Add depth through progressively disclosed route goals rather than currencies or a dense objective screen.

- The first menu continues to prioritize choosing a pet, trail, and difficulty.
- The results screen selects one context-aware next goal: a missing star, a rosette route, a cleaner section, or a stronger Flow phrase.
- Additional route challenges remain optional and can be viewed deliberately.
- A later mastery variant may remix a completed trail, but all base destinations remain open and the remix cannot require payment, grinding, or a login.
- Time remains secondary until players have meaningful control over speed and routing.

### 5.9 Audiovisual choreography

- Preserve the quiet, readable background hierarchy.
- Add stronger foreground contact, destination materials, visible landmarks, and authored camera emphasis at launches and finales.
- Expand pet animation only where it improves input feedback, emotion, or a major beat.
- Build music in layers that respond to course sections and Flow.
- Sync important pickups, clean clears, power transitions, and finales to musical or rhythmic feedback without making sound mandatory.
- Prefer a few authored peaks over constant particles, shake, and noise.

### 5.10 Results and finish memories

- Preserve the exact-pose finish photo as a signature Barkour feature.
- Generalize photo framing to pet manifest bounds and focus points.
- Make the other current or future companion pet part of the homecoming when feasible, without blocking completion on additional assets.
- Summarize the run through one proud moment, one next goal, and the existing star/rosette facts.
- Preserve download behavior when storage is blocked.

## 6. Explicitly out of scope

- Uploading pet photographs.
- Generating or moderating custom pet art.
- Accounts, cloud sync, online pet profiles, or sharing infrastructure.
- Mechanical differences based on breed, size, or uploaded appearance.
- A pet marketplace, stat economy, equipment, consumable inventory, or gacha.
- New base destinations beyond the current five.
- PvP, global leaderboards, live operations, daily streaks, or timed chores.
- A general-purpose public level editor.
- Mandatory controls beyond tap/hold and the fixed-leap alternative.
- A framework or engine rewrite without evidence that the current architecture blocks a manifest requirement.

## 7. Versioning and data compatibility

- Preserve `barkour_adventure_records_v2` unchanged.
- Store incompatible new records under a new versioned key and show prior records as an archive.
- Never compare scores across course or scoring versions as if they were equivalent.
- If all pets remain mechanically equal, records may remain grouped independently of pet identity.
- If a future capability profile changes mechanics, records must key by capability profile—not breed name or pet appearance.
- Finish-photo metadata must store a stable pet asset identifier and enough normalized pose data to survive presentation-scale differences. Version the photo format if the existing schema cannot do this safely.
- Missing, invalid, or unavailable storage never prevents play or current-photo download.

## 8. Delivery milestones

### Milestone 0 — Baseline and contracts

- Preserve the current dirty working tree and record baseline test results.
- Document the current input, physics, storage, camera, and asset contracts.
- Introduce and test the canonical pet presentation interface without changing gameplay.
- Create a versioned course/record boundary for incompatible work.

**Gate:** Existing behavior remains playable; Buddy and Neet produce equivalent simulation outcomes; current records remain readable.

### Milestone 1 — Texas playable prototype

- Introduce the minimum authored terrain/course primitives.
- Build the full Texas dramatic sequence with placeholder art.
- Implement fast retry and the first useful failure evidence.
- Keep Flow limited to one or two testable signals.

**Gate:** All safe paths and warning windows pass automated tests; the complete course is playable on desktop and phone layouts; no major comprehension issue is known and ignored.

### Milestone 2 — Texas showcase quality

- Refine course rhythm and route decisions.
- Complete Texas audiovisual choreography, set piece, power moment, results, and finish memory.
- Validate fixed leap, reduced effects, sound off, keyboard, pointer, and touch-oriented layouts.
- Conduct the prepared comparative human playtest when participants are available.

**Gate:** Texas produces directional improvement in remembered moments, understandable failures, and voluntary replay without worsening first-run simplicity.

### Milestone 3 — Five destination identities

- Build Alpine, Coast, Mosswood, and Ember from shared proven primitives.
- Give each a unique teaching sequence, rhythm, set piece, mastery line, and power treatment.
- Avoid copying Texas section-for-section.

**Gate:** A player can distinguish trails by what they do, not only by their palette or obstacle skin.

### Milestone 4 — Mastery, resilience, and release candidate

- Complete contextual next goals, practice coverage, section comparisons, and compatible records.
- Finish responsive, accessibility, performance, long-session, and storage-failure passes.
- Run an integrated visual and gameplay review across all destinations.
- Update player-facing and engineering documentation.

**Gate:** The definition of done below is satisfied with evidence and honest remaining limitations.

## 9. Validation plan

### Automated and engineering evidence

- All pets, destinations, difficulties, and control modes complete through tested safe paths.
- Equivalent pets produce equivalent gameplay outcomes for identical inputs.
- Imperfect timing, missed powers, damage recovery, route rejoin, restart, pause, focus loss, and storage failure are covered.
- Warning windows are measured at the fastest relevant closing speeds.
- Simulation remains refresh-rate independent.
- Versioned records and finish photos migrate or archive without destructive overwrite.

### Browser and device evidence

- Inspect representative desktop, portrait-phone, and landscape-phone layouts.
- Exercise real keyboard and pointer input; distinguish emulated touch layouts from physical-device evidence.
- Check reduced motion/effects, sound off, browser zoom, fullscreen where supported, focus management, and orientation changes.
- Measure loading, frame time, decoded asset memory, and repeated-run stability where tools permit.

### Human evidence

Use the existing comparative protocol as a starting point. With 8–12 participants spanning casual and experienced players, look for:

- First-run understanding without facilitator teaching.
- Ability to explain why a collision occurred.
- A specific remembered moment.
- Recognition of a route decision or Flow-improving action.
- Voluntary retry and a self-chosen next goal.
- Sound-off, fixed-leap, reduced-effects, and smaller-phone comprehension.
- Later voluntary return, measured separately from same-session retry.

Do not describe automated completions as fun, session retries as retention, or a small directional study as market proof.

## 10. Definition of done

Barkour Next is done only when:

- The one-button/fixed-leap control contract remains immediately understandable.
- Pet appearance and gameplay capability are cleanly separated.
- No supported pet silhouette creates misleading or visibly broken collisions in the tested envelope.
- Texas meets showcase quality and the other four destinations have genuine mechanical identities.
- Every trail contains a memorable but fair peak and a recovery beat.
- Flow adds expression without becoming a required system to manage.
- Failure guidance is accurate and retry is fast.
- Results offer a clear next goal and preserve finish photos.
- Current records are not destroyed or silently compared with incompatible runs.
- Accessibility and responsive behavior remain first-class.
- Tests, browser evidence, design rationale, and known human/device validation limits are documented.

## 11. Decision rules for future ideas

Before adding a feature, ask:

1. Does it make the pet, the jump, the route, or the trail more expressive?
2. Can a first-time player ignore it and still have a complete experience?
3. Does it preserve equal capability for future custom pets?
4. Can it be taught through play with one visible decision at a time?
5. Does it create a remembered moment or a meaningful next attempt?
6. Can its fairness and performance be verified?

If the answer is no to several of these, the feature does not belong in this version.
