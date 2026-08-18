extends Area3D

@export var relic_name: String = "Ancient Heritage Relic"
@export var era: String = "10th Century CE"
@export var origin: String = "India"
@export var ocr_text: String = "Ancient Sanskrit / Brahmi Inscription"

var is_archived: bool = false
@onready var mesh: Node3D = $MeshInstance3D

func _ready() -> void:
	body_entered.connect(_on_body_entered)
	body_exited.connect(_on_body_exited)

func _process(delta: float) -> void:
	if mesh:
		mesh.rotation.y += delta * 0.8

func _on_body_entered(body: Node3D) -> void:
	if body.is_in_group("player"):
		print("[AI VISION] Detected Relic: ", relic_name, " (98.8% Confidence)")

func _on_body_exited(body: Node3D) -> void:
	pass
