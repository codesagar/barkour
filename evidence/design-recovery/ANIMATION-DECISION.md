# Running animation timing decision

## Decision

Keep the original 12-frame order and 50 ms manifest durations for both dogs. Do not omit a frame and do not slow the base cadence yet. The same-position production-scale study does not show a uniquely discontinuous frame; the apparent shimmer in ordinary play is primarily the intended rapid alternation between flight, contact, compression, and extension, made harder to read by small display scale. Removing one of the superficially similar compressed poses would damage the footfall sequence.

Preserve the source sheets, frame manifests, 512×512 frame geometry, common paw root `(256,456)`, and original-expression Neet rendering.

## Inspection method and evidence

On the current original-expression candidate at `http://127.0.0.1:8013/`, I stopped the production animation loop, started Texas with each dog, and rendered run frames 0–11 at their exact production transform and ground position. I captured them at 1280×720 and 1024×768. Each sheet is ordered left-to-right, top-to-bottom:

- `animation-study/1280x720-dog0-sheet.png` — Buddy
- `animation-study/1280x720-dog1-sheet.png` — Neet
- `animation-study/1024x768-dog0-sheet.png` — Buddy
- `animation-study/1024x768-dog1-sheet.png` — Neet
- `animation-study/metrics.json` — alpha bounds and centroids measured from the untouched source cells

At Explorer's initial speed (`gameSpeed = 6`), the multiplier is 1.0: each frame lasts 50 ms and one cycle lasts 600 ms. The runtime can accelerate the same frames with trail speed and Super Paws; at the 1.65 clamp a frame lasts about 30.3 ms and a cycle about 364 ms. This study evaluates the manifest cadence at normal scale; the faster powered case remains a separate tuning risk.

## Frame-specific findings

Frame numbers are zero-based and times describe the 600 ms base cycle.

### Buddy

- Frames 0–3 (0–200 ms) form a coherent airborne extension into front-paw contact. Frame 3 is the first clearly grounded pose; the change is a landing beat rather than a registration jump.
- Frames 4–7 (200–400 ms) carry weight, compress, lift, and compress for the opposite stride. Frames 5 and 7 look similar in torso height, but their foreleg/hindleg relationships differ. Keeping both preserves the two-sided footfall rhythm.
- Frames 8–11 (400–600 ms) extend back into suspension. The largest measured horizontal alpha-centroid change is frame 7→8, about 14.3 source pixels, which is about 5 screen pixels at 1280×720 and less at 1024×768. It corresponds to the body lengthening out of compression, not a detached anatomical part.
- Frame 11→0 closes cleanly: the measured centroid change is approximately `(3.0, -2.9)` source pixels, and the extended silhouette remains continuous.

### Neet

- Frames 0–3 (0–200 ms) are a coherent extension-to-contact sequence. The head, ears, back line, and short tail remain stable relative to the root.
- Frames 4–7 (200–400 ms) are the most visually active portion. Frame 5 is a compact crouch, frame 6 shifts weight down onto a straighter support leg, and frame 7 compresses for the next suspension. The frame 5→6 centroid moves about `(7.1, 22.2)` source pixels, or roughly 7 screen pixels vertically at 1024×768. This is the largest local change, but the silhouette explains it as weight transfer; frame 6 is not a corrupt or off-model outlier.
- Frames 8–11 (400–600 ms) return to flight. Frame 9→10 has a roughly 24.6-source-pixel vertical centroid change, caused by the transition from gathered legs to full extension. At production size it reads as propulsion rather than anatomy flicker.
- Frame 11→0 closes cleanly at approximately `(-2.1, -3.0)` source pixels.

Across both dogs, paw bottoms reach the declared root line in the contact poses, while airborne poses rise above it as expected. Head size, ear count, muzzle position, coat pattern, and torso mass do not abruptly change in one isolated frame. Neet's closed mouth also stays coherent throughout now that the overlay is absent.

## Why no cadence or frame edit now

A base slowdown would make the 12 generated still poses more individually visible without adding interpolation, which can make minor texture changes more noticeable. A speedup hides those changes but weakens readable footfalls. The current 600 ms Explorer cycle is a reasonable compromise and matches the authored manifest.

Omitting frame 5, 6, or 7 from either dog would create a larger compression/contact jump. Omitting a flight frame would make the long body extension snap. There is no frame with a detached limb, changed head scale, lost ear, broken silhouette, or root error that justifies destructive culling.

The 15% closer comparison is not needed to decide frame order. Enlarging the world would make each texture inconsistency easier to see but would not change the continuity finding; camera scale should be evaluated as a composition/gameplay decision with route clearance, not used to repair a sound run cycle.

## Recommended playable experiment

Keep the base manifests unchanged and compare only the runtime acceleration ceiling in a later candidate:

1. **A — current:** run animation multiplier remains capped at 1.65.
2. **B — restrained acceleration:** retain the exact frames and 50 ms manifest, but cap visual run cadence at about 1.35 while leaving physics and world speed unchanged.

Record both dogs for 8–10 seconds in late Trailblazer movement, normal powered movement, and power expiry at 1280×720 and 1024×768. Judge paw-contact readability, apparent foot sliding, and whether power still feels faster. Keep B only if it reduces high-speed flicker without making the dog look as though it runs in place. No facial or source-sheet edits belong in this experiment.

## Limits

- This is a visual continuity assessment from production rendering and source alpha geometry, not biomechanical motion capture.
- It covers level running. Takeoff, apex, fall, landing, bump, and finish use the jump/idle sheets and need their own transition review if those reactions change.
- The current candidate was inspected in browser viewports, not on a physical iPad panel.
