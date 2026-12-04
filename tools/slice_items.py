#!/usr/bin/env python3
"""Cut the generated 2x2 item sheets into transparent inventory icons.

Each generated sheet is 1024x1024 with four painted objects on a flat black
background.  We key out the black (soft threshold on the brightest channel),
trim to the object, and save a 128px square PNG with alpha.
"""
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / '.itemsrc'
OUT = ROOT / 'assets' / 'items'

# sheet -> (top-left, top-right, bottom-left, bottom-right)
SHEETS = {
    'sheet-a': ('blade_steel', 'blade_runed', 'dagger', 'axe'),
    'sheet-b': ('bow', 'spear', 'staff', 'hammer'),
    'sheet-c': ('scythe', 'armor_leather', 'armor_plate', 'amulet'),
    'sheet-d': ('potion_crimson', 'potion_sapphire', 'ingot', 'bone'),
    'sheet-e': ('ore', 'crystal', 'shadow_silk', 'ember'),
}
# sheet added later; skip gracefully if missing
INSET = 6          # px trimmed off each quadrant edge (avoids neighbour bleed)
FLOOR = 8           # channel value treated as pure background
CEIL = 34           # channel value treated as fully opaque
SIZE = 128
PAD = 0.06          # padding around the object, fraction of the square
# a few painted objects overhang their 2x2 quadrant; widen the crop (l, t, r, b)
BLEED = {'armor_plate': (0, 0, 46, 0)}


def key_black(img):
    """Flat black -> alpha, keeping the painted glow."""
    img = img.convert('RGB')
    px = img.load()
    out = Image.new('RGBA', img.size)
    op = out.load()
    for y in range(img.height):
        for x in range(img.width):
            r, g, b = px[x, y]
            m = r if r > g else g
            if b > m:
                m = b
            a = (m - FLOOR) / (CEIL - FLOOR)
            if a <= 0:
                op[x, y] = (0, 0, 0, 0)
                continue
            if a > 1:
                a = 1
            # un-blend the object from the black backdrop so edges do not halo
            scale = 1.0 / max(a, 0.25)
            rr = min(255, int(r * scale))
            gg = min(255, int(g * scale))
            bb = min(255, int(b * scale))
            op[x, y] = (rr, gg, bb, int(a * 255))
    return out


def cut(sheet_path, box, name):
    img = Image.open(sheet_path).convert('RGB')
    w, h = img.size
    x0, y0, x1, y1 = box
    bl, bt, br, bb = BLEED.get(name, (0, 0, 0, 0))
    tile = img.crop((x0 + INSET - bl, y0 + INSET - bt, x1 - INSET + br, y1 - INSET + bb))
    rgba = key_black(tile)
    a = rgba.getchannel('A')
    bbox = a.point(lambda v: 255 if v > 22 else 0).getbbox()
    if not bbox:
        print(f'  !! {name}: nothing left after keying')
        return None
    rgba = rgba.crop(bbox)
    side = max(rgba.size)
    inner = int(side * (1 + PAD * 2))
    canvas = Image.new('RGBA', (inner, inner), (0, 0, 0, 0))
    canvas.paste(rgba, ((inner - rgba.width) // 2, (inner - rgba.height) // 2))
    canvas = canvas.resize((SIZE, SIZE), Image.LANCZOS)
    dst = OUT / f'{name}.png'
    canvas.save(dst, optimize=True)
    return dst


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    made = []
    for sheet, names in SHEETS.items():
        path = SRC / f'{sheet}.jpg'
        if not path.exists():
            print(f'skip {sheet} (missing)')
            continue
        w, h = Image.open(path).size
        hw, hh = w // 2, h // 2
        boxes = [(0, 0, hw, hh), (hw, 0, w, hh), (0, hh, hw, h), (hw, hh, w, h)]
        for name, box in zip(names, boxes):
            dst = cut(path, box, name)
            if dst:
                made.append(dst)
                print(f'{dst.relative_to(ROOT)}  {dst.stat().st_size} B')
    if not made:
        sys.exit('no icons produced')

    # packed atlas used by the game (one small file instead of 20 pngs)
    atlas_cols = 5
    atlas_cell = 112
    order = [
        'blade_steel', 'blade_runed', 'dagger', 'axe', 'bow',
        'spear', 'staff', 'hammer', 'scythe', 'armor_leather',
        'armor_plate', 'amulet', 'potion_crimson', 'potion_sapphire', 'ingot',
        'bone', 'ore', 'crystal', 'shadow_silk', 'ember',
    ]
    rows_atlas = (len(order) + atlas_cols - 1) // atlas_cols
    atlas = Image.new('RGBA', (atlas_cols * atlas_cell, rows_atlas * atlas_cell), (0, 0, 0, 0))
    for i, name in enumerate(order):
        src = OUT / f'{name}.png'
        if not src.exists():
            continue
        icon = Image.open(src).convert('RGBA').resize((atlas_cell, atlas_cell), Image.LANCZOS)
        atlas.paste(icon, ((i % atlas_cols) * atlas_cell, (i // atlas_cols) * atlas_cell))
    atlas_path = OUT / 'atlas.webp'
    atlas.save(atlas_path, 'WEBP', quality=92, method=6)
    print(f'{atlas_path.relative_to(ROOT)}  {atlas_path.stat().st_size} B  {atlas.width}x{atlas.height}')

    # contact sheet on the game's panel colour for eyeballing
    cols = 4
    cell = 148
    rows = (len(made) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * cell, rows * cell), (10, 11, 17))
    for i, p in enumerate(made):
        img = Image.open(p)
        x = (i % cols) * cell + (cell - SIZE) // 2
        y = (i // cols) * cell + (cell - SIZE) // 2
        sheet.paste(img, (x, y), img)
    contact = ROOT / 'artifacts' / 'items-contact.png'
    contact.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(contact)
    print('contact:', contact.relative_to(ROOT))


if __name__ == '__main__':
    main()
