#!/usr/bin/env python3
"""Bake assets/tiles.png — a 256x256 pixel-art tileset atlas (8x8 cells of 32px).

Layout (col,row), mirrors the reference sheet's categories:
  row 0 ground   : grass, grass2, darkgrass, moss, dirt, scorched, deadgrass, cloud
  row 1 ground   : sand, snow, ice, water_a, water_b, lava_a, lava_b, voidstone
  row 2 ground   : stone, rubble, bone, path, plank, brickfloor, marble, voidglass
  row 3 props    : oak, pine, deadtree, darktree, mushroom, crystal, cactus, rock
  row 4 props    : obsidian, chasm, lily, flowers, tuft, bonepile, reeds, ember
  row 5 built    : brickwall, dungeonwall, pillar, bridge, stairs, platform_grass, platform_stone, altar
  row 6 special  : obelisk, statue, torch, chest, barrel, lantern, portal, waystone
  row 7 effects  : spark, emberfly, snowflake, leaf, dust, rune, glow, blank
"""
import math
import os
from PIL import Image, ImageDraw

TS = 32
COLS = ROWS = 8
W = H = TS * COLS


def h(a, b, c=0):
    """Deterministic hash -> 0..1"""
    n = (a * 374761393 + b * 668265263 + c * 2246822519) & 0xFFFFFFFF
    n = (n ^ (n >> 13)) * 1274126177 & 0xFFFFFFFF
    return ((n ^ (n >> 16)) & 0xFFFF) / 65535.0


def mix(c1, c2, t):
    t = max(0.0, min(1.0, t))
    return tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))


def shade(c, f):
    return tuple(max(0, min(255, int(v * f))) for v in c)


def put(img, x, y, c, a=255):
    if 0 <= x < TS and 0 <= y < TS:
        img.putpixel((x, y), (c[0], c[1], c[2], a))


class Cell:
    def __init__(self, img):
        self.img = img

    def px(self, x, y, c, a=255):
        put(self.img, x, y, c, a)

    def rect(self, x, y, w, h, c, a=255):
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                self.px(xx, yy, c, a)

    def disc(self, cx, cy, r, c, a=255):
        for yy in range(int(cy - r) - 1, int(cy + r) + 2):
            for xx in range(int(cx - r) - 1, int(cx + r) + 2):
                if (xx - cx) ** 2 + (yy - cy) ** 2 <= r * r:
                    self.px(int(xx), int(yy), c, a)


def noise_ground(seed, base, dark, light, count=90, extra=None):
    """Base texture with two-tone dithering."""
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    c.rect(0, 0, TS, TS, base)
    for i in range(count):
        x, y = int(h(seed, i, 1) * TS), int(h(seed, i, 2) * TS)
        n = h(seed, i, 3)
        col = light if n > 0.62 else dark if n > 0.26 else None
        if col:
            c.px(x, y, col)
    if extra:
        extra(c, seed)
    return img


def grass(seed, base, blade, blade2, dark, flowers=False, flower_col=None):
    def extra(c, s):
        for i in range(34):
            x = int(h(s, i, 11) * 31)
            y = int(h(s, i, 12) * 28)
            c.px(x, y, blade2)
            c.px(x, y + 1, blade)
            if h(s, i, 13) > 0.5:
                c.px(x, y + 2, blade)
        for i in range(6):
            x, y = int(h(s, i, 21) * 30) + 1, int(h(s, i, 22) * 30) + 1
            c.rect(x, y, 2, 1, dark)
        if flowers:
            for i in range(3):
                x, y = 4 + int(h(s, i, 31) * 24), 5 + int(h(s, i, 32) * 22)
                c.px(x, y, (250, 236, 236))
                c.px(x + 1, y, flower_col)
                c.px(x, y + 1, flower_col)
                c.px(x + 1, y + 1, shade(flower_col, 0.75))
    return noise_ground(seed, base, dark, blade, 120, extra)


def dirt(seed, base, dark, light):
    def extra(c, s):
        for i in range(10):
            x, y = int(h(s, i, 41) * 30) + 1, int(h(s, i, 42) * 30) + 1
            c.rect(x, y, 1 + int(h(s, i, 43) * 2), 1, dark if h(s, i, 44) > .5 else light)
        for i in range(5):
            x, y = int(h(s, i, 51) * 29) + 1, int(h(s, i, 52) * 29) + 1
            c.px(x, y, (120, 118, 116)); c.px(x + 1, y, (96, 94, 96))
    return noise_ground(seed, base, dark, light, 130, extra)


