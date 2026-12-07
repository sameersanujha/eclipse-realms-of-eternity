class_name StatsService
extends RefCounted
## Statistic pipeline.
##
## Layers, in order (each layer is a dictionary of additive flat stats):
##   1. base          class template at level 1          (read-only)
##   2. growth        base + growth * (level - 1)        (read-only result)
##   3. attributes    points spent on STR/VIT/INT/AGI/LCK
##   4. equipment     weapon / armour / accessory bonuses
##   5. passives      permanent class passives
##   6. buffs         temporary positive effects
##   7. debuffs       temporary negative effects
##
## Rules enforced here:
## - Base values are never mutated; equipment bonuses are never folded into them.
## - Removing a layer restores the exact previous result (tested headlessly).
## - Percent-style stats (crit, acc, eva, res) are summed and clamped, never
##   multiplied by the tripling rule used for flat Immortal statistics.

## Hard caps for ratio statistics, applied after all layers.
const RATIO_CAPS: Dictionary = {
	"crit": 75.0,        # percent
	"crit_dmg": 350.0,   # percent
	"acc": 200.0,
	"eva": 60.0,
	"res": 75.0,
	"arm_pen": 80.0,
	"cast_speed": 200.0,
	"heal": 300.0,
}

## Attribute -> flat statistic contribution per point. Configurable design data.
const ATTRIBUTE_SCALING: Dictionary = {
	"strength": {"atk": 2.0},
	"vitality": {"hp": 8.0, "def": 1.0},
	"intelligence": {"matk": 2.0, "mp": 5.0},
	"agility": {"acc": 1.5, "eva": 0.5},
	"luck": {"crit": 0.4, "lck": 1.0},
}


## Level 1 base values from the class entry. The returned dictionary is a copy.
static func base_stats_for(entry: Dictionary, _level: int = 1) -> Dictionary:
	var out: Dictionary = {}
	for key in (entry.get("base", {}) as Dictionary):
		out[key] = float(entry["base"][key])
	for key in (entry.get("secondary", {}) as Dictionary):
		out[key] = float(entry["secondary"][key])
	return out


## Base plus per-level growth. Growth is applied to flat statistics only;
## ratio statistics scale through attributes, equipment and passives.
static func grown_stats_for(entry: Dictionary, level: int) -> Dictionary:
	var out: Dictionary = base_stats_for(entry, level)
	var clamped_level: int = maxi(1, level)
	var growth: Dictionary = entry.get("growth", {})
	for key in growth:
		if out.has(key):
			out[key] = float(out[key]) + float(growth[key]) * float(clamped_level - 1)
	return out


## Flat additive bonus produced by spent attribute points.
static func attribute_bonus(attributes: Dictionary) -> Dictionary:
	var out: Dictionary = {}
	for attribute in attributes:
		var scaling: Dictionary = ATTRIBUTE_SCALING.get(attribute, {})
		var points: float = float(attributes[attribute])
		for stat in scaling:
			out[stat] = float(out.get(stat, 0.0)) + float(scaling[stat]) * points
	return out


## Sums additive layers in the documented order. Inputs are never modified.
static func combine_layers(layers: Array) -> Dictionary:
	var out: Dictionary = {}
	for layer in layers:
		if not layer is Dictionary:
			continue
		for key in (layer as Dictionary):
			out[key] = float(out.get(key, 0.0)) + float(layer[key])
	return out


## Full pipeline: base -> growth -> attributes -> extra layers -> caps.
## `extra_layers` must be supplied in the documented order and is validated.
static func compute(entry: Dictionary, level: int, attributes: Dictionary = {},
		extra_layers: Array = []) -> Dictionary:
	var flat: Dictionary = grown_stats_for(entry, level)
	var total: Dictionary = combine_layers([flat, attribute_bonus(attributes)])
	total = combine_layers([total, combine_layers(extra_layers)])
	return _clamp_ratios(total)


## The same pipeline for a saved character, where layers come from systems that
## do not exist yet (equipment, passives, buffs). Kept explicit so callers cannot
## accidentally merge equipment into base values.
static func compute_for_profile(entry: Dictionary, level: int, attributes: Dictionary,
		equipment: Dictionary, passives: Dictionary, buffs: Array, debuffs: Array) -> Dictionary:
	return compute(entry, level, attributes, [equipment, passives, combine_layers(buffs), combine_layers(debuffs)])


static func _clamp_ratios(stats: Dictionary) -> Dictionary:
	for key in RATIO_CAPS:
		if stats.has(key):
			stats[key] = clampf(float(stats[key]), 0.0, float(RATIO_CAPS[key]))
	for key in stats:
		if key == "hp" or key == "mp" or key == "sta":
			stats[key] = maxf(0.0, float(stats[key]))
	return stats


## Experience required to advance from `level` to `level + 1`.
## Single source of truth for the curve; XP curve tuning happens here only.
static func xp_to_next(level: int) -> int:
	var l: int = clampi(level, 1, GameState.LEVEL_CAP)
	return int(round(40.0 * pow(float(l), 1.55) + 25.0 * float(l)))
