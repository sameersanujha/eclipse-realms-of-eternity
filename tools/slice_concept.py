#!/usr/bin/env python3
"""Cut the ECLIPSE concept sheets into per-hero state sprites.

The uploaded sheets are a 3-column layout of hero panels. Each panel has a large
portrait on the left and a matrix of small sprites on the right: two rows of
poses (a hero-specific third row of mounts or spell effects is ignored). This
tool locks onto that matrix per panel, cuts every pose out with a background
matte, and writes assets/characters/heroes/<hero>/<state>.png.

The sheets mix spell effects in with the poses, so poses are taken from the
left/central columns first, in reading order.

Usage:
    .venv/bin/python tools/slice_concept.py            # write assets + contact sheets
    .venv/bin/python tools/slice_concept.py --dry-run  # contact sheets only
"""
import os
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SHEETS = ['.sheetsrc/sheet-a.webp', '.sheetsrc/sheet-b.webp']
LAYOUT = [
    ['mage', 'druid', 'soldier'],
    ['skeleton', 'necromancer', 'demon'],
    ['spearman', 'archer', 'healer'],
    ['assassin', 'immortal', None],
]
PANEL_ROWS = [(0, 195), (195, 385), (385, 575), (575, 765)]
PANEL_COLS = [(0, 512), (512, 1024), (1024, 1536)]
STATES = ['idle', 'walk', 'run', 'jump', 'attack', 'special', 'ultimate', 'hurt', 'death']
OUT = 'assets/characters/heroes'


def est_pitch(prof, lo=30, hi=58):
    """Sprite spacing from the first autocorrelation peak in the pitch band."""
    p = prof - prof.mean()
    ac = np.correlate(p, p, 'full')[len(p) - 1:]
    ac[:lo] = 0
    return lo + int(np.argmax(ac[lo:hi]))


def figure_box(bright, bx0, by0, bx1, by1):
    """Tight bbox of the figure nearest a cell centre, via local components."""
    bx0, by0 = max(bx0, 0), max(by0, 0)
    bx1, by1 = min(bx1, bright.shape[1]), min(by1, bright.shape[0])
    if bx1 - bx0 < 6 or by1 - by0 < 6:
        return None
    mask = bright[by0:by1, bx0:bx1] > 62
    h, w = mask.shape
    seen = np.zeros((h, w), bool)
    comps = []
    for sy in range(h):
        for sx in range(w):
            if not mask[sy, sx] or seen[sy, sx]:
                continue
            q = deque([(sy, sx)])
            seen[sy, sx] = True
            ys, xs, n = [], [], 0
            while q:
                y, x = q.pop()
                ys.append(y)
                xs.append(x)
                n += 1
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        ny, nx = y + dy, x + dx
                        if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not seen[ny, nx]:
                            seen[ny, nx] = True
                            q.append((ny, nx))
            if n < 25:
                continue
            comps.append((n, min(xs), min(ys), max(xs), max(ys)))
    if not comps:
        return None
    cx, cy = w / 2, h / 2

    def rank(c):
        n, x0, y0, x1, y1 = c
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2
        return n - 6 * (abs(mx - cx) + abs(my - cy))

    _, x0, y0, x1, y1 = max(comps, key=rank)
    return (bx0 + x0 - 3, by0 + y0 - 3, bx0 + x1 + 4, by0 + y1 + 4)


