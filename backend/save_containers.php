<?php
header("Content-Type: application/json");
include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

$user_id = $data['user_id'] ?? null;
$plan_space = $data['plan_space'] ?? null;
$area = $data['area'] ?? null;
$container_types = $data['container_types'] ?? null;

if (
    !is_numeric($user_id) ||
    (int)$user_id <= 0 ||
    empty($plan_space) ||
    !is_numeric($area) ||
    (float)$area <= 0 ||
    empty($container_types)
) {
    echo json_encode([
        "status" => "error",
        "message" => "Missing fields"
    ]);
    exit;
}

$stmt = $conn->prepare(
    "INSERT INTO user_containers (user_id, plan_space, area, container_types)
     VALUES (?, ?, ?, ?)"
);

$stmt->bind_param("isds", $user_id, $plan_space, $area, $container_types);

if ($stmt->execute()) {
    echo json_encode(["status" => "success"]);
} else {
    echo json_encode(["status" => "error"]);
}
?>
