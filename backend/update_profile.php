<?php
header("Content-Type: application/json");

include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

$user_id = $data['user_id'] ?? 0;
$name    = trim($data['name'] ?? '');
$phone   = trim($data['phone'] ?? '');

if (!is_numeric($user_id) || (int)$user_id <= 0) {
    echo json_encode([
        "status" => "error",
        "message" => "Invalid user ID"
    ]);
    exit;
}

if ($name === '' || $phone === '') {
    echo json_encode([
        "status" => "error",
        "message" => "Name and phone number are required"
    ]);
    exit;
}

if (strlen($phone) > 15) {
    echo json_encode([
        "status" => "error",
        "message" => "Phone number must be 15 characters or fewer"
    ]);
    exit;
}

$uid = (int)$user_id;

$check = $conn->prepare("SELECT id FROM users WHERE id = ?");
if (!$check) {
    echo json_encode([
        "status" => "error",
        "message" => "Query preparation failed"
    ]);
    exit;
}
$check->bind_param("i", $uid);
$check->execute();
$checkRes = $check->get_result();
if ($checkRes->num_rows === 0) {
    $check->close();
    $conn->close();
    echo json_encode([
        "status" => "not_found",
        "message" => "User not found"
    ]);
    exit;
}
$check->close();

$stmt = $conn->prepare("UPDATE users SET name = ?, phone = ? WHERE id = ?");
if (!$stmt) {
    echo json_encode([
        "status" => "error",
        "message" => "Query preparation failed"
    ]);
    exit;
}

$stmt->bind_param("ssi", $name, $phone, $uid);

if ($stmt->execute()) {
    $stmt->close();

    $fetch = $conn->prepare("SELECT id, name, username, email, phone FROM users WHERE id = ?");
    $fetch->bind_param("i", $uid);
    $fetch->execute();
    $row = $fetch->get_result()->fetch_assoc();
    $fetch->close();

    echo json_encode([
        "status" => "success",
        "message" => "Profile updated successfully",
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
        "status" => "error",
        "message" => "Failed to update profile"
    ]);
    $stmt->close();
}

$conn->close();
?>
