# Barkour painted scenery v2

> September 15 update: the owner preferred the earlier quiet backgrounds. The game now uses procedural scenery only; these painted assets and their provenance are retained as an archive and are not loaded at runtime. See [finish-photo follow-up](../../evidence/FINISH_PHOTOS.md).

Five original panoramas generated with the built-in `image_gen` tool through the imagegen skill, September 14–15, 2026. No stock assets, third-party purchases, or external account changes. Runtime files are local WebP images named `texas-v2.webp`, `alpine-v2.webp`, `coast-v2.webp`, `forest-v2.webp`, `ember-v2.webp`.

## Contracts

Opaque RGB/sRGB scenery, not transparent obstacle sprites. Each runtime image is 1600×534, uniformly resampled from the generated 2172×724 panorama with `cwebp -q 84 -resize 1600 0`. Compression/resampling is an export step; original generated PNGs remain in the Codex generation folder. Do not use these pictures as collision geometry or infer walkable background ledges. The game draws ground/hazards/pickups separately and preserves the dog's original common pivot and per-clip scale.

A bounded, non-looping pan avoids non-seamless tiling. Extra sky coverage retains the source aspect ratio by cropping horizontally on higher launch-camera views. Initial Texas scenery loads with the dogs; later worlds load on selection. Scenery failures fall back to the procedural theme. The JS scenery cache retains at most two decoded images; actual browser/GPU resource reclamation is implementation-dependent.

## Budget

| Asset | Compressed bytes | Decoded RGBA estimate |
|---|---:|---:|
| texas-v2.webp | 96,886 | 3,417,600 bytes |
| alpine-v2.webp | 120,142 | 3,417,600 bytes |
| coast-v2.webp | 116,398 | 3,417,600 bytes |
| forest-v2.webp | 143,746 | 3,417,600 bytes |
| ember-v2.webp | 77,768 | 3,417,600 bytes |

Two scenery images: 6,835,200 decoded bytes (~6.52 MiB). All five files total 554,940 compressed bytes. Character sheets, the tall portrait canvas, DOM canvases, audio and GPU copies are additional.

## Generation prompts and originals

All generations used the built-in image tool with no reference image or supplied third-party artwork. There were no further generative edits. Original PNG directory: `/Users/sagar/.codex/generated_images/01a0a310-823e-7413-bf9b-38763788f0b8/`.

| Runtime asset | Original PNG filename |
|---|---|
| `texas-v2.webp` | `exec-bae2afbe-77eb-476f-a846-05ba4bec4ef2.png` |
| `alpine-v2.webp` | `exec-d085bc76-4287-4f81-a304-5f944fc495e7.png` |
| `coast-v2.webp` | `exec-1b4693ce-56ec-42d0-aa5a-690301cf7e62.png` |
| `forest-v2.webp` | `exec-80f5f383-4307-41aa-8722-ff28a72af54f.png` |
| `ember-v2.webp` | `exec-7b6abe02-aad3-456f-aa6a-184d9f08f2ec.png` |

### Texas prompt

```text
Use case: illustration-story. Asset type: runtime side-scrolling game scenic backdrop for Barkour. Create one wide 3:1 panoramic softly painted Texas canyon landscape, warm golden-hour light from upper left, peach sky top 40%, hazy layered sandstone mesas and fine geological strata across middle, subdued sage desert scrub distant only, flat empty pale ochre horizontal plain along bottom 12%. Painterly natural materials, gouache and colored pencil texture, sophisticated illustrated children's adventure book matching detailed natural dog illustrations. Atmospheric depth, richly textured near mesas but quiet low contrast, restrained cream terracotta sage palette. Side elevation landscape, NOT perspective road. No dogs, characters, pickups, interface, text, logos, foreground obstacles, dramatic steep cliffs at bottom, or sun disk. The bottom plane is scenery only; interactive ground and obstacles are separate. 1536x512 landscape if available.
```

### Other destinations

The following prompt was used once per destination, substituting its exact scene text for `{scene}`:

```text
Use case: illustration-story. Asset type: runtime scenic backdrop for Barkour side-scrolling dog adventure. Create one wide 3:1 panoramic softly painted {scene}. Sophisticated gouache and colored pencil natural material texture, richly illustrated adventure-book landscape to match detailed natural dog illustrations. Atmospheric depth, quiet subdued low contrast lower third for foreground gameplay silhouettes. Horizontal flat empty terrain strip across bottom 12%, landscape occupies middle, calm sky or hazy canopy top 40%. Side elevation landscape, NOT a perspective road. No dogs, characters, pickups, interface, text, logos, foreground obstacles, sun disk, floor gaps, or dangerous foreground cliffs. Interactive ground and hazards will be separate. Match the soft golden-hour Texas canyon illustration mood and natural textural detail, this destination's own palette. Asset should be a single 3:1 landscape panorama.
```

- Alpine: `Alpine snow peaks and frosted fir groves, pale powder blue and cream, warm peach dawn lighting`
- Coast: `Pacific coastal headlands, calm turquoise sea and distant white surf, soft sand and pale mint, warm afternoon light`
- Forest: `Mosswood redwood woodland, towering trunks framing hazy green forest depths, muted moss and sage, warm cream sunbeams through canopy`
- Ember: `volcanic mountain ridge at twilight, distant basalt peaks and subtle lavender crystalline rock formations, muted plum slate and dusty rose, warm peach light on left edges`
