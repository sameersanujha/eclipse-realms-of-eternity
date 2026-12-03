# ECLIPSE — art & audio assets

This folder holds optional media for the game. Everything the hero-select screen
needs today is drawn as vector art in `src/hs-art.js` + `src/hs-style.js`, so the
repo needs no binary files to look finished.

## How painted art plugs in

Drop a transparent PNG at the path below and the class screen picks it up
automatically (vector figure stays as the fallback and is covered by the photo):

```
src/hs-art.js  ->  assets/characters/<class-id>/portrait.png
```

| Class | Path |
| --- | --- |
| Mage | `assets/characters/mage/portrait.png` |
| Druid | `assets/characters/druid/portrait.png` |
| Soldier | `assets/characters/soldier/portrait.png` |
| Skeleton | `assets/characters/skeleton/portrait.png` |
| Necromancer | `assets/characters/necromancer/portrait.png` |
| Demon | `assets/characters/demon/portrait.png` |
| Spearman | `assets/characters/spearman/portrait.png` |
| Archer | `assets/characters/archer/portrait.png` |
| Healer | `assets/characters/healer/portrait.png` |
| Assassin | `assets/characters/assassin/portrait.png` |
| Paladin | `assets/characters/paladin/portrait.png` |
| Warlock | `assets/characters/warlock/portrait.png` |
| Monk | `assets/characters/monk/portrait.png` |
| Immortal | `assets/characters/immortal/portrait.png` |

Recommended: 1024×1536 PNG, transparent, full body head-to-toe, character
centred with ~8% margin, facing the viewer at a 3/4 angle, rim-lit.

## Folder layout

```
assets/
  characters/<class-id>/portrait.png   full-body class art
  backgrounds/class_select.png         optional painted backdrop (1600×900+)
  class_icons/<class-id>.png           circular class emblems (96×96)
  ability_icons/<ability-id>.png       ability glyphs (96×96, transparent)
  ui_frames/                           9-slice card / panel frames
  ui_buttons/                          9-slice button frames
  borders/                             ornamental corner pieces
  magical_effects/                     aura / burst overlays
  particles/                           particle sprites
  fonts/                               optional display typefaces
  sounds/                              ui_hover, ui_select, ui_claim, ui_unlock
```

## Image prompts (style lock)

Shared prefix: *“Anime fantasy MMORPG character concept art, full body, dark
fantasy, midnight black and deep purple palette, antique gold trim, violet
magical rim light, painterly shading, transparent background, no text, no UI, no
watermark, centred composition.”*

| Class | Prompt core |
| --- | --- |
| Mage | Blue-robed arcane mage, floating spell circles, crystal staff, hooded silhouette. |
| Druid | Green nature warden, leaf-woven armour, vine staff, drifting spores. |
| Soldier | Heavy silver plate, tower shield and broadsword, battle-worn. |
| Skeleton | Armoured skeleton revenant, ancient halberd, pale ghost-fire aura. |
| Necromancer | Black-violet robes, skull ornaments, scythe, floating soul wisps. |
| Demon | Red-black infernal armour, curved horns, greatsword, embers. |
| Spearman | Agile warrior in layered steel, long spear, coiled stance. |
| Archer | Ranger leathers, recurve bow of living wood, quiver, feathers. |
| Healer | White-gold vestments, halo circlet, radiant staff, light motes. |
| Assassin | Dark wrapped leathers, twin daggers, crimson smoke, hidden face. |
| Paladin | Gilded plate, sun-crest shield, longsword, dawn glow. |
| Warlock | Violet pact robes, floating void orb, cracked halo. |
| Monk | Bare-chested martial artist, sash, wraps, amber chi glow. |
| Immortal | Divine gold armour, crown, celestial rings, cosmic wings, blinding gold aura. |

## Audio

`assets/sounds/` is optional; the screen currently uses the game's built-in
synth (`src/audio.js`: `toggle`, `swing`, `nomana`, `levelup`). Drop
`ui_hover.ogg`, `ui_select.ogg`, `ui_claim.ogg`, `ui_unlock.ogg` there if you
want recorded stingers — they are not required for the interface to work.
