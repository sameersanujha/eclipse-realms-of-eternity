extends Node
## Integration smoke test for the only interactive flow Milestone 0 ships:
## main menu loads -> diagnostics reflect validated data -> "New Game" creates a
## profile and routes to the probe scene.
##
## Run: godot --headless --path godot res://tests/smoke_flow.tscn

func _ready() -> void:
	var watcher: Node = load("res://tests/scene_watcher.gd").new()
	get_tree().root.add_child.call_deferred(watcher)

	var menu: Control = load("res://scenes/menus/main_menu.tscn").instantiate()
	add_child(menu)
	await get_tree().process_frame
	await get_tree().process_frame

	var diagnostics: Label = menu.get_node("Diagnostics")
	print("SMOKE: diagnostics = ", diagnostics.text)
	if not diagnostics.text.contains("11 classes"):
		print("SMOKE: FAIL — class count is not reported in the menu diagnostics.")
		get_tree().quit(1)
		return

	menu.get_node("Center/VBox/NewGameButton").pressed.emit()