def panel_cells(bright, y0, y1, x0, x1):
    """Boxes for the two pose rows in one hero panel, with their grid position."""
    sx0, sx1 = x0 + 170, x1 - 4
    m = (bright[y0 + 42:y0 + 150, sx0:sx1] > 70).astype(float)
    cp, rp = m.sum(0), m.sum(1)
    pitch = est_pitch(cp)
    pr = est_pitch(rp, 34, 54)
    # Anchor on the topmost sprite band, then the row one pitch below it. Taking
    # the brightest bands instead would sometimes land on the hero's third row
    # of mounts/spell effects and cut those as if they were poses.
    top = int(np.argmax(rp > 0.35 * rp.max()))
    rows = [top, min(len(rp) - 1, top + pr)]
    # Column centres where the profile is brightest, i.e. on the figures.
    best = None
    for ph in np.arange(0, pitch, 0.25):
        cols = [int(ph + k * pitch) for k in range(int((len(cp) - ph) // pitch) + 1)]
        cols = [c for c in cols if 0 <= c < len(cp)]
        if len(cols) < 2:
            continue
        score = float(np.mean([cp[c] for c in cols]))
        if best is None or score > best[0]:
            best = (score, cols)
    cols = best[1]

    boxes = []
    for ri, r in enumerate(rows):
        cy = y0 + 42 + r
        for ci, c in enumerate(cols):
            cx = sx0 + c
            half_w = int(pitch * 0.85)
            tight = figure_box(bright, cx - half_w, cy - 36, cx + half_w, cy + 36)
            if tight is not None:
                boxes.append((tight, ci, ri))
    return boxes


def matte(cell, pad=2):
    """RGBA cutout: solid silhouette of whatever differs from the panel ground."""
    a = np.array(cell.convert('RGB')).astype(int)
    h, w = a.shape[:2]
    ring = np.concatenate([
        a[:2].reshape(-1, 3), a[-2:].reshape(-1, 3),
        a[:, :2].reshape(-1, 3), a[:, -2:].reshape(-1, 3),
    ])
    bg = np.median(ring, axis=0)
    diff = np.abs(a - bg).max(2)
    alpha = (diff > 18).astype(float)
    # Dark sprite parts inside a bright outline are sprite, not background:
    # only let the flood fill in from the cell border mark pixels as background.
    bgish = alpha < 0.5
    seen = np.zeros((h, w), bool)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if bgish[y, x] and not seen[y, x]:
                seen[y, x] = True
                q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if bgish[y, x] and not seen[y, x]:
                seen[y, x] = True
                q.append((y, x))
    while q:
        y, x = q.pop()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and bgish[ny, nx] and not seen[ny, nx]:
                seen[ny, nx] = True
                q.append((ny, nx))
    alpha[bgish & ~seen] = 1.0
    # Soften the cut edge by a fraction of a pixel so it does not look jagged.
    alpha = np.array(
        Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
    ).astype(float) / 255.0

    rgba = np.dstack([a, (alpha * 255).astype(np.uint8)]).astype(np.uint8)
    ys, xs = np.where(alpha > 0.25)
    if len(ys) == 0:
        return None
    img = Image.fromarray(rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 'RGBA')
    if pad:
        canvas = Image.new('RGBA', (img.width + 2 * pad, img.height + 2 * pad), (0, 0, 0, 0))
        canvas.paste(img, (pad, pad))
        img = canvas
    return img


def main():
    dry = '--dry-run' in sys.argv
    used = {}
    for sheet_path in SHEETS:
        sheet = Image.open(sheet_path).convert('RGB')
        bright = np.array(sheet).astype(int).max(2)
        boxes_img = sheet.copy()
        bd = ImageDraw.Draw(boxes_img)
        contact = Image.new('RGBA', (9 * 68 + 120, 11 * 62), (16, 14, 20, 255))
        cd = ImageDraw.Draw(contact)
        row_i = 0
        for ri, (y0, y1) in enumerate(PANEL_ROWS):
            for ci, (x0, x1) in enumerate(PANEL_COLS):
                hero = LAYOUT[ri][ci]
                if not hero or hero in used:
                    continue
                boxes = panel_cells(bright, y0, y1, x0, x1)
                cuts = []
                for (box, sprite_col, sprite_row) in boxes:
                    bd.rectangle(box, outline=(255, 0, 0))
                    cut = matte(sheet.crop(box))
                    if cut is not None and 28 <= cut.height <= 64 and 14 <= cut.width <= 70:
                        cuts.append((cut, sprite_col, sprite_row))
                # Figures fill the left/central columns; the right edge of each
                # row is where the sheets place spell effects.
                ordered = sorted(cuts, key=lambda c: (c[1] > 5, c[2], c[1]))
                cuts = [c[0] for c in ordered[:len(STATES)]]
                if len(cuts) < len(STATES):
                    print(f'  ! {hero}: only {len(cuts)} poses from {sheet_path}, skipping')
                    continue
                used[hero] = len(cuts)
                cd.text((4, row_i * 62 + 22), hero, fill=(240, 226, 170))
                for i, cut in enumerate(cuts):
                    thumb = cut.copy()
                    thumb.thumbnail((56, 56), Image.LANCZOS)
                    contact.alpha_composite(thumb, (120 + i * 68, row_i * 62 + 4))
                    if not dry:
                        os.makedirs(os.path.join(OUT, hero), exist_ok=True)
                        cut.save(os.path.join(OUT, hero, f'{STATES[i]}.png'))
                row_i += 1
        boxes_img.save(f'/tmp/boxes-{os.path.basename(sheet_path)}.png')
        contact.save(f'/tmp/contact-{os.path.basename(sheet_path)}.png')
        print(sheet_path, '->', len(used), 'heroes')
    missing = [h for row in LAYOUT for h in row if h and h not in used]
    print('heroes cut:', sorted(used))
    print('missing:', missing)


if __name__ == '__main__':
    main()
