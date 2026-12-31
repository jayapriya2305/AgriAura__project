<?php
header("Content-Type: application/json");

include "db.php";
include "jwt_helper.php";

$user_id = $_GET['user_id'] ?? '';

$user_id = require_auth_user($user_id);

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