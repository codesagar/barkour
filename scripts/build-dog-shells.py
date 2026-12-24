# /// script
# requires-python = ">=3.10"
# dependencies = ["pillow", "numpy"]
# ///
"""Turn the painted part sheets into the textures js/dog-shell.js bends over the skeleton.

    uv run scripts/build-dog-shells.py            # writes assets/dogs/<dog>.webp
    uv run scripts/build-dog-shells.py --check D  # also writes joint overlays into folder D
    uv run scripts/build-dog-shells.py --eyes D   # only the eyes, in every one of the LOOKS

Each sheet in new-assets/dog-rig/ holds one dog as separate parts on flat magenta. This
removes the magenta (keeping soft fur edges and unmixing the colour from them) and melts
the tops of the legs and the back of the head into the body they move over. Long loose
hair (`hair` in the shell data) is drawn here, strand by strand, in the coat's colours.
Part boxes and joints live in js/dog-shell-data.js, next to the code that uses them.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1]
text = (root / 'js' / 'dog-shell-data.js').read_text()
shells = json.loads(re.search(r'/\* data \*/(.*?)/\* end \*/', text, re.S).group(1))


def key(image):
    rgb = np.asarray(image.convert('RGB')).astype(np.float32)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    magenta = np.minimum(r, b) - g                       # 255 on the backdrop, about 0 on any dog coat
    alpha = 1 - np.clip((magenta - 14) / (232 - 14), 0, 1)
    backdrop = np.array([255, 0, 255], np.float32)
    colour = (rgb - (1 - alpha[..., None]) * backdrop) / np.maximum(alpha[..., None], 1e-3)
    # No coat is magenta, so whatever is left of it is backdrop.
    # (Only near the outline: a tongue is allowed to be pink.)
    near = np.clip(blur((alpha < .5).astype(np.float32), 5) * 12, 0, 1)
    spill = near * np.clip(np.minimum(colour[..., 0], colour[..., 2]) - colour[..., 1], 0, None)
    colour[..., 0] -= spill
    colour[..., 2] -= spill
    alpha = np.clip((alpha - .18) / .82, 0, 1)            # pull the outline just inside the fringe
    return np.clip(colour, 0, 255), alpha


def blur(field, radius):
    reach = int(radius * 3)
    kernel = np.exp(-np.arange(-reach, reach + 1) ** 2 / (2 * radius * radius)).astype(np.float32)
    kernel /= kernel.sum()
    for axis in (0, 1):
        pad = [(reach, reach) if i == axis else (0, 0) for i in (0, 1)]
        padded = np.pad(field, pad, mode='edge')
        field = sum(k * np.take(padded, range(i, i + field.shape[axis]), axis) for i, k in enumerate(kernel))
    return field


def clean_edges(colour, alpha):
    """Give the outline the hue of the coat just inside it, keeping its light and dark."""
    core = (blur(alpha, 3) > .97).astype(np.float32)
    weight = blur(core, 5) + 1e-4
    inner = np.dstack([blur(colour[..., i] * core, 5) / weight for i in range(3)])
    light = np.array([.3, .59, .11], np.float32)
    tone = (colour @ light + 4) / (inner @ light + 4)
    edge = ((1 - core) * np.clip(weight * 40, 0, 1))[..., None]
    return colour * (1 - edge) + np.clip(inner * np.clip(tone, .35, 1.35)[..., None], 0, 255) * edge


def fade(alpha, box, start, end, soft):
    """Melt a part away toward `start`: soft outline near it, whole again from `end` on."""
    x, y, w, h = box
    part = alpha[y:y + h, x:x + w]
    pad = soft * 3
    inside = np.clip((blur(np.pad(part, pad), soft)[pad:-pad, pad:-pad] - .5) * 2.2, 0, 1)
    ax, ay = end[0] - start[0], end[1] - start[1]
    yy, xx = np.mgrid[y:y + h, x:x + w]
    along = np.clip(((xx - start[0]) * ax + (yy - start[1]) * ay) / (ax * ax + ay * ay), 0, 1)
    along = along * along * (3 - 2 * along)
    part *= (inside * inside * (3 - 2 * inside) * np.clip(along * 3.4 - .35, 0, 1)) * (1 - along) + along


# Ways to make a small, dark eye easier to see from afar. Sizes are shares of the iris.
#   light  the highlight        iris  a lighter, warmer iris, 0 to 1
#   size   how much larger      ring  paler fur around the eye, 0 to 1
LOOKS = {
    'painted': {},
    'shine': {'light': .5},
    'warm': {'light': .46, 'iris': 1},
    'big': {'light': .44, 'iris': 1, 'size': 1.32},
    'ring': {'light': .44, 'iris': 1, 'size': 1.32, 'ring': 1},
}


def paint_eye(head, shell, look, shut=False):
    """Repaint the eye of one head (sheet pixels) in one of the LOOKS. A shut eye only gets
    the ring, so a blink never changes the fur around it."""
    if not look or (shut and not look.get('ring')):
        return head
    x, y, _, _ = shell['parts']['head']['box']
    fine, reach = 6, shell['eye'][2]
    cx, cy, iris = shell['iris'][0] - x, shell['iris'][1] - y, shell['iris'][2]
    left, top, side = round(cx) - reach, round(cy) - reach, reach * 2
    cell = head.crop((left, top, left + side, top + side)).resize((side * fine, side * fine), Image.BICUBIC)
    art = np.asarray(cell).astype(np.float32)
    grid = (np.arange(side * fine) + .5) / fine
    dx, dy = np.meshgrid(grid - (cx - left), grid - (cy - top))
    far = np.hypot(dx, dy)
    ease = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
    mix = lambda a, b, k: a * (1 - k[..., None]) + np.asarray(b, np.float32) * k[..., None]
    size = 1 if shut else look.get('size', 1)
    if size > 1:                                           # swell the painted eye, easing out into the fur
        pull = 1 - (1 - 1 / size) * (1 - ease((far - iris * 1.5) / (reach - 9 - iris * 1.5)))
        sx = np.clip((dx * pull + cx - left) * fine - .5, 0, side * fine - 1.001)
        sy = np.clip((dy * pull + cy - top) * fine - .5, 0, side * fine - 1.001)
        ix, iy = sx.astype(int), sy.astype(int)
        fx, fy = (sx - ix)[..., None], (sy - iy)[..., None]
        art = (art[iy, ix] * (1 - fx) + art[iy, ix + 1] * fx) * (1 - fy) + (art[iy + 1, ix] * (1 - fx) + art[iy + 1, ix + 1] * fx) * fy
    r = iris * size
    if look.get('ring'):                                   # paler fur, keeping every painted hair
        light = art @ np.array([.3, .59, .11], np.float32)
        hairs = np.clip(light / (blur(light, fine * 4) + 6), .55, 1.6)[..., None]
        inner, outer = iris * look['size'] * 1.3, reach - 2
        band = ease((far - inner) / 6) * (1 - ease((far - inner - 4) / (outer - inner - 4)))
        under = .35 + .65 * ease((dy / np.maximum(far, 1) + .55) / 1.1)   # mostly below: the brow is pale already
        art = mix(art, np.clip(np.array(shell['pale'], np.float32) * hairs, 0, 255), band * under * .72 * look['ring'])
    if not shut:
        if look.get('iris'):
            up = np.clip(.5 - dy / r / 2, 0, 1)            # 1 at the top, where the lid throws its shadow
            glow = np.array([214, 128, 52], np.float32) * (1 - ease(up * 1.15)[..., None] * .54)
            glow = mix(glow, [58, 26, 10], ease((far / r - .72) / .26))
            glow = mix(glow, [14, 7, 5], 1 - ease((far / r - .37) / .12))
            art = mix(art, glow, (1 - ease((far / r - .93) / .1)) * .9 * look['iris'])
        if look.get('light'):                              # one round highlight, and a small answer below it
            spot = np.hypot(dx + r * .3, dy + r * .36) / (r * look['light'])
            art = mix(art, [255, 253, 247], 1 - ease((spot - .66) / .42))
            glint = np.hypot(dx - r * .42, dy - r * .46) / (r * .17)
            art = mix(art, [255, 226, 186], (1 - ease((glint - .5) / .6)) * .7)
    done = Image.fromarray(np.clip(art, 0, 255).round().astype(np.uint8)).resize((side, side), Image.BOX)
    head = head.copy()
    head.paste(done, (left, top))
    return head


def with_faces(sheet, shell, look):
    """Add the repainted heads below the parts. They were painted at three times the size,
    centred on a square, so they drop back onto exactly the same pixels as the plain head."""
    x, y, w, h = shell['parts']['head']['box']
    wide = Image.new('RGB', shell['textureSize'], (255, 0, 255))
    wide.paste(sheet, (0, 0))
    ex, ey, er = shell['eye']
    yy, xx = np.mgrid[0:h, 0:w]
    lid = np.clip((er - np.hypot(xx - (ex - x), yy - (ey - y))) / 8, 0, 1)
    lid = Image.fromarray((lid * 255).astype(np.uint8))
    heads = {'plain': sheet.crop((x, y, x + w, y + h))}
    for name, face in shell['faces'].items():
        if 'source' not in face:
            continue
        big = Image.open(root / 'new-assets' / 'dog-rig' / face['source']).convert('RGB')
        left, top = (big.width - w * 3) // 2, (big.height - h * 3) // 2
        heads[name] = big.crop((left, top, left + w * 3, top + h * 3)).resize((w, h), Image.LANCZOS)
    heads = {name: paint_eye(head, shell, look, shut=name == 'blink') for name, head in heads.items()}
    wide.paste(heads['plain'], (x, y))
    # A blink changes the eye and nothing else, so the coat cannot flicker with it.
    for name, base in (('blink', 'plain'), ('pantBlink', 'pant')):
        if name in shell['faces']:
            heads[name] = Image.composite(heads['blink'], heads[base], lid)
    for name, face in shell['faces'].items():
        wide.paste(heads[name], tuple(face['at']))
    return wide


def draw_locks(colour, alpha, hair):
    """Fill the hair boxes with locks: fine strands that leave the skin together (left) and
    thin out toward their tips (right), with gaps you can see through."""
    dice, fine = np.random.default_rng(7), 4
    root_ink = np.array(hair['root'], np.float32)
    for n_box, (x, y, w, h) in enumerate(hair['boxes']):
        # The last box is for hair that lies over the core, so it stays close to its colour.
        tip_ink = np.array(hair['over' if n_box == len(hair['boxes']) - 1 else 'tip'], np.float32)
        W, H = w * fine, h * fine
        ink, cover = np.tile((root_ink + tip_ink) / 2, (H, W, 1)).astype(np.float32), np.zeros((H, W), np.float32)
        rows = np.arange(H, dtype=np.float32)[:, None]
        along = np.linspace(0, 1, W, dtype=np.float32)[None, :]
        for n in range(hair['strands']):
            start, reach = dice.uniform(-.2, .2), dice.uniform(.45, 1) if n % 3 else 1
            spread, curl, phase = start * dice.uniform(.6, 2.1), dice.uniform(-.07, .07), dice.uniform(0, 6.3)
            t = along / reach
            middle = H * (.5 + start + (spread - start) * t + curl * (np.sin(phase + t * 2.6) - np.sin(phase)))
            half = fine * dice.uniform(.65, 1.3) * np.clip(1 - t, 0, 1) ** .5
            body = np.clip((half - np.abs(rows - middle)) / fine + .5, 0, 1) * (t < 1) * np.clip(along / .24, 0, 1) * np.clip((1 - t) / .45, 0, 1)
            light = dice.uniform(.72, 1.22)
            tone = (root_ink + (tip_ink - root_ink) * np.clip((t - .08) / .55, 0, 1)[..., None]) * light
            ink = ink * (1 - body[..., None]) + tone * body[..., None]
            cover = cover + body * (1 - cover) * .92
        small = lambda a: a.reshape(h, fine, w, fine, -1).mean((1, 3))
        weight = small(cover[..., None])
        colour[y:y + h, x:x + w] = np.clip(small(ink * cover[..., None]) / np.maximum(weight, 1e-3) * (weight > .004) + small(ink) * (weight <= .004), 0, 255)
        alpha[y:y + h, x:x + w] = weight[..., 0]


def build(name, shell, look):
    sheet = Image.open(root / 'new-assets' / 'dog-rig' / shell['source'])
    assert list(sheet.size) == shell['sheetSize'], f'{name}: sheet is {sheet.size}'
    sheet = with_faces(sheet.convert('RGB'), shell, LOOKS[look])
    colour, alpha = key(sheet)
    colour = clean_edges(colour, alpha)
    for part in shell['parts'].values():
        for rule in part.get('fade', []):
            fade(alpha, part['box'], *rule)
        if 'tint' in part:                                # painted a shade off the coat it grows from
            x, y, w, h = part['box']
            colour[y:y + h, x:x + w] = np.clip(colour[y:y + h, x:x + w] * np.array(part['tint'], np.float32), 0, 255)
    head = shell['parts']['head']
    for face in shell['faces'].values():
        dx, dy = face['at'][0] - head['box'][0], face['at'][1] - head['box'][1]
        for start, end, soft in head['fade']:
            fade(alpha, [*face['at'], *head['box'][2:]], (start[0] + dx, start[1] + dy), (end[0] + dx, end[1] + dy), soft)
    if 'hair' in shell:
        draw_locks(colour, alpha, shell['hair'])
    return Image.fromarray(np.dstack([colour, alpha * 255]).round().astype(np.uint8), 'RGBA')


if '--eyes' in sys.argv:
    # For the lab: only the eyes, one row per look and one column per face (the plain head,
    # then `faces` in order), so they can be compared without a sheet for each.
    folder = Path(sys.argv[sys.argv.index('--eyes') + 1])
    folder.mkdir(parents=True, exist_ok=True)
    for name, shell in shells.items():
        (bx, by, _, _), (ex, ey, er) = shell['parts']['head']['box'], shell['eye']
        spots = [(ex, ey)] + [(ex - bx + f['at'][0], ey - by + f['at'][1]) for f in shell['faces'].values()]
        strip = Image.new('RGBA', (er * 2 * len(spots), er * 2 * len(LOOKS)))
        for row, look in enumerate(LOOKS):
            sheet = build(name, shell, look)
            for column, (px, py) in enumerate(spots):
                strip.paste(sheet.crop((px - er, py - er, px + er, py + er)), (column * er * 2, row * er * 2))
        strip.save(folder / f'{name}-eyes.webp', quality=92, method=6)
        print(name, strip.size, (folder / f'{name}-eyes.webp').stat().st_size // 1024, 'KB')
    sys.exit()

check = Path(sys.argv[sys.argv.index('--check') + 1]) if '--check' in sys.argv else None
(root / 'assets' / 'dogs').mkdir(parents=True, exist_ok=True)
for name, shell in shells.items():
    out = build(name, shell, shell.get('look', 'painted'))
    target = root / 'assets' / 'dogs' / f'{name}.webp'
    out.save(target, quality=90, alpha_quality=95, method=6)
    print(name, out.size, target.stat().st_size // 1024, 'KB')
    if check:
        view = Image.new('RGBA', out.size, (120, 170, 200, 255))
        view.alpha_composite(out)
        draw = ImageDraw.Draw(view)
        for part in shell['parts'].values():
            x, y, w, h = part['box']
            draw.rectangle([x, y, x + w, y + h], outline=(255, 255, 255, 255))
            joints = [tuple(j) for j in part['joints']]
            draw.line(joints, fill=(220, 30, 30, 255), width=3)
            for j in joints:
                draw.ellipse([j[0] - 6, j[1] - 6, j[0] + 6, j[1] + 6], fill=(255, 255, 0, 255), outline=(0, 0, 0, 255))
        for point in shell['head'].values():
            if isinstance(point, list):
                draw.ellipse([point[0] - 5, point[1] - 5, point[0] + 5, point[1] + 5], fill=(0, 220, 255, 255), outline=(0, 0, 0, 255))
        view.convert('RGB').save(check / f'{name}-joints.png')
