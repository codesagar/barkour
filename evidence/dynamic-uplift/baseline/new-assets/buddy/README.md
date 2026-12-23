# Barkour — Buddy character pack

**26 new animation frames:** a 12-frame gallop, 8 jump/landing poses, and a 6-frame standing idle.

Open **preview.html** to see the animations. Read **INTEGRATION.md** before importing, then load **buddy.animations.json** for all sheet paths, frame counts, timing, and state mappings.

- Transparent PNG and lossless WebP sheets.
- Individual PNG frames at 512×512 and 256×256.
- Shared ground pivot; side-view camera facing right.
- GIF and animated WebP previews.
- No dependency on the previous Codex pet installation.

## Handoff to the integration session

> Integrate the supplied Buddy character pack into Barkour. Read INTEGRATION.md and buddy.animations.json first. Keep its shared origin and frame timing. Use the run loop for forward movement and map takeoff/rise/apex/fall/land to the game's existing jump physics. The game owns world position, gravity and collision. Do not independently resize or recenter individual frames. Use the 256 sheets unless the camera needs the larger version. Keep game mechanics and obstacle logic consistent with the existing game.

The preview has been checked locally. Integration and gameplay tuning in the actual Barkour project remain for the next session.
