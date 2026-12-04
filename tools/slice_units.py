#!/usr/bin/env python3
"""Cut the concept sheets' enemy, boss and NPC lineups into single sprites.

The hero panels are pose matrices and live in slice_concept.py. These panels are
lineups of one-off creatures, so each figure becomes one file:

    assets/characters/enemies/<name>.png
    assets/characters/bosses/<name>.png
    assets/characters/npcs/<name>.png

The enemies and NPC panels are segmented by figure; the boss and mini-boss
panels are cut on fixed cells because their glows overlap and would merge into
one blob. Only the major bosses are named on the art - the other names describe
what the sprite looks like and can be renamed freely.

Usage:
    python tools/slice_units.py            # write the sprites
    python tools/slice_units.py --dry-run  # contact sheets in /tmp only
"""
import os
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageDraw

from slice_concept import matte

SHEETS = {k: f'.sheetsrc/sheet-{k}.webp' for k in ('a', 'b')}


def _cells(centers, half, y0, y1):
    return [(int(c - half), y0, int(c + half), y1) for c in centers]


UNITS = [
    {
        'folder': 'enemies', 'sheet': 'a', 'mode': 'lineup',
        'box': (12, 504, 770, 900),
        'names': [
            'slime', 'slime_blue', 'slime_purple', 'goblin', 'goblin_brute',
            'sentinel', 'werewolf', 'wolf', 'wolf_alpha', 'wolf_grey',
            'cursed_knight', 'mummy', 'goblin_spear', 'imp', 'demon',
            'demon_knight', 'skeleton_knight', 'wraith', 'cultist', 'knight_gold',
            'knight_blue', 'rogue', 'succubus', 'dark_knight', 'knight_steel',
        ],
    },
    {
        'folder': 'enemies', 'sheet': 'b', 'mode': 'cells',
        'names': [
            'miniboss_dragon_blue', 'miniboss_brute_gold', 'miniboss_demon_purple',
            'miniboss_frost_giant', 'miniboss_brute_red',
            'miniboss_archer_green', 'miniboss_knight_azure', 'miniboss_demon_red',
            'miniboss_goblin_king', 'miniboss_fire_lord',
        ],
        'boxes': (
            _cells([522, 578, 640, 716, 784], 38, 752, 818)
            + _cells([520, 576, 634, 697, 773], 38, 822, 898)
        ),
    },
    {
        'folder': 'bosses', 'sheet': 'b', 'mode': 'cells',
        'names': ['boss_skeleton_king', 'boss_inferno', 'boss_malachar',
                  'boss_vorthax', 'boss_azrael', 'boss_nexus'],
        'boxes': _cells([908, 1020, 1125, 1235, 1352, 1462], 52, 740, 878),
    },
    {
        'folder': 'npcs', 'sheet': 'a', 'mode': 'lineup',
        'box': (1160, 1528, 772, 908),
        'names': [
            'healer_girl', 'villager_woman', 'boy', 'boy_blue', 'man_blue', 'man_navy',
            'elder_blue', 'girl', 'girl_pink', 'woman_orange', 'woman_red', 'woman_white',
            'girl_red', 'man_brown', 'boy_dark', 'boy_teal', 'priestess', 'man_grey',
            'girl_red_2', 'woman_dark', 'villager_boy', 'woman_brown', 'woman_rose',
            'ranger', 'guard', 'knight_gold', 'knight_red', 'knight_dark', 'guard_red',
            'captain', 'mage_blue', 'elder', 'archer', 'nun',
        ],
    },
]


def lineup_units(bright, box, min_h=26, max_h=120, min_w=14, max_w=140):
    """Segment a lineup panel into figures, reading order."""
    x0, x1, y0, y1 = box
    x1 = min(x1, bright.shape[1])
    mask = bright[y0:y1, x0:x1] > 62
    h, w = mask.shape
    seen = np.zeros((h, w), bool)
    comps = []
    for sy in range(h):
        for sx in range(w):
            if not mask[sy, sx] or seen[sy, sx]:
                continue
            q = deque([(sy, sx)])
            seen[sy, sx] = True
            ys, xs = [], []
            while q:
                y, x = q.pop()
                ys.append(y)
                xs.append(x)
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        ny, nx = y + dy, x + dx
                        if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not seen[ny, nx]:
                            seen[ny, nx] = True
                            q.append((ny, nx))
            bw = max(xs) - min(xs) + 1
            bh = max(ys) - min(ys) + 1
            if bh < min_h or bh > max_h or bw < min_w or bw > max_w or len(xs) < 120:
                continue
            comps.append((min(xs), min(ys), max(xs), max(ys)))
    # Rows by vertical centre, then left to right inside each row.
    comps.sort(key=lambda c: (c[1] + c[3]) / 2)
    rows = []
    for c in comps:
        cy = (c[1] + c[3]) / 2
        if rows and abs(cy - rows[-1][0]) < 26:
            rows[-1][1].append(c)
        else:
            rows.append([cy, [c]])
    out = []
    for _, group in rows:
        group.sort(key=lambda c: c[0])
        out.extend(group)
    return [(x0 + c[0] - 3, y0 + c[1] - 3, x0 + c[2] + 4, y0 + c[3] + 4) for c in out]


def main(dry=False):
    sheets = {}
    for spec in UNITS:
        key = spec['sheet']
        if key not in sheets:
            im = Image.open(SHEETS[key]).convert('RGB')
            sheets[key] = (im, np.array(im).astype(int).max(2))
    for spec in UNITS:
        im, bright = sheets[spec['sheet']]
        boxes = spec['boxes'] if spec['mode'] == 'cells' else lineup_units(bright, spec['box'])
        names = spec['names']
        print(f"{spec['folder']:<8} {spec['sheet']} boxes={len(boxes)} names={len(names)}")
        contact = Image.new('RGBA', (len(boxes) * 74 + 10, 92), (96, 132, 84, 255))
        cd = ImageDraw.Draw(contact)
        for i, box in enumerate(boxes):
            cut = matte(im.crop(box))
            if cut is None:
                continue
            name = names[i] if i < len(names) else f"{spec['folder']}_{i + 1}"
            cd.text((6 + i * 74, 2), f'{i}', fill=(20, 30, 20))
            thumb = cut.copy()
            thumb.thumbnail((64, 64), Image.LANCZOS)
            contact.alpha_composite(thumb, (6 + i * 74, 16))
            if not dry:
                os.makedirs(os.path.join('assets/characters', spec['folder']), exist_ok=True)
                cut.save(os.path.join('assets/characters', spec['folder'], f'{name}.png'))
        contact.save(f"/tmp/units-{spec['folder']}-{spec['sheet']}.png")


if __name__ == '__main__':
    main('--dry-run' in sys.argv)
