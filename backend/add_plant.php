<?php
header("Content-Type: application/json");
include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

$user_id           = $data['user_id'] ?? 0;
$plant_id          = $data['plant_id'] ?? 0;
$plant_name        = trim($data['plant_name'] ?? '');
$category          = trim($data['category'] ?? '');
$area              = trim($data['area'] ?? '');
$container         = trim($data['container'] ?? '');
$planting_date     = trim($data['planting_date'] ?? '');
$light_requirement = trim($data['light_requirement'] ?? '');
$care_level        = trim($data['care_level'] ?? '');

if (
    !is_numeric($user_id) || (int)$user_id <= 0 ||
    !is_numeric($plant_id) || (int)$plant_id <= 0 ||
    $plant_name === '' ||
    $category === '' ||
    $area === '' ||
    $planting_date === ''
) {
    echo json_encode([
        "success" => false,
        "message" => "Missing or invalid plant details"
    ]);
    exit;
}

$uid = (int)$user_id;
$pid = (int)$plant_id;

$sql = "INSERT INTO user_garden
(user_id, plant_id, plant_name, category, area, container, planting_date, light_requirement, care_level)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";

$stmt = $conn->prepare($sql);
if (!$stmt) {
    echo json_encode([
        "success" => false,
        "message" => "Query preparation failed"
    ]);
    exit;
}

$stmt->bind_param(
    "iisssssss",
    $uid,
    $pid,
    $plant_name,
    $category,
    $area,
    $container,
    $planting_date,
    $light_requirement,
    $care_level
);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Plant added successfully",
        "id" => (int)$stmt->insert_id
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Failed to add plant"
    ]);
}

$stmt->close();
$conn->close();
?>
