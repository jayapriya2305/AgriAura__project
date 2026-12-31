<?php
header("Content-Type: application/json");
include "db.php"; // your DB connection
include "jwt_helper.php";

$data = json_decode(file_get_contents("php://input"), true);

$user_id = $data['user_id'] ?? null;
$plan_space = trim($data['plan_space'] ?? "");
$container_types = trim($data['container_types'] ?? "");
$plant_categories = trim($data['plant_categories'] ?? "");

$user_id = require_auth_user($user_id);

if ($plant_categories === '') {
    echo json_encode([
        "status" => "error",
        "message" => "Missing data"
    ]);
    exit;
}

$sql = "INSERT INTO user_grow_preferences 
        (user_id, plan_space, container_types, plant_categories)
        VALUES (?, ?, ?, ?)";

$stmt = $conn->prepare($sql);
$stmt->bind_param("isss", $user_id, $plan_space, $container_types, $plant_categories);

if ($stmt->execute()) {
    echo json_encode(["status" => "success"]);
} else {
    echo json_encode(["status" => "error"]);
}

$stmt->close();
$conn->close();
