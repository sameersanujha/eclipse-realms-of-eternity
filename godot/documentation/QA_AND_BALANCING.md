# QA and Balancing Plan

## 1. Test layers

| Layer | Tool | Runs |
| --- | --- | --- |
| Data validation | `DataRegistry` at boot | every launch |
| Unit assertions | `res://tests/tests.tscn` (headless) | every milestone |
| Flow integration | `res://tests/smoke_flow.tscn` (headless) | every milestone |
| Boot smoke | `--headless --quit-after 120` | every commit |
| Deterministic combat | seeded RNG tests (M4+) | every combat change |
| Save round-trip | encode → write → read → compare (M11) | every save change |
| Manual visual/audio | windowed run | each milestone report |

Command reference:

```bash
godot --headless --path godot --import
godot --headless --path godot res://tests/tests.tscn
godot --headless --path godot res://tests/smoke_flow.tscn
godot --headless --path godot --quit-after 120
```

## 2. Milestone 0 results

- Unit assertions: **92 passed, 0 failed**, exit code 0.
- Flow test: menu diagnostics read "Data: 11 classes loaded, validated." and
  New Game reached `res://scenes/core/m0_sandbox.tscn` with an active soldier
  profile — PASS.
- Boot: main menu and probe scene both ran 120 frames headless with no errors.
- Two `push_error` lines appear during the run; they are the negative-path tests
  (locked Immortal, unknown class) and are expected.

Not tested at M0: any visual appearance, audio, mouse interaction, gamepad input,
windowed behaviour. Those are manual checks for later milestones.

## 3. Coverage matrix (grows per milestone)

| System | Automated | Manual | Status |
| --- | --- | --- | --- |
| Class data + validation | yes | — | done (M0) |
| Stat layers | yes | — | done (M0) |
| XP curve monotonicity | yes | — | done (M0) |
| Menu → profile → scene | yes | — | done (M0) |
| Movement feel (coyote, buffer) | M2 | yes | pending |
| Combat damage table | M4 | yes | pending |
| Inventory round-trip | M5 | yes | pending |
| Quest lifecycle | M6 | yes | pending |
| Boss phases | M8 | yes | pending |
| Save/load across scenes | M11 | yes | pending |
| Windows export | M12 | yes | blocked (no templates here) |

## 4. Balancing method

1. Define target time-to-kill (TTK) bands per enemy tier at the intended level:
   trash 2–4 s, elite 8–12 s, boss phase 45–70 s.
2. Compute DPS from the same formula the game uses (`damage.gd`), never from
   intuition, and table it for every class at levels 1/10/20/40/70.
3. Adjust in this order: enemy HP → enemy damage → player cooldowns → player base
   stats. Base stats move last because they cascade through every system.
4. Verify with a scripted "dummy boss" encounter: 60 s of ideal rotation, report
   damage dealt, damage taken, resources spent.

## 5. Balance guardrails (encoded as tests where possible)

- No class may exceed 1.6× the median DPS at its intended range band.
- No class may fall below 0.6× the median sustain (effective HP per minute).
- Immortal is exempt from PvE parity but must not trivialise bosses in under 30 s.
- Every weapon tier upgrade must be worth 8–14 % damage, not more.
- Gold income per hour must not exceed 1.5× the cost of the tier's best item.

## 6. Definition of done for a milestone

Code + data + tests that pass + documentation updated + CHANGELOG entry + an honest
report listing what was not verified. A milestone with red tests is not done,
regardless of how much content it added.
