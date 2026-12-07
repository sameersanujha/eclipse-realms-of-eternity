extends Node
## Headless test harness (Milestone 0).
##
## Run:  godot --headless --path godot res://tests/tests.tscn
## Exit code 0 = all checks passed, 1 = at least one failure.
##
## These are real assertions over the shipped data and the statistic pipeline,
## not a smoke test: they fail if the class table drifts from the design, if the
## Immortal's tripling rule breaks, or if equipment bonuses leak into base stats.

var _passed: int = 0
var _failed: int = 0
var _messages: PackedStringArray = []


func _ready() -> void:
	print("=== ECLIPSE Milestone 0 test run ===")
	_test_data_registry()
	_test_class_table()
	_test_immortal_rule()
	_test_stat_layers()
	_test_ratio_caps()
	_test_progression()
	_test_profile_rules()
	_test_save_schema()
	_test_scene_contracts()
	_report()


func _check(condition: bool, description: String) -> void:
	if condition:
		_passed += 1
	else:
		_failed += 1
		_messages.append("FAIL: " + description)


func _check_eq(actual: Variant, expected: Variant, description: String) -> void:
	var ok: bool = actual == expected
	if not ok:
		_messages.append("  expected %s, got %s" % [str(expected), str(actual)])
	_check(ok, description)


func _check_close(actual: float, expected: float, description: String) -> void:
	var ok: bool = is_equal_approx(actual, expected)
	if not ok:
		_messages.append("  expected %f, got %f" % [expected, actual])
	_check(ok, description)


func _test_data_registry() -> void:
	_check(DataRegistry.is_ready(), "DataRegistry loaded without errors")
	for message in DataRegistry.errors():
		_messages.append("  data: " + message)


func _test_class_table() -> void:
	_check_eq(DataRegistry.class_count(), 11, "eleven classes are defined")
	var expected_ids: PackedStringArray = [
		"mage", "druid", "soldier", "skeleton", "necromancer",
		"demon", "spearman", "archer", "healer", "assassin", "immortal",
	]
	for class_id in expected_ids:
		_check(not DataRegistry.get_class_entry(class_id).is_empty(), "class '%s' exists" % class_id)

	# Baseline table from the design brief (spot-check the extremes).
	var soldier: Dictionary = DataRegistry.get_class_entry("soldier")
	_check_close(float(soldier["base"]["hp"]), 150.0, "Soldier base HP is 150")
	_check_close(float(soldier["base"]["def"]), 20.0, "Soldier base DEF is 20")
	var demon: Dictionary = DataRegistry.get_class_entry("demon")
	_check_close(float(demon["base"]["hp"]), 180.0, "Demon base HP is 180")
	var healer: Dictionary = DataRegistry.get_class_entry("healer")
	_check_close(float(healer["base"]["mp"]), 170.0, "Healer base MP is 170")

	# Every class defines three skill branches and one passive.
	for entry in DataRegistry.all_classes():
		var branches: Array = entry.get("skill_tree", [])
		_check_eq(branches.size(), 3, "class '%s' has three skill branches" % entry["id"])
		_check(not str(entry.get("passive", "")).is_empty(), "class '%s' has a passive id" % entry["id"])


func _test_immortal_rule() -> void:
	var soldier: Dictionary = DataRegistry.get_class_entry("soldier")
	var immortal: Dictionary = DataRegistry.get_class_entry("immortal")
	for field in ["hp", "atk", "def", "mp", "matk", "lck"]:
		var expected: float = float(soldier["base"][field]) * 3.0
		_check_close(float(immortal["base"][field]), expected,
			"Immortal %s is exactly 3x Soldier" % field)
	_check(bool(immortal.get("locked", false)), "Immortal is locked at profile creation")


