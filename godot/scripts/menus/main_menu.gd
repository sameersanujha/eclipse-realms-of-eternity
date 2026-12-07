extends Control
## Main menu (Milestone 0).
##
## Every control on this screen does something. Class selection is Milestone 1,
## so the probe button starts a Soldier profile explicitly and says so on screen,
## instead of pretending a full character creator exists.

const PROBE_CLASS: String = "soldier"

@onready var _status: Label = $Center/VBox/Status
@onready var _continue_button: Button = $Center/VBox/ContinueButton
@onready var _diagnostics: Label = $Diagnostics
@onready var _new_game_button: Button = $Center/VBox/NewGameButton


func _ready() -> void:
	_new_game_button.pressed.connect(_on_new_game_pressed)
	_continue_button.pressed.connect(_on_continue_pressed)
	$Center/VBox/QuitButton.pressed.connect(_on_quit_pressed)

	_continue_button.disabled = true
	_continue_button.tooltip_text = "Saving and loading arrive in Milestone 11."
	_status.text = "Milestone 0 foundation build"
	_show_diagnostics()


func _show_diagnostics() -> void:
	var errors: Array[String] = DataRegistry.errors()
	if errors.is_empty():
		_diagnostics.text = "Data: %d classes loaded, validated." % DataRegistry.class_count()
		_diagnostics.modulate = Color(0.55, 0.8, 0.55)
	else:
		_diagnostics.text = "DATA ERRORS (%d): %s" % [errors.size(), errors[0]]
		_diagnostics.modulate = Color(0.9, 0.35, 0.35)


func _on_new_game_pressed() -> void:
	if not GameState.new_profile(PROBE_CLASS):
		_status.text = "Could not start a profile. Check the data errors below."
		return
	_status.text = "Profile created: Soldier. Entering the foundation probe..."
	await get_tree().create_timer(0.15).timeout
	SceneRouter.goto(SceneRouter.SANDBOX)


func _on_continue_pressed() -> void:
	# Unreachable while the button is disabled; kept honest for M11.
	_status.text = "No save slots exist yet (Milestone 11)."


func _on_quit_pressed() -> void:
	SceneRouter.quit_game()