def stone(seed, base, dark, light, bricky=False):
    def extra(c, s):
        if bricky:
            c.rect(0, 0, TS, TS, base)
            for row in range(4):
                y = row * 8
                c.rect(0, y, TS, 1, dark)
                off = 0 if row % 2 == 0 else 8
                for bx in range(off, TS + 8, 16):
                    c.rect(bx, y, 1, 8, dark)
            for i in range(20):
                c.px(int(h(s, i, 61) * TS), int(h(s, i, 62) * TS), light)
            return
        for i in range(7):
            x, y = int(h(s, i, 61) * 27) + 1, int(h(s, i, 62) * 27) + 1
            ln = 3 + int(h(s, i, 63) * 6)
            for k in range(ln):
                c.px(x + k, y, dark)
            for k in range(2):
                c.px(x + 1, y + 1 + k, light)
        for i in range(24):
            c.px(int(h(s, i, 71) * TS), int(h(s, i, 72) * TS), light)
    return noise_ground(seed, base, dark, light, 120, extra)


def water(seed, base, mid, crest, phase):
    def extra(c, s):
        for band in range(4):
            y = 4 + band * 7
            for x in range(TS):
                yy = y + int(round(1.6 * math.sin((x + phase * 8) / 3.4 + band)))
                c.px(x, yy, mid)
                if h(s, x + band * 31, 81) > 0.72:
                    c.px(x, yy - 1, crest)
            for x in range(0, TS, 3):
                if h(s, x + band * 17, 82) > 0.75:
                    c.px(x, y + 3, shade(mid, 0.8))
        for i in range(6):
            c.px(int(h(s, i, 91) * TS), int(h(s, i, 92) * TS), crest)
    return noise_ground(seed, base, shade(base, 0.8), mid, 90, extra)


def lava(seed, phase):
    base = (72, 22, 18)
    crust = (52, 16, 14)
    hot = (232, 92, 34)
    flare = (255, 206, 96)

    def extra(c, s):
        for i in range(5):
            x = int(h(s, i, 101) * 26) + 2
            y = int(h(s, i, 102) * 24) + 3
            ln = 6 + int(h(s, i, 103) * 10)
            for k in range(ln):
                xx = x + k - 2 + int(round(2 * math.sin((k + phase * 6 + i) / 2.2)))
                yy = y + k
                c.px(xx, yy, hot)
                if k % 3 == 0:
                    c.px(xx + 1, yy, flare)
        for i in range(10):
            x, y = int(h(s, i, 111) * TS), int(h(s, i, 112) * TS)
            if h(s, i, 113) > 0.6:
                c.px(x, y, crust)
        for i in range(5):
            c.px(int(h(s, i, 121) * TS), int(h(s, i, 122) * TS), flare)
    return noise_ground(seed, base, crust, hot, 110, extra)


def snow(seed):
    base = (232, 240, 248)
    sh = (196, 214, 232)
    hi = (255, 255, 255)

    def extra(c, s):
        for i in range(14):
            x = int(h(s, i, 131) * 29) + 1
            y = int(h(s, i, 132) * 28) + 1
            c.rect(x, y, 3, 1, sh)
            c.px(x, y - 1, hi)
        for i in range(12):
            c.px(int(h(s, i, 141) * TS), int(h(s, i, 142) * TS), hi)
    return noise_ground(seed, base, sh, hi, 70, extra)


def ice(seed):
    base = (160, 210, 232)
    deep = (120, 176, 208)
    hi = (226, 248, 255)

    def extra(c, s):
        for i in range(4):
            x, y = int(h(s, i, 151) * 20) + 2, int(h(s, i, 152) * 20) + 2
            ln = 6 + int(h(s, i, 153) * 8)
            for k in range(ln):
                c.px(x + k, y + int(k * 0.8), hi)
                c.px(x + k + 1, y + int(k * 0.8) + 1, deep)
        for i in range(10):
            c.px(int(h(s, i, 161) * TS), int(h(s, i, 162) * TS), hi)
    return noise_ground(seed, base, deep, hi, 80, extra)


def sand(seed):
    base = (214, 190, 134)
    dark = (182, 156, 104)
    light = (238, 218, 168)

    def extra(c, s):
        for band in range(3):
            y = 6 + band * 9
            for x in range(TS):
                if h(s, x + band * 13, 171) > 0.55:
                    c.px(x, y + int(round(1.2 * math.sin((x + band * 5) / 4))), dark)
        for i in range(14):
            c.px(int(h(s, i, 181) * TS), int(h(s, i, 182) * TS), light)
    return noise_ground(seed, base, dark, light, 110, extra)


def deadgrass(seed):
    base = (94, 86, 62)
    dark = (68, 62, 44)
    light = (126, 114, 78)

    def extra(c, s):
        for i in range(28):
            x = int(h(s, i, 191) * 31)
            y = int(h(s, i, 192) * 26) + 3
            c.px(x, y, light)
            c.px(x, y + 1, dark)
            c.px(x + int(h(s, i, 193) * 3) - 1, y + 2, light)
    return noise_ground(seed, base, dark, light, 120, extra)