func _test_stat_layers() -> void:
	var mage: Dictionary = DataRegistry.get_class_entry("mage")
	var base_level_1: Dictionary = StatsService.grown_stats_for(mage, 1)
	_check_close(float(base_level_1["hp"]), 85.0, "Mage level 1 HP comes from data")
	_check_close(float(base_level_1["matk"]), 35.0, "Mage level 1 MATK comes from data")

	var base_level_10: Dictionary = StatsService.grown_stats_for(mage, 10)
	# 85 + 7 * 9 = 148
	_check_close(float(base_level_10["hp"]), 148.0, "growth applies per level (Mage HP at 10)")

	var equipment: Dictionary = {"hp": 40.0, "def": 12.0, "atk": 6.0}
	var with_gear: Dictionary = StatsService.compute(mage, 1, {}, [equipment])
	_check_close(float(with_gear["hp"]), 125.0, "equipment adds to final statistics")
	_check_close(float(with_gear["def"]), 17.0, "equipment adds defence")

	# Unequipping must restore the exact pre-equipment values.
	var without_gear: Dictionary = StatsService.compute(mage, 1, {}, [])
	for key in base_level_1:
		_check_close(float(without_gear[key]), float(base_level_1[key]),
			"stat '%s' returns to base after unequipping" % key)

	# The base template itself must never be mutated by the pipeline.
	_check_close(float(mage["base"]["hp"]), 85.0, "class template is not mutated by compute()")

	# Attribute points are a separate layer.
	var with_attrs: Dictionary = StatsService.compute(mage, 1, {"vitality": 5}, [])
	_check_close(float(with_attrs["hp"]), 125.0, "vitality grants HP per point (8.0)")


func _test_ratio_caps() -> void:
	var archer: Dictionary = DataRegistry.get_class_entry("archer")
	var absurd: Dictionary = {"crit": 500.0, "eva": 500.0}
	var capped: Dictionary = StatsService.compute(archer, 1, {}, [absurd])
	_check_close(float(capped["crit"]), 75.0, "critical chance is capped at 75")
	_check_close(float(capped["eva"]), 60.0, "evasion is capped at 60")


func _test_progression() -> void:
	var previous: int = 0
	var monotonic: bool = true
	for level in range(1, 71):
		var need: int = StatsService.xp_to_next(level)
		if need <= previous:
			monotonic = false
		previous = need
	_check(monotonic, "XP curve increases every level up to 70")
	_check_eq(GameState.LEVEL_CAP, 70, "level cap is 70")
	_check_eq(GameState.ATTRIBUTE_POINTS_PER_LEVEL, 5, "five attribute points per level")


func _test_profile_rules() -> void:
	_check(GameState.new_profile("mage"), "a normal class can start a profile")
	_check_eq(GameState.class_id, "mage", "active class id is stored")
	_check(not GameState.new_profile("immortal"), "the locked Immortal class cannot be selected")
	_check(not GameState.new_profile("nonexistent_class"), "unknown classes are rejected")
	GameState.reset()
	_check(not GameState.profile_active, "reset clears the active profile")


func _test_save_schema() -> void:
	_check_eq(GameState.SAVE_VERSION, 1, "save version starts at 1")
	for field in ["class_id", "level", "attributes", "equipment", "quests", "story_flags", "seals", "decisions"]:
		_check(GameState.SAVE_SCHEMA.has(field), "save schema declares '%s'" % field)


func _test_scene_contracts() -> void:
	_check(ResourceLoader.exists("res://scenes/menus/main_menu.tscn"), "main menu scene exists")
	_check(ResourceLoader.exists(SceneRouter.SANDBOX), "probe scene exists")
	_check(ResourceLoader.exists("res://data/classes/classes.json"), "class data file exists")
	_check(InputMap.has_action("move_left") and InputMap.has_action("jump"), "input actions are registered")


func _report() -> void:
	print("---")
	for message in _messages:
		print(message)
	print("Passed: %d   Failed: %d" % [_passed, _failed])
	if _failed == 0:
		print("RESULT: PASS")
	else:
		print("RESULT: FAIL")
	await get_tree().process_frame
	get_tree().quit(0 if _failed == 0 else 1)
