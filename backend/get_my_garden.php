<?php
header("Content-Type: application/json");

include "db.php";

$user_id = $_GET['user_id'] ?? '';

if (!is_numeric($user_id) || (int)$user_id <= 0) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid user ID",
        "plants" => []
    ]);
    exit;
}

$sql = "SELECT id, plant_id, plant_name, category, area,
               container, planting_date, light_requirement, care_level
        FROM user_garden
        WHERE user_id = ?
        ORDER BY id DESC";

$stmt = $conn->prepare($sql);

if (!$stmt) {
    echo json_encode([
        "success" => false,
        "message" => "Query preparation failed",
        "plants" => []
    ]);
    exit;
}

$stmt->bind_param("i", $user_id);
$stmt->execute();

$result = $stmt->get_result();
$plants = [];

while ($row = $result->fetch_assoc()) {
    $plants[] = $row;
}

echo json_encode([
    "success" => true,
    "plants" => $plants
]);

$stmt->close();
$conn->close();
?>