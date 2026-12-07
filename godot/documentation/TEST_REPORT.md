# Test Report — Milestone 0

Date: 2026-12-07
Engine: Godot 4.7.2.stable.official (`ed1daf0bf`), headless, Linux x86_64.
Project path: `godot/`

## 1. Commands executed and results

| # | Command | Result |
| --- | --- | --- |
| 1 | `godot --headless --path godot --import` | Completed. No script parse errors, no GDScript warnings escalated. |
| 2 | `godot --headless --path godot res://tests/tests.tscn` | **92 passed, 0 failed**, exit 0. |
| 3 | `godot --headless --path godot res://tests/smoke_flow.tscn` | **PASS** — "11 classes loaded, validated"; New Game reached `m0_sandbox.tscn` with an active soldier profile. Exit 0. |
| 4 | `godot --headless --path godot --quit-after 120` | Main menu ran 120 frames, no errors, exit 0. |
| 5 | `godot --headless --path godot res://scenes/core/m0_sandbox.tscn --quit-after 120` | Probe scene ran 120 frames, no errors, exit 0. |

## 2. What the assertions actually cover

- Data registry loads and reports zero errors.
- Eleven classes exist with the expected ids.
- Design baseline spot-checks: Soldier 150 HP / 20 DEF, Demon 180 HP, Healer 170 MP.
- Every class declares three skill branches and a passive id.
- Immortal flat statistics equal Soldier × 3 for all six fields; Immortal is locked.
- Growth applies per level (Mage HP 85 → 148 at level 10).
- Equipment bonuses add correctly and **unequipping restores the exact base values**
  for every stat.
- The class template dictionary is not mutated by the pipeline.
- Attribute points produce the documented secondary stats (5 VIT = +40 HP).
- Ratio caps clamp (crit 75, evasion 60).
- XP curve is strictly increasing across levels 1–70; cap and points-per-level are 70 and 5.
- Locked and unknown classes are rejected by `GameState.new_profile`.
- Save schema declares the fields the save system will persist; version is 1.
- Scene contracts: menu, probe, class data file exist; input actions registered.

## 3. Verifications NOT performed (honest gaps)

| Item | Why | When it will be checked |
| --- | --- | --- |
| Windowed rendering, fonts, layout at 720p/1080p | Headless environment has no display | Manual check, first windowed run |
| Audio playback | No assets, no audio device | M11 |
| Mouse and gamepad input | Headless cannot inject device events | M2 |
| Platformer feel (coyote time, jump buffer by hand) | Requires human play | M2 manual checklist |
| Windows export | Export templates not installed here | M12 (blocked until templates available) |
| Any art or animation | No assets exist yet | M7+ |

The probe scene's player physics is exercised by the engine but not asserted; its
constants are placeholders for M2, so asserting them now would test the wrong thing.

## 4. Known non-issues observed in logs

- `libfontconfig.so.1: cannot open shared object file` — harmless in headless mode
  on this container; no text rendering is required for these tests.
- Two `ERROR: GameState.new_profile:` lines — intentional negative-path assertions
  in `_test_profile_rules`.

## 5. Verdict

Milestone 0 meets its acceptance criteria for everything that can be verified in a
headless environment. The build is runnable, the data is validated, the only
interactive flow works, and the gaps above are explicit rather than claimed as
passes.
