<?php
header("Content-Type: application/json");
include "db.php";
include "jwt_helper.php";

$data = json_decode(file_get_contents("php://input"), true);

$user_id = $data['user_id'] ?? null;
$plan_space = trim($data['plan_space'] ?? '');
$area = $data['area'] ?? null;
$container_types = trim($data['container_types'] ?? '');

$user_id = require_auth_user($user_id);

if (
    $plan_space === '' ||
    !is_numeric($area) ||
    (float)$area <= 0 ||
    $container_types === ''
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
