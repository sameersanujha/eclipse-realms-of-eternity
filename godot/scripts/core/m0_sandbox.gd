extends Node2D
## Milestone 0 probe scene.
##
## Purpose: prove that a scene change lands somewhere playable, that physics
## layers and the input map work, and that the active profile's statistics can be
## read from data. It is not a level and it is not Greenheart Village (M7).

@onready var _player: CharacterBody2D = $Player
@onready var _readout: RichTextLabel = $UI/Panel/VBox/Readout


func _ready() -> void:
	$UI/Panel/VBox/BackButton.pressed.connect(_on_back_pressed)
	_update_readout()
	EventBus.game_ready.connect(_update_readout)


func _process(_delta: float) -> void:
	_update_readout()


func _update_readout() -> void:
	if _readout == null:
		return
	var entry: Dictionary = DataRegistry.get_class_entry(GameState.class_id)
	var stats: Dictionary = GameState.base_stats()
	var lines: PackedStringArray = []
	lines.append("[b]ECLIPSE - Milestone 0 foundation probe[/b]")
	if entry.is_empty():
		lines.append("No active profile.")
		lines.append("Movement: A/D or arrows, Space to jump.")
	else:
		lines.append("Class: %s  |  Level %d" % [entry.get("name", "?"), GameState.level])
		lines.append(
			"HP %d   MP %d   ATK %d   DEF %d   MATK %d   LCK %d" % [
				int(stats.get("hp", 0)), int(stats.get("mp", 0)), int(stats.get("atk", 0)),
				int(stats.get("def", 0)), int(stats.get("matk", 0)), int(stats.get("lck", 0)),
			]
		)
		lines.append("Position: %.0f, %.0f" % [_player.position.x, _player.position.y])
		lines.append("Movement: A/D or arrows, Space to jump (variable height).")
	lines.append("[color=#8b8b9e]Full controller: Milestone 2. Class selection: Milestone 1.[/color]")
	_readout.text = "\n".join(lines)


func _on_back_pressed() -> void:
	GameState.reset()
	SceneRouter.to_main_menu()
