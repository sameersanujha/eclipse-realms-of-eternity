#!/usr/bin/env python3
"""Slice the ECLIPSE character sheet into individual transparent sprites.

Each row is a lineup with a known character count. Splits are placed at the
emptiest column near each expected cell boundary, so neighbouring characters
never end up inside the same crop.
"""
import json
import os

import numpy as np
from PIL import Image, ImageDraw

SRC = 'assets/sprites/source.png'
OUT = 'assets/sprites'
PAD = 4

ROWS = [
    (0, 272, ['mage', 'druid', 'soldier', 'skeleton', 'necromancer', 'demon',
              'spearman', 'archer', 'healer', 'assassin', 'paladin', 'immortal']),
    (272, 432, ['slime', 'goblin', 'wolf', 'spider', 'bandit', 'orc', 'zombie',
                'skeleton_archer', 'ghost', 'vampire', 'werewolf', 'ogre',
                'hellhound', 'demon_knight', 'fire_elemental']),
    (432, 600, ['dark_assassin', 'wraith', 'cursed_knight', 'corrupted_druid',
                'treant', 'void_warrior', 'void_horror', 'wyvern',
                'dragon_knight', 'demon_lord', 'ancient_dragon']),
    (600, 840, ['boss_skeleton_king', 'boss_inferno', 'boss_malachar',
                'boss_vorthax', 'boss_azrael', 'boss_nexus']),
    (840, 1024, ['merchant', 'blacksmith', 'barmaid', 'wizard', 'healer_girl',
                 'elder', 'guard', 'princess', 'boy', 'girl', 'cook', 'farmer',
                 'nun', 'scholar']),
]


def main():
    im = Image.open(SRC).convert('RGBA')
    arr = np.array(im)
    mask = arr[..., 3] > 40

    tiles = []
    manifest = {}
    for ri, (y0, y1, names) in enumerate(ROWS):
        n = len(names)
        W = im.width
        prof = mask[y0:y1].sum(axis=0).astype(float)
        splits = [0]
        for i in range(1, n):
            expected = W * i / n
            half = (W / n) * 0.34
            lo = max(1, int(expected - half))
            hi = min(W - 1, int(expected + half))
            splits.append(lo + int(np.argmin(prof[lo:hi])))
        splits.append(W)

        for ci, name in enumerate(names):
            cx0, cx1 = splits[ci], splits[ci + 1]
            sub = mask[y0:y1, cx0:cx1]
            ys, xs = np.where(sub)
            if len(ys) == 0:
                continue
            bx0 = cx0 + xs.min() - PAD
            bx1 = cx0 + xs.max() + 1 + PAD
            by0 = y0 + ys.min() - PAD
            by1 = y0 + ys.max() + 1 + PAD
            bx0, by0 = max(0, bx0), max(0, by0)
            bx1, by1 = min(im.width, bx1), min(im.height, by1)
            tile = Image.fromarray(arr[by0:by1, bx0:bx1], 'RGBA')
            tile.save(os.path.join(OUT, name + '.png'))
            manifest[name] = {'w': tile.width, 'h': tile.height, 'row': ri, 'col': ci}
            tiles.append((name, tile))

    with open(os.path.join(OUT, 'manifest.json'), 'w') as f:
        json.dump(manifest, f, indent=1)
    print('sprites:', len(manifest))

    cell_w, cell_h = 150, 180
    cols = 8
    rows = (len(tiles) + cols - 1) // cols
    canvas = Image.new('RGBA', (cols * cell_w, rows * cell_h), (18, 20, 28, 255))
    draw = ImageDraw.Draw(canvas)
    for i, (name, tile) in enumerate(tiles):
        cx = (i % cols) * cell_w
        cy = (i // cols) * cell_h
        scale = min((cell_w - 14) / tile.width, (cell_h - 34) / tile.height, 1.0)
        w, h = max(1, int(tile.width * scale)), max(1, int(tile.height * scale))
        canvas.alpha_composite(tile.resize((w, h), Image.LANCZOS), (cx + (cell_w - w) // 2, cy + 4))
        draw.text((cx + 6, cy + cell_h - 24), name[:22], fill=(220, 214, 190, 255))
        draw.text((cx + 6, cy + cell_h - 12), f'{tile.width}x{tile.height}', fill=(120, 118, 108, 255))
    canvas.convert('RGB').save('artifacts/sprite-contact.png')
    print('contact sheet written')


if __name__ == '__main__':
    main()
