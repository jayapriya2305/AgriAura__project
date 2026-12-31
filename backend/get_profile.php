<?php
header("Content-Type: application/json");

include "db.php";
include "jwt_helper.php";

$user_id = $_GET['user_id'] ?? '';
if ($user_id === '') {
    $data = json_decode(file_get_contents("php://input"), true);
    $user_id = $data['user_id'] ?? '';
}

$uid = require_auth_user($user_id);

$stmt = $conn->prepare("SELECT id, name, username, email, phone FROM users WHERE id = ?");
if (!$stmt) {
    echo json_encode([
        "status" => "error",
        "message" => "Query preparation failed"
    ]);
    exit;
}

$stmt->bind_param("i", $uid);
$stmt->execute();
$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    echo json_encode([
        "status" => "success",
        "user" => [
            "id" => (int)$row['id'],
            "name" => $row['name'] ?? '',
            "username" => $row['username'] ?? '',
            "email" => $row['email'] ?? '',
            "phone" => $row['phone'] ?? ''
        ]
    ]);
} else {
    echo json_encode([
        "status" => "not_found",
        "message" => "User not found"
    ]);
}

$stmt->close();
$conn->close();
?>
