extends Node
## Global, typed signal hub.
##
## Only cross-system notifications belong here. Anything that is local to one
## scene must use local signals instead (rule: no unnecessary global state).

## Emitted once all autoload services finished booting, after the main scene is up.
signal game_ready

## A profile was created or loaded.
signal profile_started(class_id: String)

## Progression.
signal level_gained(new_level: int)
signal attribute_points_changed(points: int)
signal xp_changed(current_xp: int, xp_to_next: int)

## Combat.
signal damage_dealt(target: Node, amount: float, is_critical: bool)
signal entity_died(entity: Node, killer: Node)

## Story and quests.
signal chapter_changed(chapter_index: int)
signal quest_state_changed(quest_id: String, state: String)
signal story_flag_set(flag: String, value: Variant)

## World.
signal biome_changed(biome_id: String)
signal location_discovered(location_id: String)
signal world_event_started(event_id: String)


func _ready() -> void:
	# Autoloads load before the main scene; defer so listeners can connect first.
	game_ready.emit.call_deferred()
