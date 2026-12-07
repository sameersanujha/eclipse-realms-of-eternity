extends Node
## Authoritative state of the current play session.
##
## Milestone 0 scope: identify the profile, hold the class entry and the story
## flags the later systems will read. Persistence is deliberately NOT here yet;
## the save schema and its tests arrive with the SaveService in Milestone 11.
## Nothing in this node may be persisted that is not also in SAVE_SCHEMA.

const LEVEL_CAP: int = 70
const ATTRIBUTE_POINTS_PER_LEVEL: int = 5

## Ordered list of save fields. SaveService (M11) will serialise exactly this
## set, so new state must be added here first -- never ad hoc.
const SAVE_SCHEMA: PackedStringArray = [
	"save_version", "class_id", "level", "xp", "attributes", "attribute_points",
	"equipment", "inventory", "gold", "skills", "quests", "story_flags",
	"reputation", "boss_flags", "world_unlocks", "discovered_locations",
	"seals", "decisions", "player_position", "checkpoint_id",
]

const SAVE_VERSION: int = 1

var class_id: String = ""
var level: int = 1
var xp: int = 0
var attribute_points: int = 0
var attributes: Dictionary = {"strength": 0, "vitality": 0, "intelligence": 0, "agility": 0, "luck": 0}
var story_flags: Dictionary = {}
var reputation: Dictionary = {}
var seals: Array[String] = []
var decisions: Dictionary = {}
var profile_active: bool = false


## Creates a fresh in-memory profile. Returns false if the class is unknown or
## still locked (the Immortal is locked until its secret questline completes).
func new_profile(p_class_id: String) -> bool:
	if not DataRegistry.is_ready():
		push_error("GameState.new_profile: DataRegistry has not loaded class data.")
		return false
	var entry: Dictionary = DataRegistry.get_class_entry(p_class_id)
	if entry.is_empty():
		push_error("GameState.new_profile: unknown class '%s'." % p_class_id)
		return false
	if bool(entry.get("locked", false)):
		push_error("GameState.new_profile: class '%s' is locked." % p_class_id)
		return false

	class_id = p_class_id
	level = 1
	xp = 0
	attributes = {"strength": 0, "vitality": 0, "intelligence": 0, "agility": 0, "luck": 0}
	attribute_points = 0
	story_flags = {}
	reputation = {}
	seals = []
	decisions = {}
	profile_active = true
	EventBus.profile_started.emit(class_id)
	return true


## Base statistics for the active class at its current level, before any
## equipment, passive, buff or debuff layer. Never mutate this dictionary.
func base_stats() -> Dictionary:
	var entry: Dictionary = DataRegistry.get_class_entry(class_id)
	if entry.is_empty():
		return {}
	return StatsService.base_stats_for(entry, level)


func set_flag(flag: String, value: Variant) -> void:
	story_flags[flag] = value
	EventBus.story_flag_set.emit(flag, value)


func get_flag(flag: String, default_value: Variant = null) -> Variant:
	return story_flags.get(flag, default_value)


func add_reputation(faction_id: String, amount: int) -> void:
	reputation[faction_id] = int(reputation.get(faction_id, 0)) + amount


func reset() -> void:
	class_id = ""
	level = 1
	xp = 0
	attribute_points = 0
	attributes = {"strength": 0, "vitality": 0, "intelligence": 0, "agility": 0, "luck": 0}
	story_flags = {}
	reputation = {}
	seals = []
	decisions = {}
	profile_active = false
