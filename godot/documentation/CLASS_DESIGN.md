# Class Design — eleven classes

Source of truth for numbers is `data/classes/classes.json`. This document explains
the intent behind them; if the two disagree, the JSON wins and this file is a bug.

## 1. Baseline (level 1)

| Class | HP | ATK | DEF | MP | MATK | LCK | Role | Difficulty |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Mage | 85 | 18 | 5 | 150 | 35 | 12 | Ranged arcane | Medium |
| Druid | 120 | 13 | 12 | 110 | 25 | 15 | Nature hybrid | Medium |
| Soldier | 150 | 20 | 20 | 40 | 5 | 8 | Frontline defender | Low |
| Skeleton | 100 | 17 | 10 | 60 | 10 | 18 | Critical striker | Medium |
| Necromancer | 95 | 16 | 8 | 160 | 30 | 20 | Summoner | High |
| Demon | 180 | 25 | 15 | 80 | 15 | 10 | Aggressive bruiser | Medium |
| Spearman | 135 | 23 | 15 | 55 | 5 | 11 | Spacing specialist | Medium |
| Archer | 105 | 22 | 8 | 70 | 12 | 16 | Ranged precision | Low |
| Healer | 110 | 10 | 10 | 170 | 28 | 14 | Support caster | High |
| Assassin | 95 | 24 | 7 | 65 | 10 | 20 | Burst melee | High |
| **Immortal** | **450** | **60** | **60** | **120** | **15** | **24** | Secret legendary | Secret |

## 2. Secondary statistics (level 1)

Summed additively across layers and clamped by `StatsService.RATIO_CAPS`.

| Class | SPD | CRIT % | CRIT DMG % | STA | ACC | EVA | RES | ARM PEN | HEAL | CAST |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Mage | 0.95 | 5 | 150 | 80 | 95 | 8 | 15 | 5 | 100 | 115 |
| Druid | 1.00 | 6 | 150 | 110 | 95 | 10 | 20 | 10 | 130 | 105 |
| Soldier | 1.00 | 5 | 150 | 140 | 95 | 5 | 12 | 15 | 100 | 100 |
| Skeleton | 1.00 | 14 | 165 | 110 | 100 | 8 | 10 | 12 | 70 | 100 |
| Necromancer | 0.97 | 7 | 155 | 90 | 98 | 8 | 18 | 8 | 90 | 110 |
| Demon | 1.05 | 8 | 170 | 150 | 95 | 7 | 15 | 18 | 80 | 100 |
| Spearman | 1.00 | 7 | 155 | 130 | 98 | 6 | 12 | 22 | 100 | 100 |
| Archer | 1.08 | 12 | 160 | 120 | 105 | 12 | 8 | 14 | 90 | 105 |
| Healer | 0.98 | 5 | 150 | 90 | 96 | 8 | 25 | 4 | 160 | 112 |
| Assassin | 1.12 | 16 | 185 | 115 | 100 | 15 | 8 | 20 | 85 | 105 |
| Immortal | 1.00 | 5 | 150 | 140 | 95 | 5 | 12 | 15 | 100 | 100 |

SPD is a movement multiplier; the rest are percentages except STA.

## 3. Progression

- Five attribute points per level, 70 levels, 345 points total.
- Attribute scaling (`StatsService.ATTRIBUTE_SCALING`): STR +2 ATK; VIT +8 HP,
  +1 DEF; INT +2 MATK, +5 MP; AGI +1.5 ACC, +0.5 EVA; LCK +0.4 CRIT, +1 LCK.
- Milestone unlocks: 5 passive upgrade, 10 new active, 15 specialization,
  20 ultimate, 30 advanced skill, 40 legendary ability, 50 endgame specialization.

## 4. Skill trees (three branches per class)

| Class | Branch A | Branch B | Branch C |
| --- | --- | --- | --- |
| Mage | Arcane Destruction | Elemental Mastery | Spell Manipulation |
| Druid | Nature Guardian | Wild Transformation | Restoration |
| Soldier | Shield Mastery | Weapon Mastery | Battle Commander |
| Skeleton | Bone Mastery | Critical Fortune | Undying Resilience |
| Necromancer | Summoning | Soul Drain | Curse Mastery |
| Demon | Infernal Rage | Fire Destruction | Blood Power |
| Spearman | Piercing Mastery | Defensive Formation | Battlefield Control |
| Archer | Precision | Traps | Rapid Fire |
| Healer | Holy Restoration | Divine Protection | Radiant Judgment |
| Assassin | Shadow Arts | Lethal Precision | Poison Mastery |
| Immortal | Eternal Power | Reality Manipulation | Divine Ascension |

Each branch: 6 nodes, one active skill at the end, prerequisites form a single
chain plus one optional cross-link into the neighbouring branch at tier 4.

## 5. The Immortal — conflict C-02 and its resolution

The brief requires every Immortal statistic to be **exactly three times** the
Soldier's, including the "additional baseline statistics when they are defined".

Flat statistics work: HP 450, ATK 60, DEF 60, MP 120, MATK 15, LCK 24, STA 420.

Ratio statistics do not. Tripling SPD gives a character three times the movement
speed of every other class (unplayable), tripling CRIT gives 15 % (fine) but
tripling CRIT DMG gives 450 % (beyond the 350 % cap), and tripling EVA gives 15 %
(fine) while tripling ACC gives 285 % (meaningless).

**Resolution (implemented and enforced by `DataRegistry._validate_class_stats`):**
the tripling rule applies to flat statistics only; ratio statistics keep the
Soldier baseline. If the intent is instead "Immortal is superhuman in every axis",
the clean alternative is a ×1.5 multiplier on ratio statistics — one line in
`classes.json`, no code change. This needs a design decision, not a silent tweak.

## 6. Immortal unlock — conflict C-06

Requirements: main story complete, seven Seal Fragments, Eternal Guardian defeated,
and the Mark's origin discovered. But class selection happens at New Game, and the
brief forbids changing class after creation.

**Resolution:** the unlock is account-wide (stored in a separate unlock file, not in
the character save). An unlocked Immortal is selectable in a new profile and in New
Game Plus; an existing character cannot switch. This satisfies both rules without
adding an unrequested class-change system.
