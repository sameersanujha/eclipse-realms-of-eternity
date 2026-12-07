extends Node
## Scene transitions. One place decides how scenes change, so transitions,
## fade effects and loading screens can be added later without touching menus
## or gameplay code.

const MAIN_MENU: String = "res://scenes/menus/main_menu.tscn"
const SANDBOX: String = "res://scenes/core/m0_sandbox.tscn"

var _changing: bool = false


func goto(scene_path: String) -> void:
	if _changing:
		return
	if not ResourceLoader.exists(scene_path):
		push_error("SceneRouter.goto: scene does not exist: %s" % scene_path)
		return
	_changing = true
	var err: int = get_tree().change_scene_to_file(scene_path)
	if err != OK:
		_changing = false
		push_error("SceneRouter.goto: failed to load %s (error %d)." % [scene_path, err])
		return
	# change_scene_to_file is deferred internally; clear on the next frame.
	await get_tree().process_frame
	_changing = false


func to_main_menu() -> void:
	goto(MAIN_MENU)


func quit_game() -> void:
	get_tree().quit()
