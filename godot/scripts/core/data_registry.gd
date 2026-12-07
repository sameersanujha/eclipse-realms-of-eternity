extends Node
## Loads and validates static game data (classes, and later skills, items,
## enemies, quests). Data files are JSON so content can be edited without
## touching code and so the same tables can be validated headlessly.
##
## Validation is strict: bad data fails loudly at boot (rule 14) instead of
## silently producing broken gameplay.

const CLASS_DATA_PATH: String = "res://data/classes/classes.json"

## Statistics every class entry must define. Missing keys are a data error.
const REQUIRED_CLASS_FIELDS: PackedStringArray = [
	"id", "name", "role", "difficulty", "description", "strengths",
	"weaknesses", "base", "secondary", "growth", "weapons", "passive",
	"abilities", "ultimate", "skill_tree",
]

## Flat statistics that the Immortal must hold at exactly three times Soldier.
const IMMORTAL_TRIPLE_FIELDS: PackedStringArray = ["hp", "atk", "def", "mp", "matk", "lck"]

## Ratio statistics (percent / multiplier style) that cannot be meaningfully
## tripled. See documentation/CLASS_DESIGN.md -- conflict C-02 and its resolution.
const RATIO_FIELDS: PackedStringArray = [
	"spd", "crit", "crit_dmg", "sta", "acc", "eva", "res", "arm_pen", "heal", "cast_speed",
]

var _classes: Dictionary = {}
var _class_order: Array[String] = []
var _errors: Array[String] = []
var _ready_flag: bool = false


func _ready() -> void:
	load_all()


func load_all() -> void:
	_errors.clear()
	_classes.clear()
	_class_order.clear()
	_load_classes()
	_ready_flag = _errors.is_empty()
	if not _ready_flag:
		for message in _errors:
			push_error("[DataRegistry] " + message)


func _load_classes() -> void:
	var parsed: Variant = _read_json(CLASS_DATA_PATH)
	if not parsed is Dictionary:
		return
	var list: Variant = (parsed as Dictionary).get("classes", [])
	if not list is Array:
		_errors.append("classes.json: 'classes' must be an array.")
		return

	for raw in list:
		if not raw is Dictionary:
			_errors.append("classes.json: every class entry must be an object.")
			continue
		var entry: Dictionary = raw
		var class_id: String = str(entry.get("id", ""))
		if class_id.is_empty():
			_errors.append("classes.json: entry without 'id'.")
			continue
		if _classes.has(class_id):
			_errors.append("Duplicate class id '%s'." % class_id)
			continue
		for field in REQUIRED_CLASS_FIELDS:
			if not entry.has(field):
				_errors.append("Class '%s' is missing required field '%s'." % [class_id, field])
		_classes[class_id] = entry
		_class_order.append(class_id)

	_validate_class_stats()


func _validate_class_stats() -> void:
	if not _classes.has("soldier") or not _classes.has("immortal"):
		_errors.append("Soldier and Immortal class entries are both required.")
		return
	var soldier: Dictionary = _classes["soldier"]
	var immortal: Dictionary = _classes["immortal"]
	var soldier_base: Dictionary = soldier.get("base", {})
	var immortal_base: Dictionary = immortal.get("base", {})
	for field in IMMORTAL_TRIPLE_FIELDS:
		var expected: float = float(soldier_base.get(field, 0.0)) * 3.0
		var actual: float = float(immortal_base.get(field, -1.0))
		if not is_equal_approx(expected, actual):
			_errors.append(
				"Immortal '%s' must be 3x Soldier (expected %s, got %s)." % [field, expected, actual]
			)
	if not bool(immortal.get("locked", false)):
		_errors.append("Immortal must be locked at profile creation.")
	if _class_order.size() != 11:
		_errors.append("Expected 11 classes, found %d." % _class_order.size())


func _read_json(path: String) -> Variant:
	if not FileAccess.file_exists(path):
		_errors.append("Missing data file: %s" % path)
		return null
	var text: String = FileAccess.get_file_as_string(path)
	var json := JSON.new()
	var err: int = json.parse(text)
	if err != OK:
		_errors.append("%s: JSON parse error on line %d: %s" % [path, json.get_error_line(), json.get_error_message()])
		return null
	return json.data


func is_ready() -> bool:
	return _ready_flag


func errors() -> Array[String]:
	return _errors.duplicate()


func all_classes() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for class_id in _class_order:
		out.append(_classes[class_id])
	return out


func class_ids() -> Array[String]:
	return _class_order.duplicate()


func get_class_entry(class_id: String) -> Dictionary:
	return _classes.get(class_id, {})


func class_count() -> int:
	return _class_order.size()
