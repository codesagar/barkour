# Comparative playtest — 8–12 people

**Status:** Prepared, not conducted. No participants, quotations, device observations or retention outcomes are invented here.

## Questions

Does the new Texas course produce more voluntary retries and more specific remembered moments? Do tap/hold, the shield trade, magnet trails and the smash section change decisions? Can first-time players explain a failure and choose a concrete next goal? Does the portrait advance preview compensate for its closer view?

## Participants and setup

Recruit 8–12 people, roughly half casual mobile players and half experienced runner/platform players. Include people who prefer fixed-leap controls, reduced motion or sound-off play. Include at least two smaller phones (e.g. approximately 320–390 CSS pixels wide), a midrange Android device and an iPhone when available. Record model, OS/browser, orientation and accessibility settings; do not infer device performance from viewport emulation.

Use the preserved `baseline-adventure.zip` on a separate local port/browser profile from v2. The baseline snapshot is the pre-edit working adventure, including its dog assets; it is not a Git checkout of the older endless runner. Unzip it into a separate folder and serve it there. Never clear an owner's actual localStorage. Use disposable test profiles and retain the original version's original controls/instructions.

Counterbalance order: half play baseline then v2, half v2 then baseline. Alternate which group sees Buddy/Neet first. Keep Explorer difficulty, screen/device and dog the same within each participant's comparison. For an odd total, alternate the extra participant's order. Use neutral labels A/B; do not tell people which is newer or expected to win.

## 25–35 minute session

1. **Consent and context (3 min).** Ask about runner experience, control preferences and motion/audio needs. Explain that stopping is welcome and the game, not the person, is being evaluated. Obtain separate consent for any screen/audio recording.
2. **Unprompted first experience (5 min per version).** Say: “Choose a dog and try this trail. You can continue, change something or stop whenever you want.” Do not explain powers, jump timing or rosettes. Observe the first jump, the first collision, pause discovery and any voluntary retry. Avoid think-aloud during the first minute so observation does not teach them.
3. **Immediate recall (2 min per version).** Ask: “What moment do you remember most?” “What happened when you were hit?” “What would you try differently?” “What did each power do?” Ask for concrete examples before offering the review's terminology.
4. **Focused second run (4 min).** Let the participant choose a next goal. In v2, observe whether they vary jump height, choose the shield trade, notice the advance preview, stay low during Super Paws, and understand its exit. Do not count a goal suggested by the facilitator as spontaneous mastery intent.
5. **Mobile/access pass (5 min).** Try sound off and the other orientation. Where appropriate, try fixed leap and reduced motion. Ask the person to pause, find the control option, reopen records and retry. Include user zoom/text scaling. Stop motion or sound immediately if uncomfortable.
6. **Comparison (3 min).** Ask which experience they would choose for another run, why, what felt unfair, and whether the dog/hazards/scenery looked like one world. Invite criticism rather than a numeric praise score.

## Observation sheet

One anonymous row per participant/version/run:

- Participant code, order, version, dog, difficulty, device/orientation, sound, assistance, reduced motion.
- First-obstacle outcome; whether instructions were seen; accidental input; time to first deliberate jump.
- Each failure's section and observed contact; participant explanation in their own words; whether it matches the visible event. Separate observer inference from a direct quote.
- Voluntary retry before a prompt; chosen next goal; number of runs before stopping.
- Low/high line choice, shield preserved/spent, magnet understanding, smash behavior, expiry comprehension.
- Preview noticed before the obstacle entered portrait view; confusion about approximate arrival time or crystal state.
- Finish/stars/rosettes; ability to identify a next goal and interpret difficulty/control records.
- Remembered moment, comparison preference, frustration, perceived control, visual coherence.
- Frame-time capture where available; thermal/battery condition; interruptions and loading failures. Report skipped recordings explicitly.

Do not collapse all these observations into one “engagement score.” Keep paired outcomes and short case summaries so a problem affecting two smaller phones is not hidden by the desktop average.

## Decision rules

Use directional evidence, not statistical significance from a tiny sample. Advance if more people voluntarily retry v2 and name a specific new moment/goal, while first-run comprehension and fairness are not worse. A recurring issue in even 2–3 participants (especially misunderstood portrait cues, involuntary shield spending, launch disorientation or missed power teaching) warrants an iteration before widening the audience. Fix severe accessibility/fairness failures regardless of preference votes.

Counterbalanced order helps reveal learning effects. Report raw paired counts and exceptions. Do not describe session retries as retention, and do not infer chart success.

## Follow-up

With separate permission, invite the same people to access both versions on a later day without assigning play time. Record voluntary return and chosen version only with consent. Then recruit a broader sample after the largest comprehension/fairness problems are fixed. No follow-up messages or tracking have been sent or installed by this implementation task.
