# Risks, Dependencies and Conflicts

## 1. Decisions needed from the user

| # | Issue | Impact | Default taken until answered |
| --- | --- | --- | --- |
| **C-01** | This brief requires Godot 4.x; the ECLIPSE build already shipped in this repo is a browser/JS game. | Two codebases for one title; work can diverge. | The Godot project is additive, under `godot/`. The browser build at repo root is untouched and still live. **Recommendation:** declare Godot the 1.0 target and keep the browser build as a playable demo; delete it only if you want the repo to be Godot-only. |
| **C-02** | "Immortal = exactly 3× Soldier" applied to ratio stats (SPD, CRIT, EVA, ACC). | ×3 SPD is unplayable; ×3 CRIT DMG exceeds the 350 % cap. | Tripling applies to flat stats only; ratios keep the Soldier baseline. Enforced and tested. **Recommendation:** accept, or switch ratios to ×1.5 in one data value. |
| **C-06** | Immortal unlock requires finishing the story, but classes are chosen at New Game and cannot be changed. | The unlock would be unusable in the run that earns it. | Unlock is account-wide; Immortal is selectable in a new profile / NG+. **Recommendation:** accept. |
| **C-07** | Brief says "ten normal classes" then lists nine and adds Assassin. | Ambiguity only. | Ten normal (Mage…Assassin) + Immortal = 11, as the data does. |
| **C-08** | Existing browser build advertises "Thirteen mortal classes". | Marketing text vs. Godot data. | Godot follows this brief (11). Browser text is unchanged until C-01 is settled. |

## 2. Technical risks

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Scope (40 locations, 11 classes, 9 bosses) exceeds one development pass | High | Unfinished game | Milestone gates, vertical-slice-first ordering (M7 before M9) |
| No art/audio assets exist yet | Certain | Playable-but-ugly build | Flat-colour proxies now, licensed packs at M7/M9, generation briefs recorded |
| Godot version drift (4.7 → 4.8) | Medium | API breakage | Pin engine version in README; CI runs the pinned binary |
| Side-scrolling camera + wall-jump + ladders is the hardest platformer work | Medium | Movement feel misses | M2 gets its own test suite and tuning pass before any combat |
| Bosses built as high-HP enemies | Medium | Quality failure vs brief | Phase-resource framework enforced in `boss_base`; review gate at M8 |
| Save corruption across versions | Medium | Lost progress | Versioned schema, atomic writes, backups, round-trip tests |
| Data drift between JSON and docs | High over time | Confusing numbers | Docs say "JSON wins"; tests assert the design table's key values |

## 3. Dependencies

| Dependency | Version | Purpose | Licence |
| --- | --- | --- | --- |
| Godot Engine | 4.7.2 stable | runtime/editor | MIT |
| _(no third-party libraries yet)_ | | | |

Rule: no addon is added without a row in this table and a note in CHANGELOG.md.

## 4. Environment notes

- Godot is verified headless in Linux CI (`--headless --quit-after`), which is how
  every milestone's automated checks run here.
- Windows export templates are required for M12; they are not installed in this
  environment yet, so an exported .exe cannot be claimed before they are.
- Audio playback, font rendering and GPU particle behaviour cannot be verified
  headless; those checks are marked "manual" in TEST_REPORT.md until a windowed run
  is available.

## 5. Assumption defaults (no answer needed unless you disagree)

1. Single-player only.
2. Save data in `user://`, three manual slots.
3. English only at 1.0, all strings in `data/text/` for later localisation.
4. Difficulty is a multiplier set, not separate enemy tables.
5. The prologue (Chapter 1) is the vertical slice target before biome expansion.
