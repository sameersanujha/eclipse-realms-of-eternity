"""Fetch the generated art, cut the white background off the UI frame and write
optimised WebP files into assets/. Run by .github/workflows/assets.yml so the
binaries land in the repo without anyone pasting base64 into a chat."""

import io
import os
import urllib.request

from PIL import Image, ImageFilter

BASE = "https://www.codebuff.com/api/v1/generate-image/{}.jpg"

PORTRAITS = {
    "mage": "2bffb1dd-700e-40ae-ae0c-5e37b81441b1",
    "druid": "c7ea214c-5e55-4c28-91f3-44078377c32e",
    "soldier": "9a65062f-5705-4303-9a81-3975dfdc8e2d",
    "skeleton": "173e3d41-808d-47da-97f5-d108757ba206",
    "necromancer": "6122e9df-9255-44cd-a1e0-8f965d3215af",
    "demon": "3ce3d461-1a0f-43f0-8cce-88d7771ce004",
    "spearman": "a01ef045-2304-46d1-b69c-8d3604d6d6e0",
    "archer": "e7bfdb00-1c05-4177-9c6c-3a11af736c43",
    "healer": "63255153-a3a0-4781-9f0f-81e1096e5aaf",
    "assassin": "89126afb-bb73-44df-a93d-8d1528c0b29f",
    "paladin": "f470ef7c-632e-4b22-8792-c35f6ad80228",
    "warlock": "e9aebb34-58fe-432d-8e02-eebef92e502c",
    "monk": "64539a30-5420-49e5-a384-72c7e5e5a306",
    "immortal": "c2b5c7af-750a-4199-abe1-a9ac9828bfad",
}

FRAME = "2fe066ca-6dce-4611-9c14-4346b640359e"


def fetch(uid):
    req = urllib.request.Request(BASE.format(uid), headers={"User-Agent": "eclipse-assets"})
    with urllib.request.urlopen(req, timeout=60) as resp:
        return Image.open(io.BytesIO(resp.read())).convert("RGB")


def write_webp(image, path, quality=62):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    image.save(path, "WEBP", quality=quality, method=6)
    print(path, image.size, os.path.getsize(path), "bytes")


def cut_out_white(image):
    """Knock the flat white studio background out of the frame artwork."""
    width, height = image.size
    alpha = Image.new("L", (width, height), 255)
    src = image.load()
    dst = alpha.load()
    for y in range(height):
        for x in range(width):
            r, g, b = src[x, y]
            if min(r, g, b) > 236 and (max(r, g, b) - min(r, g, b)) < 18:
                dst[x, y] = 0
    out = image.convert("RGBA")
    out.putalpha(alpha.filter(ImageFilter.GaussianBlur(1.2)))
    return out.crop(out.getchannel("A").getbbox())


def main():
    for name, uid in PORTRAITS.items():
        art = fetch(uid).resize((288, 384), Image.LANCZOS)
        write_webp(art, f"assets/characters/{name}/portrait.webp", quality=50)

    frame = cut_out_white(fetch(FRAME))
    scale = 720 / max(frame.size)
    frame = frame.resize((round(frame.size[0] * scale), round(frame.size[1] * scale)), Image.LANCZOS)
    write_webp(frame, "assets/ui_frames/frame_gold.webp", quality=82)

    w, h = frame.size
    # gem caps: the top ornament and the bottom ornament of the same frame
    top = frame.crop((round(w * 0.22), 0, round(w * 0.78), round(h * 0.20)))
    bottom = frame.crop((round(w * 0.22), round(h * 0.80), round(w * 0.78), h))
    write_webp(top, "assets/ui_frames/frame_cap_top.webp", quality=86)
    write_webp(bottom, "assets/ui_frames/frame_cap_bottom.webp", quality=86)


if __name__ == "__main__":
    main()
