# /// script
# requires-python = ">=3.10"
# dependencies = ["pillow", "numpy"]
# ///
"""Turn the painted part sheets into the textures js/dog-shell.js bends over the skeleton.

    uv run scripts/build-dog-shells.py            # writes js/dog-art.js
    uv run scripts/build-dog-shells.py --check D  # also writes joint overlays into folder D

Each sheet in new-assets/dog-rig/ holds one dog as separate parts on flat magenta. Trunk and
legs are cut from paintings of the whole standing dog instead (`cut` in the shell data), so
they match where they meet. This
removes the magenta (keeping soft fur edges and unmixing the colour from them) and melts
the tops of the legs and the back of the head into the body they move over. Long loose
hair (`hair` in the shell data) is drawn here, strand by strand, in the coat's colours.
Part boxes and joints live in js/dog-shell-data.js, next to the code that uses them.
"""
import base64
import io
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


def ease(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def seat(alpha, shell):
    """Fit every head to the neck it is sewn to (`sew` in the shell data): its lower edge melts
    away, but only over the neck itself. The throat and the nape keep their painted outline,
    trimmed by `drop` where it would stand off the neck."""
    head, trunk, (jx, jy) = shell['parts']['head'], shell['parts']['body'], shell['head']['joint']
    x, y, w, h = head['box']
    bx, by, bw, bh = trunk['box']
    ox, oy = trunk['joints'][-1][0] - jx, trunk['joints'][-1][1] - jy
    yy, xx = np.mgrid[y:y + h, x:x + w]
    inside = (xx + ox >= bx) & (xx + ox < bx + bw) & (yy + oy >= by) & (yy + oy < by + bh)
    neck = np.where(inside, alpha[np.clip(yy + oy, 0, alpha.shape[0] - 1), np.clip(xx + ox, 0, alpha.shape[1] - 1)], 0)
    neck = ease(blur(neck.astype(np.float32), 6) * 2.4 - 1.4)       # well inside its edge, which moves as the neck turns
    (ax, ay), (ex, ey) = head['melt']
    along = ease(((xx - ax) * (ex - ax) + (yy - ay) * (ey - ay)) / ((ex - ax) ** 2 + (ey - ay) ** 2))
    stay = 1 - neck * (1 - along)
    for line in head.get('drop', []):
        mask = Image.new('L', (w * 4, h * 4), 255)
        ImageDraw.Draw(mask).polygon([((px - x) * 4, (py - y) * 4) for px, py in line], fill=0)
        stay = stay * blur(np.asarray(mask.resize((w, h), Image.BOX), np.float32) / 255, 1)
    for left, top in [(x, y)] + [face['at'] for face in shell['faces'].values()]:
        alpha[top:top + h, left:left + w] *= stay


def paint_eye(head, shell):
    """Give an open eye a lighter, warmer iris and a clear shine, so it can be found from
    afar. The painted eyes are dark, and at game size they shrink to one dot."""
    x, y, _, _ = shell['parts']['head']['box']
    fine, reach = 6, shell['eye'][2]
    cx, cy, r = shell['iris'][0] - x, shell['iris'][1] - y, shell['iris'][2]
    left, top, side = round(cx) - reach, round(cy) - reach, reach * 2
    cell = head.crop((left, top, left + side, top + side)).resize((side * fine, side * fine), Image.BICUBIC)
    art = np.asarray(cell).astype(np.float32)
    grid = (np.arange(side * fine) + .5) / fine
    dx, dy = np.meshgrid(grid - (cx - left), grid - (cy - top))
    far = np.hypot(dx, dy)
    ease = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
    mix = lambda a, b, k: a * (1 - k[..., None]) + np.asarray(b, np.float32) * k[..., None]
    up = np.clip(.5 - dy / r / 2, 0, 1)                    # 1 at the top, where the lid throws its shadow
    glow = np.array([214, 128, 52], np.float32) * (1 - ease(up * 1.15)[..., None] * .54)
    glow = mix(glow, [58, 26, 10], ease((far / r - .72) / .26))
    glow = mix(glow, [14, 7, 5], 1 - ease((far / r - .37) / .12))
    art = mix(art, glow, (1 - ease((far / r - .93) / .1)) * .9)
    spot = np.hypot(dx + r * .3, dy + r * .36) / (r * .46)  # one round highlight, and a small answer below it
    art = mix(art, [255, 253, 247], 1 - ease((spot - .66) / .42))
    glint = np.hypot(dx - r * .42, dy - r * .46) / (r * .17)
    art = mix(art, [255, 226, 186], (1 - ease((glint - .5) / .6)) * .7)
    done = Image.fromarray(np.clip(art, 0, 255).round().astype(np.uint8)).resize((side, side), Image.BOX)
    head = head.copy()
    head.paste(done, (left, top))
    return head


def open_mouth(head, shell):
    """The same head with its lips parted (`mouth` in the shell data): the lower jaw is turned down about the corner of
    the mouth, less and less toward that corner, and what comes to light between the lips is painted dark, reddish
    toward the tongue. js/homecoming.js draws the tongue itself."""
    x, y, w, h = shell['parts']['head']['box']
    mouth, fine = shell['mouth'], 4
    lip = [((px - x) * fine, (py - y) * fine) for px, py in mouth['lip']]
    hx, hy = lip[0]
    front, turn, soft = lip[-1], np.radians(mouth['open']), mouth['soft'] * fine
    art = np.asarray(head.resize((w * fine, h * fine), Image.LANCZOS)).astype(np.float32)
    yy, xx = np.mgrid[0:h * fine, 0:w * fine].astype(np.float32)
    line = np.interp(xx, [q[0] for q in lip], [q[1] for q in lip])
    below = lambda u, v: np.clip(v - np.interp(u, [q[0] for q in lip], [q[1] for q in lip]) + .5, 0, 1) * np.clip(front[0] - u + .5, 0, 1)
    # Where each point of the opened jaw was before it turned.
    u, v = xx.copy(), yy.copy()
    for _ in range(6):
        a = -turn * ease((u - hx - 6 * fine) / soft)
        u, v = hx + (xx - hx) * np.cos(a) - (yy - hy) * np.sin(a), hy + (xx - hx) * np.sin(a) + (yy - hy) * np.cos(a)
    jaw = below(u, v)[..., None]
    iu, iv = np.clip(u, 0, w * fine - 1.001), np.clip(v, 0, h * fine - 1.001)
    c, r = iu.astype(int), iv.astype(int)
    fu, fv = (iu - c)[..., None], (iv - r)[..., None]
    moved = (art[r, c] * (1 - fu) + art[r, c + 1] * fu) * (1 - fv) + (art[r + 1, c] * (1 - fu) + art[r + 1, c + 1] * fu) * fv
    # The dark between the lips stops short of the front teeth, in a hollow curve from lip to lip.
    ex, ey = hx + (front[0] - hx) * np.cos(turn) - (front[1] - hy) * np.sin(turn), hy + (front[0] - hx) * np.sin(turn) + (front[1] - hy) * np.cos(turn)
    t = np.clip((yy - front[1]) / max(1, ey - front[1]), 0, 1)
    edge = front[0] + (ex - front[0]) * t - fine * (3 + 14 * t * (1 - t))
    inside = (below(xx, yy) * np.clip(edge - xx + .5, 0, 1) * np.clip(ey + 7 * fine - yy, 0, 1))[..., None]
    deep = ease((yy - line) / (fine * 15))[..., None] * ease((xx - hx) / (fine * 60))[..., None]
    dark = np.array([34, 13, 15], np.float32) + (np.array([112, 44, 50], np.float32) - np.array([34, 13, 15], np.float32)) * deep
    bare = np.array([255, 0, 255], np.float32)
    under = below(xx, yy)[..., None]
    out = art * (1 - under) + (dark * inside + bare * (1 - inside)) * under
    out = out * (1 - jaw) + moved * jaw
    return Image.fromarray(np.clip(out, 0, 255).round().astype(np.uint8)).resize((w, h), Image.BOX)


def cut(part):
    """A part that comes from a painting of the whole standing dog instead of the part sheet."""
    _, _, w, h = part['box']
    (x, y), zoom = part['cut']['at'], part['cut']['zoom']
    art = Image.open(root / 'new-assets' / 'dog-rig' / part['cut']['source']).convert('RGB')
    return art.resize((w, h), Image.LANCZOS, box=(x, y, x + w / zoom, y + h / zoom))


def trim(alpha, part):
    """Keep what lies inside `keep` (points on the painting), with a soft edge: coat over the
    same coat, so nothing shows where a leg's art ends on the body."""
    x, y, w, h = part['box']
    (ox, oy), zoom, soft = part['cut']['at'], part['cut']['zoom'], part['cut']['soft']
    pad = soft * 3
    mask = Image.new('L', (w + pad * 2, h + pad * 2), 0)
    # Past the sides of the box the shape simply goes on, so only its top is softened too.
    ImageDraw.Draw(mask).polygon([((px - ox) * zoom + pad, (py - oy) * zoom + pad) for px, py in part['cut']['keep']], fill=255)
    inside = np.asarray(mask).astype(np.float32) / 255
    inside[:pad + soft * 2] = 0
    edge = np.clip(blur(inside, soft)[pad:-pad, pad:-pad] * 1.25 - .12, 0, 1)
    if 'firm' in part['cut']:                              # the elbow leaves the ribs when the leg swings
        first, last = part['cut']['firm']
        firm = ease((np.arange(h) / zoom + oy - first) / (last - first))[:, None]
        edge = edge * (1 - firm) + blur(inside, .8)[pad:-pad, pad:-pad] * firm
    alpha[y:y + h, x:x + w] *= edge


def match_coat(colour, part):
    """Bring a part painted later to the coat of the head: its dark hair to one hue (`hold` is
    how firmly), its pale hair by a slight tint. Light and shade stay as painted."""
    x, y, w, h = part['box']
    art, coat = colour[y:y + h, x:x + w], part['coat']
    tone = (art @ np.array([.3, .59, .11], np.float32))[..., None]
    pale = np.clip((tone - 70) / 80, 0, 1)
    dark = art + (tone * np.array(coat['dark'], np.float32) - art) * coat['hold']
    colour[y:y + h, x:x + w] = np.clip(dark * (1 - pale) + art * np.array(coat['light'], np.float32) * pale, 0, 255)


def dye(colour, alpha, shell):
    """Give the finished painting the dog's own coat (`palette` in the shell data). Light and
    shade stay as painted; the irises are left alone. All parts and faces are done together,
    so the coat is one coat everywhere."""
    paint, tone = shell['palette'], (colour @ np.array([.3, .59, .11], np.float32))[..., None]
    r, g, b = (colour[..., i:i + 1] for i in range(3))
    def hue(level):                                       # the light hairs of a dark coat are nearly grey
        return 1 + (np.array(paint['dark'], np.float32) - 1) * (1 - .6 * ease((level - 60) / 90))

    if 'dark' in paint:                                   # dark hair to one hue, pale hair a little quieter
        near = (blur(tone[..., 0] * alpha, 9) / (blur(alpha, 9) + 1e-3))[..., None]
        pale = ease((tone * .5 + near * .5 - paint['from'][0]) / (paint['from'][1] - paint['from'][0]))
        cast = (blur((r - b)[..., 0] * alpha, 5) / (blur(alpha, 5) + 1e-3))[..., None]       # cream in shade is still cream
        pale = np.maximum(pale, ease((cast - paint['cream'][0]) / (paint['cream'][1] - paint['cream'][0])))
        pink = ease((r - g - 48) / 24) * ease((b - g + 30) / 24)          # tongue and lips
        new = tone * hue(tone) * (1 - pale) + (tone + (colour - tone) * paint['pale']) * pale
        new = new * (1 - pink) + colour * pink
    else:
        warm = ease((g - b - 12) / 36)                    # the coat, not the pink of an ear
        new = colour + (tone + (colour - tone) * paint['mute'] - colour) * warm
        new = new * (1 + (np.array(paint['tint'], np.float32) - 1) * warm)
    if 'ear' in paint:                                    # slate ears, silver toward the ends of the hair
        rule = paint['ear']
        for name in ('earNear', 'earFar'):
            x, y, w, h = shell['parts'][name]['box']
            spot = np.s_[y:y + h, x:x + w]
            (ax, ay), (bx, by) = np.mean(shell['parts'][name]['base'], 0), shell['parts'][name]['tip']
            yy, xx = np.mgrid[y:y + h, x:x + w]
            down = ((xx - ax) * (bx - ax) + (yy - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)
            rim = 1 - ease((blur(alpha[spot], 7) - .55) / .4)
            silver = np.clip(ease((down - .62) / .5) * .75 + rim * .55, 0, 1)[..., None]
            old = tone[spot]
            middle = np.median(old[alpha[spot] > .9])
            level = (old / middle) ** rule['depth'] * (rule['tone'] * (1 - silver) + rule['end'] * silver)
            new[spot] = level * hue(level)
    if 'sable' in paint:                                  # darker hair along the back, thinning down the sides
        amount, deep, (full, none) = paint['sable']
        x, y, w, h = shell['parts']['body']['box']
        first = np.argmax(alpha[y:y + h, x:x + w] > .5, 0).astype(np.float32)
        first[(alpha[y:y + h, x:x + w] > .5).sum(0) == 0] = h
        (ox, oy), zoom = shell['parts']['body']['cut']['at'], shell['parts']['body']['cut']['zoom']
        for name in ('body', 'hind', 'fore'):             # all three are cut from the same standing dog
            px, py, pw, ph = shell['parts'][name]['box']
            (qx, qy) = shell['parts'][name]['cut']['at']
            yy, xx = np.mgrid[0:ph, 0:pw].astype(np.float32)
            bx, by = xx + (qx - ox) * zoom, yy + (qy - oy) * zoom
            top = np.interp(bx, np.arange(w), blur(first[None, :], 6)[0])
            back = 1 - ease((by - top) / deep)
            back *= 1 - ease((bx + x - full) / (none - full))
            spot = np.s_[py:py + ph, px:px + pw]
            grain = tone[spot] / (blur(tone[spot][..., 0], 7)[..., None] + 1)       # hairs, not a wash
            new[spot] *= 1 - np.array(amount, np.float32) * back[..., None] * np.clip(1 + (1 - grain) * 6, .3, 1.9)
    keep = np.zeros(alpha.shape, np.float32)
    ex, ey, er = shell['iris']
    x, y, _, _ = shell['parts']['head']['box']
    yy, xx = np.mgrid[0:alpha.shape[0], 0:alpha.shape[1]]
    for name, at in [('plain', (x, y))] + [(n, f['at']) for n, f in shell['faces'].items()]:
        if 'link' not in name.lower():
            keep = np.maximum(keep, 1 - ease((np.hypot(xx - ex - at[0] + x, yy - ey - at[1] + y) - er * 1.12) / (er * .3)))
    keep = keep[..., None]
    return np.clip(new * (1 - keep) + colour * keep, 0, 255)


def with_faces(sheet, shell):
    """Add the repainted heads below the parts. They were painted at three times the size,
    centred on a square, so they drop back onto exactly the same pixels as the plain head."""
    x, y, w, h = shell['parts']['head']['box']
    wide = Image.new('RGB', shell['textureSize'], (255, 0, 255))
    for part in shell['parts'].values():
        px, py, pw, ph = part['box']
        wide.paste(cut(part) if 'cut' in part else sheet.crop((px, py, px + pw, py + ph)), (px, py))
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
    heads = {name: head if name == 'blink' else paint_eye(head, shell) for name, head in heads.items()}
    wide.paste(heads['plain'], (x, y))
    # A blink changes the eye and nothing else, so the coat cannot flicker with it.
    for name, base in (('blink', 'plain'), ('pantBlink', 'pant')):
        if name in shell['faces']:
            heads[name] = Image.composite(heads['blink'], heads[base], lid)
    if 'lick' in shell['faces']:
        heads['lick'] = open_mouth(heads['plain'], shell)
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
            half = fine * dice.uniform(2.2, 4) * np.clip(1 - t, 0, 1) ** .5   # any finer and they blur together at game size
            body = np.clip((half - np.abs(rows - middle)) / fine + .5, 0, 1) * (t < 1) * np.clip(along / .24, 0, 1) * np.clip((1 - t) / .2, 0, 1)
            light = dice.uniform(.72, 1.22)
            tone = (root_ink + (tip_ink - root_ink) * np.clip((t - .08) / .55, 0, 1)[..., None]) * light
            ink = ink * (1 - body[..., None]) + tone * body[..., None]
            cover = cover + body * (1 - cover) * .92
        small = lambda a: a.reshape(h, fine, w, fine, -1).mean((1, 3))
        weight = small(cover[..., None])
        colour[y:y + h, x:x + w] = np.clip(small(ink * cover[..., None]) / np.maximum(weight, 1e-3) * (weight > .004) + small(ink) * (weight <= .004), 0, 255)
        alpha[y:y + h, x:x + w] = weight[..., 0]


def build(name, shell):
    sheet = Image.open(root / 'new-assets' / 'dog-rig' / shell['source'])
    assert list(sheet.size) == shell['sheetSize'], f'{name}: sheet is {sheet.size}'
    sheet = with_faces(sheet.convert('RGB'), shell)
    colour, alpha = key(sheet)
    colour = clean_edges(colour, alpha)
    for part in shell['parts'].values():
        if 'keep' in part.get('cut', {}):
            trim(alpha, part)
        if 'tint' in part:                                # painted a shade off the coat it grows from
            x, y, w, h = part['box']
            colour[y:y + h, x:x + w] = np.clip(colour[y:y + h, x:x + w] * np.array(part['tint'], np.float32), 0, 255)
        if 'coat' in part:
            match_coat(colour, part)
    colour = dye(colour, alpha, shell)
    seat(alpha, shell)
    if 'hair' in shell:
        draw_locks(colour, alpha, shell['hair'])
    return Image.fromarray(np.dstack([colour, alpha * 255]).round().astype(np.uint8), 'RGBA')


check = Path(sys.argv[sys.argv.index('--check') + 1]) if '--check' in sys.argv else None
art = {}
for name, shell in shells.items():
    out = build(name, shell)
    packed = io.BytesIO()
    out.save(packed, 'WEBP', quality=90, alpha_quality=95, method=6)
    art[name] = 'data:image/webp;base64,' + base64.b64encode(packed.getvalue()).decode()
    print(name, out.size, len(packed.getvalue()) // 1024, 'KB')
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

# The art travels inside a script. A page opened straight from disk may not hand image files
# to WebGL, and this way the art also gets a versioned address like all other code.
(root / 'js' / 'dog-art.js').write_text(
    '// The painted dogs, one part sheet each. Written by scripts/build-dog-shells.py; do not edit.\n'
    'const DOG_ART = ' + json.dumps(art, indent=2) + ';\n\n'
    "if (typeof module !== 'undefined') module.exports = { DOG_ART };\n")
