<?php
error_reporting(E_ALL);
ini_set('display_errors', 0);
header("Content-Type: application/json");

include "db.php";
include "jwt_helper.php";

// Read JSON input
$data = json_decode(file_get_contents("php://input"), true);

$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';

if ($email === '' || $password === '') {
    echo json_encode([
        "status" => "error",
        "message" => "Missing fields"
    ]);
    exit;
}

// Check user exists using prepared statement
$stmt = $conn->prepare("SELECT id, name, username, email, phone, password FROM users WHERE email = ? LIMIT 1");
if (!$stmt) {
    echo json_encode([
        "status" => "error",
        "message" => "Query preparation failed"
    ]);
    exit;
}

$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    $stmt->close();
    $conn->close();
    echo json_encode(["status" => "invalid"]);
    exit;
}

$user = $result->fetch_assoc();
$stmt->close();

// Verify password
if (password_verify($password, $user['password'])) {
    $uid = (int)$user['id'];
    $token = jwt_sign([
        "sub" => $uid,
        "email" => $user['email']
    ]);

    echo json_encode([
        "status" => "success",
        "token" => $token,
        "user" => [
            "id" => $uid,
            "name" => $user['name'],
            "username" => $user['username'],
            "email" => $user['email'],
            "phone" => $user['phone']
        ]
    ]);
} else {
    echo json_encode(["status" => "invalid"]);
}

$conn->close();
?>
