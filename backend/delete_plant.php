<?php
header("Content-Type: application/json");

include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

$user_id = $data['user_id'] ?? 0;
$plant_id = $data['plant_id'] ?? 0;

if (
    !is_numeric($user_id) || (int)$user_id <= 0 ||
    !is_numeric($plant_id) || (int)$plant_id <= 0
) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid user or plant ID"
    ]);
    exit;
}

$sql = "DELETE FROM user_garden WHERE id = ? AND user_id = ?";

$stmt = $conn->prepare($sql);

if (!$stmt) {
    echo json_encode([
        "success" => false,
        "message" => "Query preparation failed"
    ]);
    exit;
}

$stmt->bind_param("ii", $plant_id, $user_id);
$stmt->execute();

if ($stmt->affected_rows > 0) {
    echo json_encode([
        "success" => true,
        "message" => "Plant deleted successfully"
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Plant not found"
    ]);
}

$stmt->close();
$conn->close();
?>