# Buddy for Barkour

An engine-neutral side-view character pack for an endless runner. Start with `buddy.animations.json`. All frame indices are **zero-based** and read left-to-right, top-to-bottom.

## Files

- `512/`: 512×512 untrimmed frames, PNG and lossless WebP sheets, and JSON hash atlases.
- `256/`: equivalent half-size exports; same frame order and relative origin.
- `previews/`: GIFs on an opaque neutral background, animated transparent WebPs, and a contact sheet. These are review media, not the runtime sheets.
- `preview.html`: self-contained animation test stage; double-click to open. Press Space to jump, P to pause, or Right Arrow to inspect frames. Asset download links use the adjacent files.

| Animation | Frames | Timing | Behavior |
|---|---:|---|---|
| run | 12 | 50 ms each / 20 fps | Loop; 600 ms per gait cycle |
| jump | 8 | Per-frame timing in manifest | One-shot pose study; use states below in gameplay |
| idle | 6 | 2.1 seconds per cycle | Loop with held alert poses and a quick blink |

## Placement

Every full-size frame is 512×512 with a common ground/root pivot at **(256,456)**. Draw at `(worldX − 256 × scale, groundY − 456 × scale − jumpHeight)`. At 256 resolution, halve those pixel coordinates. Normalized origin is `(0.5, 0.890625)`.

The character faces right. Left-facing use may mirror around the **same pivot**; do not reverse frame order. Buddy has no established side-specific marking or held prop. Use a uniform draw scale: do not fit individual frames to their opaque bounds, since this makes his body size change with his stride.

The export preserves the generated illustrated style and adds no motion blur, floor, dust, or shadow. The manifest's `sources` entries record the native source-sheet dimensions. Those sheets are registered onto a common export canvas. A 512-pixel canvas is the export geometry, not a claim that every pose was natively rendered at 512 pixels. Recommended frame draw size is 160–240 pixels; inspect against your game's camera. Set Buddy's size relative to other characters in the game; the photographs do not establish a calibrated physical scale.

## Jump state machine

The game owns position, velocity, gravity, collision, and the jump height. The pose sheet does not contain a baked world-space jump arc.

1. On jump input: optionally play `takeoff` (jump frames 0–1). For an instant-response runner, apply upward velocity immediately and skip the anticipation frame or overlap it with the first simulation step.
2. While rising: hold `rise` (frame 2).
3. Near the apex: hold `apex` (frame 3).
4. While falling: hold `fall` (frame 4).
5. On ground contact: play `land` (frames 5–7), then resume `run`.

Never wait for the entire jump animation to finish before checking collision. Never continuously replay the takeoff or landing pose while airborne. In a game with downward-positive velocity, rising means `velocityY < 0` and falling means `velocityY > 0`.

The manifest includes an initial body-hitbox suggestion. It is deliberately independent of the animated silhouette; tune it for Barkour's obstacle sizes and desired forgiveness. Exclude ear tips and tail from obstacle collision.

## Texture import

- RGBA, straight alpha (unpremultiplied), sRGB color.
- Frames are untrimmed and unrotated. PNG and WebP contain the same lossless image data.
- JSON sheets provide `frame`, `sourceSize`, `spriteSourceSize`, `pivot`, and `duration` fields. Engines differ in which fields they honor; the companion manifest is authoritative for timing and origin.
- Use linear filtering for the illustrated art. These grid sheets have transparent margins but no texture extrusion; disable mipmaps or repack with padding/extrusion in your engine's texture packer.
- Animate from elapsed milliseconds or a fixed animation clock, not one sprite advance per render frame.
- A sprint can use the same gait at a modest playback multiplier (e.g. 1.15×). Tune ground-scroll speed to the paw cadence to reduce sliding.

## Scope and provenance

Created from the user's existing Buddy model and identity catalog, using the built-in image-generation tool. New generated poses were keyed, aligned, uniformly scaled per clip, and exported deterministically. `PROMPTS.md` records the generation prompt set. Original photos and prior pet packages are not required to use this export.

This pack covers running, jumping/landing, and standing idle. It does not include obstacle art, scenery, audio, collision/game-over animation, or an integrated Barkour game. The preview is a visual test, not evidence of testing inside your game engine.