def scorched(seed):
    base = (76, 60, 54)
    dark = (52, 42, 38)
    ember = (188, 92, 46)

    def extra(c, s):
        for i in range(6):
            x, y = int(h(s, i, 201) * 28) + 2, int(h(s, i, 202) * 28) + 2
            for k in range(3 + int(h(s, i, 203) * 5)):
                c.px(x + k, y + int(h(s, i, 204 + k) * 2), dark)
        for i in range(4):
            c.px(int(h(s, i, 211) * TS), int(h(s, i, 212) * TS), ember)
    return noise_ground(seed, base, dark, (96, 78, 68), 110, extra)


def cloud(seed):
    base = (206, 220, 236)
    soft = (232, 240, 250)
    deep = (176, 194, 216)

    def extra(c, s):
        for i in range(5):
            cx, cy = h(s, i, 221) * 32, h(s, i, 222) * 32
            c.disc(cx, cy, 5 + h(s, i, 223) * 3, soft)
        for i in range(4):
            c.disc(h(s, i, 231) * 32, h(s, i, 232) * 32, 6, deep)
    return noise_ground(seed, base, deep, soft, 60, extra)


def void_tile(seed):
    base = (40, 32, 56)
    dark = (24, 18, 36)
    violet = (96, 76, 148)

    def extra(c, s):
        for i in range(16):
            c.px(int(h(s, i, 241) * TS), int(h(s, i, 242) * TS), violet if h(s, i, 243) > .6 else dark)
        for i in range(3):
            x, y = int(h(s, i, 251) * 26) + 3, int(h(s, i, 252) * 26) + 3
            c.rect(x, y, 3, 1, violet)
    return noise_ground(seed, base, dark, violet, 100, extra)


def bone_ground(seed):
    base = (196, 186, 152)
    dark = (156, 146, 112)
    ivory = (232, 226, 198)

    def extra(c, s):
        for i in range(3):
            x, y = 4 + i * 8 + int(h(s, i, 261) * 3), 8 + int(h(s, i, 262) * 16)
            c.rect(x, y, 2, 7, ivory)
            c.rect(x - 1, y - 2, 4, 2, ivory)
            c.rect(x - 1, y + 7, 4, 2, ivory)
        for i in range(8):
            c.px(int(h(s, i, 271) * TS), int(h(s, i, 272) * TS), dark)
    return noise_ground(seed, base, dark, ivory, 100, extra)


def path(seed):
    base = (138, 118, 84)
    dark = (108, 90, 62)
    light = (166, 146, 108)

    def extra(c, s):
        for i in range(14):
            x, y = int(h(s, i, 281) * 29) + 1, int(h(s, i, 282) * 29) + 1
            c.rect(x, y, 3, 2, dark if h(s, i, 283) > .5 else light)
        for i in range(8):
            c.px(int(h(s, i, 291) * TS), int(h(s, i, 292) * TS), (150, 148, 144))
    return noise_ground(seed, base, dark, light, 110, extra)


def planks(seed, base, dark, light):
    def extra(c, s):
        for row in range(4):
            y = row * 8
            c.rect(0, y, TS, 1, dark)
            c.rect(0, y + 1, TS, 1, light)
            c.rect(int(h(s, row, 301) * 24) + 4, y + 2, 1, 6, dark)
        for i in range(10):
            c.px(int(h(s, i, 311) * TS), int(h(s, i, 312) * TS), light)
        c.rect(0, TS - 1, TS, 1, dark)
    return noise_ground(seed, base, dark, light, 100, extra)


def brickfloor(seed):
    base = (104, 74, 58)
    dark = (74, 52, 42)
    light = (132, 98, 76)

    def extra(c, s):
        for row in range(4):
            y = row * 8
            c.rect(0, y, TS, 1, dark)
            off = 0 if row % 2 == 0 else 8
            for bx in range(off, TS + 8, 16):
                c.rect(bx, y, 1, 8, dark)
            for bx in range(off, TS + 8, 16):
                c.rect(bx + 1, y + 1, 14, 1, light)
        for i in range(12):
            c.px(int(h(s, i, 321) * TS), int(h(s, i, 322) * TS), shade(light, 0.86))
    return noise_ground(seed, base, dark, light, 70, extra)


def marble(seed):
    base = (176, 172, 164)
    dark = (138, 134, 128)
    light = (208, 206, 198)

    def extra(c, s):
        for i in range(3):
            x, y = int(h(s, i, 331) * 18) + 4, int(h(s, i, 332) * 18) + 4
            for k in range(10):
                c.px(x + k, y + int(k * 0.6), light)
        c.rect(0, 0, TS, 1, dark)
        c.rect(0, 0, 1, TS, dark)
        c.rect(0, TS - 1, TS, 1, dark)
        c.rect(TS - 1, 0, 1, TS, dark)
    return noise_ground(seed, base, dark, light, 60, extra)


