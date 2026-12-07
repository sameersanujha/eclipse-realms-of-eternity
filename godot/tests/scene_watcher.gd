extends Node
## Survives scene changes (added to the tree root), then verifies where the
## router actually landed and whether a profile is active. Used by smoke_flow.

const TIMEOUT_SECONDS: float = 3.0

var _elapsed: float = 0.0


func _process(delta: float) -> void:
	_elapsed += delta
	if _elapsed < TIMEOUT_SECONDS:
		return
	set_process(false)
	var current: Node = get_tree().current_scene
	var path: String = current.scene_file_path if current != null else "<none>"
	if path == SceneRouter.SANDBOX and GameState.profile_active:
		print("SMOKE: PASS — New Game reached %s with an active %s profile." % [path, GameState.class_id])
		get_tree().quit(0)
		return
	print("SMOKE: FAIL — current scene '%s', profile_active=%s" % [path, str(GameState.profile_active)])
	get_tree().quit(1)
