# Asset Catalog and Acquisition Plan

## 1. Current state (honest)

**No third-party art, music or sound has been downloaded or imported yet.**
Milestone 0 ships zero binary assets: the menu and probe scene use Godot's built-in
default theme and flat `ColorRect` placeholders. Nothing in this repository claims
an asset it does not contain (rule: never claim a download that did not happen).

The only non-code file is `icon.svg`, drawn in-repo for this project.

## 2. Licence register (must be filled before any asset is committed)

| Asset | Source URL | Creator | Licence | Commercial | Attributed | Import settings |
| --- | --- | --- | --- | --- | --- | --- |
| _(none yet)_ | | | | | | |

Policy: an asset is committed only after its licence text is read and the licence
permits commercial use and modification. CC0 / CC-BY / OGA-BY are acceptable;
CC-BY-NC and "free for personal use" are not. Attribution text goes into
`documentation/CREDITS.md` and the in-game credits screen.

## 3. Art direction specification

| Property | Decision |
| --- | --- |
| Native resolution | 480×270 internal, integer-scaled to 1920×1080 |
| Tile size | 16×16 px terrain, 32×32 props |
| Character frame | 48×64 px, feet-anchored |
| Boss frame | up to 192×192 px |
| Palette | 32-colour base per biome, shared ramps |
| Perspective | flat side view, no isometric rotation |
| Animation | 10 fps idle/walk, 15 fps attacks, 24 fps effects |
| Import filter | nearest (project default already set to nearest) |

Any pack outside these numbers needs a written scaling plan (integer scale or
redraw), never a careless stretch.

## 4. Sourcing plan by category

| Category | Preferred source type | Notes |
| --- | --- | --- |
| Terrain tilesets (7 biomes) | CC0 packs (Kenney, OpenGameArt CC0) | must include autotile-compatible 16px sets |
| Characters (11 classes) | commissioned or CC0 base + per-class edits | one skeleton, per-class silhouette |
| Enemies (~40) | CC0/CC-BY packs, recoloured per biome | shared rig, distinct silhouettes |
| Bosses (9) | commissioned | bespoke; cannot be assembled from enemy parts |
| UI frames and icons | CC0 (Kenney UI packs) | gold-on-charcoal restyle is in-engine |
| VFX | in-engine particles (GPUParticles2D) | no sprite dependency |
| Music (8 themes) | CC-BY or commissioned | biome loops, 60–90 s |
| SFX | CC0 (freesound CC0, Kenney audio) | weapon, magic, UI, footsteps |

## 5. Verified-source protocol

1. Open the source page and read the licence statement.
2. Confirm the download actually contains the promised files.
3. Record tile size, frame size, transparency and animation state.
4. Record the exact URL and licence in the register above.
5. Only then import, and commit the licence text alongside the asset.

If a category cannot be filled from a legitimate free source, the deliverable is a
written **generation brief** (below), not an invented URL and not a scraped image.

## 6. Original asset generation briefs (pending categories)

**Boss — Corrupted Forest Guardian.** 192×192, 4 phases of animation, bark armour
split by green light, antlers fused with shrine stone, one arm a root mass. Palette:
moss #4a5d3a, bark #2e2318, corruption #7fe08a, ember #d8b45a.

**Boss — Nexus.** 192×192, humanoid silhouette made of negative space, gold seams,
no visible face. Reads as calm, not monstrous.

**UI frame set.** 9-slice, 24 px border, charcoal #101018 fill, gold #d8b45a border,
violet #7a5cc4 focus glow.

## 7. Integration rules

- Assets live under `godot/assets/<category>/<name>`; no loose files at project root.
- Every animated character uses one `AnimationTree` contract (`idle`, `walk`,
  `attack_1..3`, `hurt`, `die`) so class swaps need no scene edits.
- Placeholder policy: if art is missing, the scene uses a labelled flat-colour
  proxy and the gap is listed in `TEST_REPORT.md` — never a broken texture path.
