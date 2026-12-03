# ECLIPSE — art & audio assets

Art is generated and committed by `.github/workflows/assets.yml` (script:
`tools/fetch_art.py`). The hero-select screen picks it up automatically:

| Asset | Used by |
| --- | --- |
| `assets/characters/<class>/portrait.webp` | class-card artwork (288×384) |
| `assets/ui_frames/frame_gold.webp` | gilded frame around the focused hero |
| `assets/ui_frames/frame_cap_top.webp` | emerald cap on the info panel |
| `assets/ui_frames/frame_cap_bottom.webp` | amethyst cap on the info panel |

Adding or replacing art: drop the file at the same path (transparent PNG or
WebP — a photo-style JPG works too if you update `portrait.webp` in place) and
reload. `src/hs-frame.js` and `src/hero-select.js` degrade gracefully when a
file is missing, so the screen still works with the built-in vector figures.

## Regenerating from source art

```bash
python3 tools/fetch_art.py    # downloads, cuts the white background off the frame, writes WebP
```

Or run the workflow manually: Actions → art-assets → Run workflow.

## Folder layout

```
assets/
  characters/<class>/portrait.webp    full-body class art
  ui_frames/frame_gold.webp            the gilded card frame (transparent centre)
  ui_frames/frame_cap_*.webp           gem ornaments for panel borders
  backgrounds/  class_icons/  ability_icons/
  ui_buttons/   borders/      magical_effects/  particles/  fonts/  sounds/
```

## Prompt style

Painted anime-fantasy character art: full body, dark fantasy, midnight black and
deep purple palette, antique gold trim, violet rim light, dramatic lighting,
centred composition, no text and no UI inside the artwork.

## Audio

`assets/sounds/` is optional; the screen uses the game's built-in synth
(`src/audio.js`: `toggle`, `swing`, `nomana`, `levelup`).