def voidglass(seed):
    base = (78, 58, 116)
    dark = (52, 38, 82)
    glow = (150, 120, 220)

    def extra(c, s):
        for i in range(4):
            x, y = int(h(s, i, 341) * 20) + 3, int(h(s, i, 342) * 20) + 3
            for k in range(0, 12, 2):
                c.px(x + k, y + k // 2, glow)
        for i in range(6):
            c.px(int(h(s, i, 351) * TS), int(h(s, i, 352) * TS), (220, 200, 255))
    return noise_ground(seed, base, dark, glow, 90, extra)


def rubble(seed):
    def extra(c, s):
        for i in range(10):
            x, y = int(h(s, i, 361) * 28) + 2, int(h(s, i, 362) * 28) + 2
            w, hh = 3 + int(h(s, i, 363) * 4), 2 + int(h(s, i, 364) * 3)
            c.rect(x, y, w, hh, (92, 88, 96))
            c.rect(x + 1, y, w - 1, 1, (132, 128, 140))
            c.rect(x, y + hh, w, 1, (44, 42, 48))
    return noise_ground(seed, (122, 118, 118), (92, 88, 92), (156, 152, 152), 120, extra)


def chasm(seed):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    c.rect(0, 0, TS, TS, (14, 12, 20))
    for i in range(8):
        x = int(h(seed, i, 371) * TS)
        for k in range(10):
            c.px(x, k + int(h(seed, i, 372) * 20), (6, 5, 10))
    for i in range(18):
        c.px(int(h(seed, i, 381) * TS), int(h(seed, i, 382) * TS), (72, 60, 104))
    return img


def flower_decor(seed, cols):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    for i in range(6):
        x = 3 + int(h(seed, i, 391) * 26)
        y = 6 + int(h(seed, i, 392) * 20)
        col = cols[i % len(cols)]
        c.rect(x, y + 1, 1, 3, (74, 112, 62))
        c.px(x - 1, y, col); c.px(x + 1, y, col); c.px(x, y - 1, col); c.px(x, y + 1, shade(col, .8))
        c.px(x, y, (255, 246, 210))
    return img


def tuft(seed, base, tip):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    for i in range(12):
        x = 3 + int(h(seed, i, 401) * 26)
        y = 10 + int(h(seed, i, 402) * 18)
        ln = 4 + int(h(seed, i, 403) * 6)
        for k in range(ln):
            c.px(x + int(round(k * 0.25)), y + k, mix(base, tip, k / ln))
    return img


def tree(seed, trunk, canopy, canopy_hi, canopy_dark, tall=0.0):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    tx = 14 + int(h(seed, 1, 411) * 4)
    c.rect(tx, 20 - int(tall * 4), 5, 12 + int(tall * 4), trunk)
    c.rect(tx, 20, 2, 12, shade(trunk, 0.7))
    c.rect(tx + 4, 20, 1, 12, shade(trunk, 1.2))
    cx, cy = tx + 2, 13 - int(tall * 5)
    c.disc(cx, cy, 9.5, canopy_dark)
    c.disc(cx - 2, cy - 2, 7.5, canopy)
    c.disc(cx - 4, cy - 5, 4.6, canopy_hi)
    c.disc(cx + 4, cy - 1, 3.4, canopy_hi)
    c.disc(cx + 1, cy + 3, 4.2, canopy_dark)
    for i in range(10):
        c.px(cx - 8 + int(h(seed, i, 421) * 16), cy - 7 + int(h(seed, i, 422) * 12), canopy_hi)
    c.rect(tx - 5, 31, 15, 1, (0, 0, 0, 60))
    return img


def pine(seed):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    c.rect(14, 24, 4, 8, (58, 42, 26))
    for layer in range(3):
        top = 2 + layer * 8
        half = 4 + layer * 4
        for yy in range(top, top + 9):
            span = int(half * (yy - top + 1) / 9.0)
            for xx in range(16 - span, 16 + span + 1):
                edge = abs(xx - 16) > span - 2
                c.px(xx, yy, (44, 86, 68) if edge else (34, 74, 58))
        c.px(12, top + 2, (66, 118, 92))
    c.rect(11, 31, 10, 1, (0, 0, 0, 60))
    return img


def deadtree(seed):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    c.rect(15, 12, 3, 20, (66, 54, 40))
    c.rect(15, 12, 1, 20, (46, 36, 26))
    c.rect(17, 16, 7, 2, (66, 54, 40))
    c.rect(18, 14, 2, 2, (54, 44, 32))
    c.rect(10, 10, 6, 2, (66, 54, 40))
    c.rect(9, 8, 2, 2, (54, 44, 32))
    c.rect(22, 9, 2, 5, (54, 44, 32))
    c.rect(13, 31, 8, 1, (0, 0, 0, 60))
    return img


def mushroom(seed):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    for i, (mx, sc) in enumerate([(11, 1.0), (20, 0.7)]):
        base_y = 24 - i * 2
        c.rect(mx, base_y - 4, 3, 6, (222, 210, 182))
        c.rect(mx, base_y - 4, 1, 6, (196, 184, 156))
        c.disc(mx + 1, base_y - 6, 5.2 * sc + 1, (168, 52, 70) if i == 0 else (206, 96, 72))
        c.disc(mx + 1, base_y - 6, 3.6 * sc, (198, 72, 88))
        c.px(mx - 1, base_y - 8, (250, 232, 214))
        c.px(mx + 3, base_y - 7, (250, 232, 214))
        c.px(mx, base_y - 5, (250, 232, 214))
    return img


def crystal(seed):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    shards = [(10, 18, 8), (16, 10, 12), (22, 16, 7)]
    for i, (x, top, hh) in enumerate(shards):
        w = 4 + i % 2
        for k in range(hh):
            span = max(1, int(w * (k + 1) / hh))
            for xx in range(x - span, x + span + 1):
                c.px(xx, top + k, (138, 104, 220) if abs(xx - x) < span else (96, 70, 168))
        c.rect(x, top, 1, hh, (206, 184, 255))
        c.px(x - 1, top + 2, (232, 220, 255))
    c.disc(16, 17, 11, (140, 110, 230, 40))
    return img


def cactus(seed):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    c.rect(13, 8, 7, 23, (58, 104, 62))
    c.rect(13, 8, 2, 23, (74, 124, 78))
    c.rect(18, 8, 1, 23, (42, 82, 48))
    c.rect(7, 14, 6, 4, (58, 104, 62))
    c.rect(7, 14, 2, 10, (58, 104, 62))
    c.rect(20, 18, 6, 4, (58, 104, 62))
    c.rect(24, 11, 2, 11, (58, 104, 62))
    for i in range(10):
        c.px(13 + int(h(seed, i, 431) * 6), 9 + int(h(seed, i, 432) * 20), (206, 214, 150))
    c.rect(11, 31, 12, 1, (0, 0, 0, 60))
    return img


def boulder(seed, base, dark, light, obsidian=False):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    pts = [(6, 27), (8, 18), (14, 12), (22, 11), (27, 17), (28, 26)]
    d = ImageDraw.Draw(img)
    d.polygon(pts, fill=base)
    d.polygon([(10, 20), (16, 14), (21, 14), (18, 22), (13, 23)], fill=light)
    d.polygon([(18, 22), (27, 17), (28, 26), (20, 27)], fill=dark)
    for i in range(12):
        c.px(int(h(seed, i, 441) * 20) + 6, int(h(seed, i, 442) * 14) + 12, light if h(seed, i, 443) > .5 else dark)
    c.rect(5, 29, 24, 1, (0, 0, 0, 70))
    if obsidian:
        c.rect(14, 14, 1, 6, (150, 96, 220))
    return img


def lily(seed):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    for i, (x, y, r) in enumerate([(12, 18, 7.4), (23, 12, 5.2), (22, 24, 4.2)]):
        c.disc(x, y, r, (56, 110, 62))
        c.disc(x - 1, y - 1, r * 0.7, (70, 132, 78))
        for k in range(2):
            c.rect(x - int(r) + 2, y + k * 2, int(r * 1.6), 1, (40, 84, 48))
        if i == 0:
            c.disc(x + 1, y - 2, 2.4, (238, 226, 208))
            c.px(x + 1, y - 2, (248, 214, 224))
    return img


def reeds(seed):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    for i in range(9):
        x = 4 + int(h(seed, i, 451) * 24)
        y = 6 + int(h(seed, i, 452) * 4)
        ln = 12 + int(h(seed, i, 453) * 14)
        for k in range(ln):
            c.px(x + int(round(1.2 * math.sin(k / 3))), y + k, (86, 108, 58) if k < ln - 3 else (118, 132, 72))
        c.px(x, y - 1, (146, 120, 70))
    return img


def bones(seed):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    for i, (x, y) in enumerate([(8, 24), (18, 22), (14, 27)]):
        c.rect(x, y, 10, 2, (226, 220, 198))
        c.rect(x, y, 3, 2, (242, 238, 218))
        c.rect(x + 10, y - 1, 2, 4, (226, 220, 198))
        c.rect(x - 1, y - 1, 2, 4, (226, 220, 198))
    c.disc(18, 14, 4.4, (232, 226, 204))
    c.rect(16, 12, 1, 1, (60, 54, 40)); c.rect(20, 12, 1, 1, (60, 54, 40))
    c.rect(15, 15, 6, 1, (198, 190, 166))
    return img


def ember(seed):
    base = (92, 48, 36)
    glow = (232, 122, 56)

    def extra(c, s):
        for i in range(7):
            x, y = int(h(s, i, 461) * 28) + 2, int(h(s, i, 462) * 28) + 2
            c.rect(x, y, 2, 2, glow)
            c.px(x, y, (255, 214, 140))
            c.px(x + 1, y + 2, (198, 88, 44))
    return noise_ground(seed, base, (62, 30, 24), glow, 100, extra)


def brickwall(seed):
    base = (96, 74, 58)
    dark = (64, 48, 38)
    light = (124, 98, 76)

    def extra(c, s):
        for row in range(4):
            y = row * 8
            c.rect(0, y, TS, 1, dark)
            off = 0 if row % 2 == 0 else 8
            for bx in range(off, TS + 8, 16):
                c.rect(bx, y, 1, 8, dark)
                c.rect(bx + 1, y + 1, 14, 1, light)
        c.rect(0, 0, TS, 2, shade(base, 1.25))
        c.rect(0, TS - 3, TS, 3, (36, 26, 20))
        c.rect(0, 0, 2, TS, (72, 54, 42))
    return noise_ground(seed, base, dark, light, 80, extra)


def dungeonwall(seed):
    base = (60, 56, 48)
    dark = (38, 34, 30)
    light = (84, 78, 68)

    def extra(c, s):
        for row in range(2):
            for col in range(2):
                x, y = col * 16, row * 16
                c.rect(x + 1, y + 1, 14, 14, (56, 52, 46))
                c.rect(x + 1, y + 1, 14, 1, (80, 74, 64))
                c.rect(x + 1, y, 1, 14, (74, 68, 60))
                c.rect(x + 1, y + 14, 14, 1, dark)
                c.rect(x + 14, y + 1, 1, 14, dark)
        for i in range(10):
            c.px(int(h(s, i, 471) * TS), int(h(s, i, 472) * TS), (44, 40, 34))
        c.rect(0, 0, TS, 1, (94, 88, 76))
    return noise_ground(seed, base, dark, light, 90, extra)


def pillar(seed):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    c.rect(9, 5, 14, 26, (150, 142, 128))
    c.rect(9, 5, 3, 26, (178, 170, 154))
    c.rect(20, 5, 3, 26, (116, 108, 96))
    c.rect(7, 2, 18, 4, (168, 160, 144))
    c.rect(6, 27, 20, 4, (138, 130, 118))
    c.rect(10, 7, 12, 1, (196, 188, 170))
    for i in range(6):
        c.rect(12 + int(h(seed, i, 481) * 6), 12 + i * 3, 5, 1, (126, 118, 106))
    c.rect(6, 31, 20, 1, (0, 0, 0, 80))
    return img


def bridge(seed):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    for row in range(4):
        y = row * 8
        c.rect(0, y, TS, 8, (108, 82, 52))
        c.rect(0, y, TS, 1, (138, 106, 68))
        c.rect(0, y + 7, TS, 1, (74, 56, 36))
        c.rect(int(h(seed, row, 491) * 20) + 4, y + 2, 1, 5, (86, 64, 40))
    c.rect(0, 0, 2, TS, (138, 106, 68))
    c.rect(30, 0, 2, TS, (74, 56, 36))
    return img


def stairs(seed):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    for i in range(5):
        y = i * 6 + 2
        c.rect(2 + i, y, TS - 4 - i * 2, 4, (150, 144, 132))
        c.rect(2 + i, y, TS - 4 - i * 2, 1, (186, 180, 166))
        c.rect(2 + i, y + 3, TS - 4 - i * 2, 1, (98, 92, 84))
    c.rect(0, 0, TS, 1, (0, 0, 0, 60))
    return img


def platform(seed, top, side, grass=False):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    c.rect(0, 0, TS, 8, top)
    c.rect(0, 8, TS, 24, side)
    if grass:
        for i in range(14):
            x = int(h(seed, i, 501) * TS)
            c.px(x, 0, (94, 146, 78))
            c.px(x + 1, 1, (74, 124, 64))
    for row in range(3):
        c.rect(0, 10 + row * 7, TS, 1, shade(side, 0.8))
        off = 0 if row % 2 == 0 else 10
        for bx in range(off, TS, 20):
            c.rect(bx, 10 + row * 7, 1, 6, shade(side, 0.8))
    c.rect(0, 8, TS, 1, shade(top, 0.9))
    for i in range(8):
        c.px(int(h(seed, i, 511) * TS), 12 + int(h(seed, i, 512) * 16), shade(side, 1.15))
    return img


def altar_tile(seed):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    c.rect(4, 20, 24, 9, (70, 66, 92))
    c.rect(4, 20, 24, 2, (104, 98, 130))
    c.rect(6, 29, 20, 2, (44, 42, 60))
    c.rect(8, 12, 16, 9, (88, 82, 116))
    c.rect(8, 12, 16, 2, (124, 116, 156))
    c.disc(16, 16, 7, (150, 132, 236, 70))
    d = ImageDraw.Draw(img)
    d.polygon([(16, 4), (20, 12), (16, 16), (12, 12)], fill=(198, 182, 255))
    d.polygon([(16, 6), (18, 12), (16, 14), (14, 12)], fill=(236, 228, 255))
    c.disc(16, 16, 10, (150, 130, 240, 40))
    c.rect(6, 31, 20, 1, (0, 0, 0, 70))
    return img


def obelisk(seed):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    c.rect(12, 6, 8, 22, (86, 82, 104))
    c.rect(12, 6, 2, 22, (118, 112, 140))
    c.rect(18, 6, 2, 22, (60, 56, 76))
    c.rect(9, 26, 14, 5, (72, 68, 88))
    c.rect(10, 3, 12, 3, (104, 98, 128))
    for i in range(6):
        c.px(14, 9 + i * 3, (198, 182, 255))
    c.rect(9, 31, 14, 1, (0, 0, 0, 70))
    return img


def statue(seed):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    c.rect(8, 26, 16, 5, (96, 92, 104))
    c.rect(9, 12, 14, 14, (140, 134, 146))
    c.rect(9, 12, 3, 14, (168, 162, 174))
    c.rect(20, 12, 3, 14, (110, 104, 118))
    c.disc(16, 9, 5.4, (150, 144, 156))
    c.rect(13, 7, 1, 1, (40, 38, 44)); c.rect(18, 7, 1, 1, (40, 38, 44))
    c.rect(11, 16, 10, 2, (110, 104, 118))
    c.rect(7, 31, 18, 1, (0, 0, 0, 70))
    return img


def torch(seed):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    c.rect(15, 14, 3, 17, (92, 68, 44))
    c.rect(15, 14, 1, 17, (68, 48, 32))
    c.disc(16, 10, 5, (150, 110, 60, 120))
    d = ImageDraw.Draw(img)
    d.polygon([(16, 2), (20, 9), (16, 13), (12, 9)], fill=(240, 150, 62))
    d.polygon([(16, 5), (18, 9), (16, 11), (14, 9)], fill=(255, 220, 130))
    c.rect(13, 31, 7, 1, (0, 0, 0, 60))
    return img


def chest(seed):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    c.rect(7, 14, 18, 16, (110, 74, 42))
    c.rect(7, 14, 18, 3, (146, 102, 58))
    c.rect(7, 18, 18, 2, (78, 52, 30))
    c.rect(7, 14, 18, 16, (110, 74, 42))
    c.rect(7, 14, 1, 16, (146, 102, 58))
    c.rect(24, 14, 1, 16, (78, 52, 30))
    c.rect(14, 16, 4, 12, (196, 160, 78))
    c.rect(15, 21, 2, 3, (250, 224, 140))
    c.rect(7, 30, 18, 1, (0, 0, 0, 70))
    return img


def barrel(seed):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    c.rect(9, 12, 14, 19, (104, 74, 46))
    c.rect(9, 12, 14, 2, (138, 102, 62))
    c.rect(9, 12, 2, 19, (132, 96, 58))
    c.rect(21, 12, 2, 19, (74, 52, 32))
    for y in (16, 23):
        c.rect(9, y, 14, 2, (78, 80, 88))
    c.rect(9, 30, 14, 1, (0, 0, 0, 70))
    return img


def lantern(seed):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    c.rect(15, 3, 2, 6, (74, 70, 78))
    c.rect(11, 9, 10, 4, (86, 82, 90))
    c.rect(10, 13, 12, 12, (58, 56, 66))
    c.rect(12, 15, 8, 8, (250, 220, 140))
    c.disc(16, 19, 6, (255, 226, 150, 90))
    c.rect(9, 25, 14, 3, (86, 82, 90))
    c.rect(9, 31, 14, 1, (0, 0, 0, 60))
    return img


def portal(seed):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    for r, col in ((14, (96, 70, 170)), (11, (140, 104, 232)), (8, (176, 148, 250))):
        for k in range(72):
            a = k / 72 * math.tau
            c.px(int(16 + math.cos(a) * r), int(16 + math.sin(a) * r), col)
    c.disc(16, 16, 7, (120, 88, 216, 90))
    c.disc(16, 16, 4, (214, 196, 255, 130))
    c.rect(3, 30, 26, 1, (0, 0, 0, 60))
    return img


def waystone(seed):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    c.rect(10, 12, 12, 18, (74, 72, 86))
    c.rect(10, 12, 3, 18, (100, 96, 114))
    c.rect(19, 12, 3, 18, (56, 54, 66))
    c.rect(12, 6, 8, 7, (86, 82, 100))
    c.disc(16, 16, 4, (150, 200, 240, 120))
    c.rect(9, 30, 14, 1, (0, 0, 0, 70))
    return img


def spark(seed, col):
    img = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))
    c = Cell(img)
    c.disc(16, 16, 5, col + (120,))
    c.disc(16, 16, 2.4, (255, 255, 240, 220))
    for k in range(4):
        a = k * math.pi / 2
        for r in range(4, 9):
            c.px(int(16 + math.cos(a) * r), int(16 + math.sin(a) * r), col + (150,))
    return img


