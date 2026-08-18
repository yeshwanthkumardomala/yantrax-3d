extends CharacterBody3D

@export var max_speed: float = 8.0
@export var acceleration: float = 16.0
@export var deceleration: float = 12.0
@export var turn_speed: float = 3.2

var linear_speed: float = 0.0
var battery: float = 100.0
var is_charging: bool = false

@onready var lidar_mesh: Node3D = $LidarMesh
@onready var camera_pivot: Node3D = $CameraPivot

func _physics_process(delta: float) -> void:
	var target_linear: float = 0.0
	var target_turn: float = 0.0

	if battery > 0.0:
		if Input.is_action_pressed("ui_up") or Input.is_key_pressed(KEY_W):
			target_linear += 1.0
		if Input.is_action_pressed("ui_down") or Input.is_key_pressed(KEY_S):
			target_linear -= 0.6
		if Input.is_action_pressed("ui_left") or Input.is_key_pressed(KEY_A):
			target_turn += 1.0
		if Input.is_action_pressed("ui_right") or Input.is_key_pressed(KEY_D):
			target_turn -= 1.0

	# Linear acceleration
	if target_linear != 0.0:
		linear_speed = clamp(linear_speed + target_linear * acceleration * delta, -max_speed * 0.5, max_speed)
		battery = max(0.0, battery - 0.2 * delta)
	else:
		if linear_speed > 0.0:
			linear_speed = max(0.0, linear_speed - deceleration * delta)
		elif linear_speed < 0.0:
			linear_speed = min(0.0, linear_speed + deceleration * delta)

	# Turning
	rotation.y += target_turn * turn_speed * delta

	# Velocity
	var forward = transform.basis.z * linear_speed
	velocity.x = forward.x
	velocity.z = forward.z
	velocity.y = -9.8 * delta

	move_and_slide()

	# Spin LiDAR
	if lidar_mesh:
		lidar_mesh.rotation.y += delta * 12.0

	# LiDAR Pulse Input
	if Input.is_action_just_pressed("ui_select") or Input.is_key_pressed(KEY_SPACE):
		trigger_lidar_pulse()

func trigger_lidar_pulse() -> void:
	if battery < 2.0:
		return
	battery -= 2.5
	print("[YANTRAX] RPLiDAR 360 Scan Wave Fired!")
