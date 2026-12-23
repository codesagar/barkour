# Review implementation tracker

> Follow-up: quiet procedural backgrounds restored and exact-pose finish photos added. Current suite: **36/36 passing**. See [latest changes and validation](FINISH_PHOTOS.md). The original painted-background screenshots/performance below document the prior iteration.

Status: all five priorities implemented across all five destinations. Engineering and browser gates below passed. Human comprehension, enjoyment, audio mix and physical-device gates remain open; implementation acceptance does not imply those outcomes.

Baseline: 12/12 existing tests passed. Existing working-tree changes and character sources were preserved. `baseline-adventure.zip` contains the pre-change runtime for comparative testing. No deployment or external account changes were made.

| Priority | Implementation / justified alternative | Acceptance evidence | Status |
|---|---|---|---|
| A · Authored courses | Seven sections, route choice, paired hurdles, release, signature, smash parade and final reward leap. Texas incoming tumbleweed; Alpine snowball/launch; Coast patrol; Mosswood canopy launch; Ember collision phases. Real surfaces replace speculative platforms/gaps. | All 30 ordinary combinations complete without damage; 90 missed-power/imperfect-timing runs; 60 mastery combinations; moving/pair safe input window minimum 0.550s; five real RAF runs about 49–54s active. | Implemented; automated and browser gates pass. Relative fun of destinations needs players. |
| B · Art/audio | Five original painted panoramas, uniform dog camera, material highlights/shadows, terrain contacts and break particles. Original musical motif with destination voicing, ambience, powers and finale. Preserved source packs and playback contracts; original 256px gameplay exports reduce decode memory. | Native desktop/phone frames for all worlds; bounded two-scene cache; measured frame/render timings; 7 audio tests including 450 simulated seconds, gesture/mute/pause/voice cleanup. Browser mute/fullscreen verified. | Implemented; visual/code/runtime gates pass. Mix was not auditioned; physical-device performance remains open. |
| C · Agency and powers | Press immediately, release for hop, hold for leap, fixed-leap assistance. Low/high treat lines; shield spend-or-save rosette; split magnet trails; taught two-smash parade with warning and safe exit. | Released buffered hop and surface release regression; full/low reward differences; normal/no-power/assisted/mastery paths; intentional damage recovery; star expiration clearance. | Implemented; simulation/control gates pass. Tap/hold usability requires human observation. |
| D · Mobile/access | Closer portrait camera at 90% pace with silhouette/approximate-ETA advance preview, responsive landscape, 44px controls, 12px+ gameplay text, optional fullscreen, forgiving practice, contextual hints, focus trapping, scaling, mute and consistent decorative reduced motion. | 1280×800, 390×844, 320×568 and 844×390 inspected; no horizontal overflow. Conservative desktop warning >=1.423s at maximum boost; portrait preview measured 1.8426 wall seconds before hard boosted incoming contact. Actual keyboard/pointer, focus, archive disclosure, mute, fullscreen and media preference checks. | Implemented; emulated viewport/browser gates pass. Physical touch, screen reader, zoom ergonomics and sound-off preview comprehension require users/devices. |
| E · Mastery/replay | Three optional rosettes earn a named souvenir; correct pre/post goals; same-category best-score section deltas. Versioned difficulty/fixed-vs-variable records, v1 archive. Section comparisons chosen over an obstructive ghost; no currencies/dailies introduced. | 60 mastery paths get 3 stars, all 3 rosettes and 2 smashes. Version/key validation, preserved old data, combo behavior and browser results/records checked. | Implemented; engineering/UI gates pass. Retry and later-return effects unmeasured. |

## Findings → refinements

1. **Launch fell onto the following log:** moved the pad to nominal 33.2s and verified all dog/difficulty routes. Releasing a prior press also cut the automatic arc; separated surface launch ownership.
2. **Shield-protected practice contact left teaching active:** complete the encounter before shield resolution. Practice remains free if the shield was missed.
3. **Portrait dog was too small:** width 850 and slower portrait simulation improve presence. Since this removes long scene sightlines, added a tested advance preview with silhouette, approximate ETA, pair label and crystal state. The close scene alone is not the warning guarantee.
4. **Launch silhouette overlapped HUD / wider view left a sky strip:** widened launch cameras, lowered paw framing and extended scenery/culling coverage. All five native gameplay frames reviewed independently.
5. **Menu controls and portrait messages overlapped:** enlarged menu layout, wrapped messages and reused the lower portrait hint region. Uniform canvas/backing scaling removed dog stretching; backing size follows the displayed aspect ratio.
6. **Treat star denominator disagreed with collected bonus treats:** count all 89 treats; 54 earns the treat star. Optional bonus misses still do not break combo.
7. **A wider hard hurdle pair punished early timing:** retained close paired spacing and increased Trailblazer hurdle size instead; reran contiguous timing tests and imperfect-input runs.
8. **Final collision cue was immediately stopped:** stop music before scheduling the final hit sound.
9. **Large decoded character cost:** use the unchanged source 256px run/jump atlases with source-rectangle scaling. Keep 512px idle art, world geometry and common paw pivot. Verified byte identity and draw geometry.
10. **Keyboard Enter on the legacy disclosure started a run:** include summary in modal focus traversal and exclude modal controls from global gameplay shortcuts. Actual Tab/Enter/Escape retest passed; records close is visible and sticky.
11. **Results navigation could end below the card edge:** separate fixed result actions from the keyboard-focusable scrolling summary, with a visible scroll hint on small views.
12. **Stale mixed script versions broke early reloads:** content-hashed JS/CSS URLs and a regeneration script. The final loaded build has no new console errors.

Independent bounded design and audio reviews challenged mechanics, framing, timing, cleanup and documentation. Final design review found no blocking defect in its inspected scope. These reviews are not participant playtests.

See [validation](VALIDATION.md), [design rationale](../GAME_DESIGN.md), [art provenance and prompts](../assets/scenery/ASSETS.md) and [8–12-person playtest protocol](PLAYTEST_PROTOCOL.md).