def build():
    sheet = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    cells = {}

    cells[(0, 0)] = grass(1, (74, 124, 63), (93, 148, 80), (110, 166, 92), (60, 102, 50))
    cells[(1, 0)] = grass(2, (70, 118, 60), (90, 144, 78), (106, 160, 88), (56, 96, 46), True, (226, 116, 150))
    cells[(2, 0)] = grass(3, (44, 74, 47), (58, 94, 61), (70, 110, 72), (34, 58, 38), True, (216, 150, 90))
    cells[(3, 0)] = grass(4, (61, 90, 58), (77, 109, 71), (92, 126, 84), (46, 70, 44))
    cells[(4, 0)] = dirt(5, (107, 79, 51), (82, 60, 38), (130, 98, 64))
    cells[(5, 0)] = scorched(6)
    cells[(6, 0)] = deadgrass(7)
    cells[(7, 0)] = cloud(8)

    cells[(0, 1)] = sand(9)
    cells[(1, 1)] = snow(10)
    cells[(2, 1)] = ice(11)
    cells[(3, 1)] = water(12, (44, 93, 128), (59, 123, 164), (150, 210, 240), 0)
    cells[(4, 1)] = water(13, (40, 86, 120), (55, 116, 156), (140, 200, 234), 3)
    cells[(5, 1)] = lava(14, 0)
    cells[(6, 1)] = lava(15, 2)
    cells[(7, 1)] = void_tile(16)

    cells[(0, 2)] = stone(17, (91, 91, 102), (66, 66, 76), (119, 119, 132))
    cells[(1, 2)] = rubble(18)
    cells[(2, 2)] = bone_ground(19)
    cells[(3, 2)] = path(20)
    cells[(4, 2)] = planks(21, (107, 83, 52), (78, 58, 36), (132, 104, 66))
    cells[(5, 2)] = brickfloor(22)
    cells[(6, 2)] = marble(23)
    cells[(7, 2)] = voidglass(24)

    cells[(0, 3)] = tree(25, (74, 51, 32), (44, 82, 51), (74, 122, 66), (28, 56, 34))
    cells[(1, 3)] = pine(26)
    cells[(2, 3)] = deadtree(27)
    cells[(3, 3)] = tree(28, (58, 44, 30), (46, 58, 48), (72, 92, 74), (30, 38, 32))
    cells[(4, 3)] = mushroom(29)
    cells[(5, 3)] = crystal(30)
    cells[(6, 3)] = cactus(31)
    cells[(7, 3)] = boulder(32, (92, 92, 104), (66, 66, 76), (124, 124, 138))

    cells[(0, 4)] = boulder(33, (38, 28, 44), (24, 18, 30), (76, 58, 92), obsidian=True)
    cells[(1, 4)] = chasm(34)
    cells[(2, 4)] = lily(35)
    cells[(3, 4)] = flower_decor(36, [(226, 186, 80), (216, 116, 150), (150, 160, 226)])
    cells[(4, 4)] = tuft(37, (58, 102, 56), (118, 166, 92))
    cells[(5, 4)] = bones(38)
    cells[(6, 4)] = reeds(39)
    cells[(7, 4)] = ember(40)

    cells[(0, 5)] = brickwall(41)
    cells[(1, 5)] = dungeonwall(42)
    cells[(2, 5)] = pillar(43)
    cells[(3, 5)] = bridge(44)
    cells[(4, 5)] = stairs(45)
    cells[(5, 5)] = platform(46, (74, 124, 63), (94, 76, 52), grass=True)
    cells[(6, 5)] = platform(47, (150, 144, 132), (104, 100, 94))
    cells[(7, 5)] = altar_tile(48)

    cells[(0, 6)] = obelisk(49)
    cells[(1, 6)] = statue(50)
    cells[(2, 6)] = torch(51)
    cells[(3, 6)] = chest(52)
    cells[(4, 6)] = barrel(53)
    cells[(5, 6)] = lantern(54)
    cells[(6, 6)] = portal(55)
    cells[(7, 6)] = waystone(56)

    cells[(0, 7)] = spark(57, (255, 214, 120))
    cells[(1, 7)] = spark(58, (255, 140, 80))
    cells[(2, 7)] = spark(59, (200, 236, 255))
    cells[(3, 7)] = spark(60, (150, 226, 130))
    cells[(4, 7)] = spark(61, (220, 190, 255))
    cells[(5, 7)] = spark(62, (255, 236, 190))
    cells[(6, 7)] = spark(63, (180, 200, 255))
    cells[(7, 7)] = Image.new('RGBA', (TS, TS), (0, 0, 0, 0))

    for (col, row), img in cells.items():
        sheet.paste(img, (col * TS, row * TS), img)

    os.makedirs(os.path.join(os.path.dirname(__file__), '..', 'assets'), exist_ok=True)
    out = os.path.join(os.path.dirname(__file__), '..', 'assets', 'tiles.png')
    sheet.save(out, optimize=True)
    print(out, os.path.getsize(out), 'bytes')


if __name__ == '__main__':
    build()
