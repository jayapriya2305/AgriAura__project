<?php
error_reporting(E_ALL);
ini_set('display_errors', 0);
header("Content-Type: application/json");

include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

$name     = trim($data['name'] ?? '');
$username = trim($data['username'] ?? '');
$email    = trim($data['email'] ?? '');
$phone    = trim($data['phone'] ?? '');
$password = $data['password'] ?? '';
$confirm  = $data['confirm_password'] ?? '';

if ($name === '' || $username === '' || $email === '' || $password === '' || $confirm === '') {
    echo json_encode(["status" => "error", "message" => "Missing required fields"]);
    exit;
}

if ($password !== $confirm) {
    echo json_encode(["status" => "password_mismatch"]);
    exit;
}

$check = $conn->prepare("SELECT id FROM users WHERE email = ? LIMIT 1");
if (!$check) {
    echo json_encode(["status" => "error", "message" => "Query preparation failed"]);
    exit;
}
$check->bind_param("s", $email);
$check->execute();
$checkRes = $check->get_result();
if ($checkRes->num_rows > 0) {
    $check->close();
    $conn->close();
    echo json_encode(["status" => "email_exists"]);
    exit;
}
$check->close();

$hashed = password_hash($password, PASSWORD_DEFAULT);

$stmt = $conn->prepare(
    "INSERT INTO users (name, username, email, phone, password)
     VALUES (?, ?, ?, ?, ?)"
);
if (!$stmt) {
    echo json_encode(["status" => "error", "message" => "Query preparation failed"]);
    exit;
}
$stmt->bind_param("sssss", $name, $username, $email, $phone, $hashed);

if ($stmt->execute()) {
    echo json_encode(["status" => "success"]);
} else {
    echo json_encode([
        "status" => "error",
        "message" => "Registration failed"
    ]);
}

$stmt->close();
$conn->close();
?>
