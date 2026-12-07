# Combat Design

## 1. Feel targets

| Metric | Target |
| --- | --- |
| Input to first active frame | ≤ 3 frames at 60 fps |
| Attack cancel window | 180–260 ms after the active frame |
| Hitstop | 40–90 ms, scaled by damage tier |
| Dodge i-frames | 180 ms, 90 ms at Eclipse difficulty |
| Enemy telegraph | ≥ 350 ms before the active frame |
| Boss attack variety | ≥ 4 patterns per phase |

## 2. Damage pipeline (single implementation, `scripts/combat/damage.gd`, M4)

```
raw        = weapon_damage + skill_power * scaling_stat
mitigated  = raw * (100 / (100 + defence * def_effectiveness))
typed      = mitigated * (1 - resistance[element] / 100)
modified   = typed * attacker_modifiers * target_modifiers
critical   = modified * (crit_dmg / 100)      // only if roll < crit chance
final      = max(1, floor(critical)) - flat_reduction
```

Rules:

- Deterministic given an injected RNG seed — combat is testable (`RollService`).
- Damage-over-time uses the same function with `def_effectiveness = 0.5`.
- Armour penetration subtracts from the target's defence before mitigation.
- Every modifier is a named entry so the debug overlay can print a breakdown.

## 3. Elements and schools

Physical, Fire, Frost, Nature, Death, Light, Chaos, Void. Each enemy declares
resistances (-50 to +100). Element interactions:

| Pair | Interaction |
| --- | --- |
| Frost then Fire | Shatter: +25 % damage, removes Frozen |
| Poison then Fire | Ignites: converts remaining poison ticks into burn |
| Light vs. Undead | +40 % damage, healing reduced 50 % |
| Void vs. Shielded | Ignores barriers |
| Nature vs. Construct | -20 % damage |

## 4. Status effects

Burning, Poison, Frozen, Bleeding, Cursed, Stunned, Weakened, Silenced,
Regeneration, Shielded. Each is a `StatusEffect` resource: id, duration, stacks,
tick interval, modifiers, element, visuals, and whether it stacks additively or
refreshes. Crowd-control diminishing returns: second application 60 %, third 30 %,
fourth immune for 6 s.

## 5. Melee and ranged systems

- Melee: 3-hit light chain, heavy finisher, charged attack, air chain, ground
  finisher. Hitboxes are Area2D children toggled on active frames, never
  procedural overlap tests in `_process`.
- Ranged: projectile scene with behaviour resource (straight, piercing, homing,
  explosive, arcing). Projectiles are pooled per behaviour.
- Every attack declares frame data: startup, active, recovery, cancel window,
  hitstop, knockback vector, i-frames.

## 6. Blocking, parrying, dodging

Blocking reduces damage by shield value and drains stamina; parry is a 140 ms
window at the start of a block that negates damage and opens a riposte; dodge has
directional i-frames with a 350 ms cooldown, extended by the Evasion stat.

## 7. Enemy readability contract

Every attack must communicate through at least two channels: animation pose,
colour flash, sound cue, or ground indicator. Unblockable attacks use a red
indicator and a distinct sound. No enemy may attack from off-screen without a
pre-attack cue.

## 8. Boss framework

`BossController` (M8) with phase resources:

```
BossPhase: id, hp_threshold, attack_pool[], arena_hazards[], transition_cutscene,
           resistances, enrage_timer
```

Bosses are never "high health enemies": each phase changes the arena, the attack
vocabulary or the player's available footing. Death sequence always resolves the
boss's quest flags before loot.

## 9. Class combat identities

| Class | Primary verb | Trade-off |
| --- | --- | --- |
| Mage | Detonate | Casting locks movement |
| Druid | Sustain and shape | Slow ramp |
| Soldier | Hold the line | Low mobility |
| Skeleton | Gamble on crits | Unreliable burst |
| Necromancer | Prepare the field | Weak until set up |
| Demon | Press forward | No defensive tools |
| Spearman | Control distance | Punished up close |
| Archer | Reposition and fire | Fragile in melee |
| Healer | Prevent damage | Low personal damage |
| Assassin | Delete one target | Poor sustained fights |
| Immortal | Rewrite the rules | Locked, no early flexibility |

## 10. Balancing hooks

All damage constants live in data (`data/combat/`), never inline in scenes. The
Test report must include a DPS table per class at levels 1, 10, 20, 40, 70 before
any balance pass is declared complete.
