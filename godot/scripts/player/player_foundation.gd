extends CharacterBody2D
## Milestone 0 movement probe.
##
## This is deliberately NOT the full controller (Milestone 2). It exists to prove
## the physics layers, input map and camera wiring work end to end. The complete
## controller adds run, dash, wall slide/jump, ladders, swimming and combat
## movement states, all driven by the same tuning constants declared here.

## Tuning constants live in one place (rule: never duplicate movement values).
const SPEED: float = 260.0
const ACCELERATION: float = 2200.0
const FRICTION: float = 2600.0
const GRAVITY: float = 1800.0
const MAX_FALL_SPEED: float = 900.0
const JUMP_VELOCITY: float = -620.0
const COYOTE_TIME: float = 0.10
const JUMP_BUFFER: float = 0.12
const JUMP_CUT_MULTIPLIER: float = 0.45

var _coyote_timer: float = 0.0
var _jump_buffer_timer: float = 0.0
var _facing: int = 1


func _physics_process(delta: float) -> void:
	var direction: float = Input.get_axis("move_left", "move_right")
	if not is_zero_approx(direction):
		_facing = 1 if direction > 0.0 else -1

	# Timers: coyote time keeps a jump valid just after leaving a ledge; the
	# buffer keeps an early press valid just before landing.
	if is_on_floor():
		_coyote_timer = COYOTE_TIME
	else:
		_coyote_timer = maxf(0.0, _coyote_timer - delta)
		velocity.y = minf(velocity.y + GRAVITY * delta, MAX_FALL_SPEED)

	if Input.is_action_just_pressed("jump"):
		_jump_buffer_timer = JUMP_BUFFER
	else:
		_jump_buffer_timer = maxf(0.0, _jump_buffer_timer - delta)

	if _jump_buffer_timer > 0.0 and _coyote_timer > 0.0:
		velocity.y = JUMP_VELOCITY
		_jump_buffer_timer = 0.0
		_coyote_timer = 0.0

	# Variable jump height: releasing early trims the ascent.
	if Input.is_action_just_released("jump") and velocity.y < 0.0:
		velocity.y *= JUMP_CUT_MULTIPLIER

	if is_zero_approx(direction):
		velocity.x = move_toward(velocity.x, 0.0, FRICTION * delta)
	else:
		velocity.x = move_toward(velocity.x, direction * SPEED, ACCELERATION * delta)

	move_and_slide()


func get_facing() -> int:
	return _facing
