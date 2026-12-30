<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);
header("Content-Type: application/json");

include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

$name     = $data['name'] ?? '';
$username = $data['username'] ?? '';
$email    = $data['email'] ?? '';
$phone    = $data['phone'] ?? '';
$password = $data['password'] ?? '';
$confirm  = $data['confirm_password'] ?? '';

if ($password !== $confirm) {
    echo json_encode(["status"=>"password_mismatch"]);
    exit;
}

$check = mysqli_query($conn, "SELECT id FROM users WHERE email='$email'");
if (mysqli_num_rows($check) > 0) {
    echo json_encode(["status"=>"email_exists"]);
    exit;
}

$hashed = password_hash($password, PASSWORD_DEFAULT);

$sql = "INSERT INTO users (name, username, email, phone, password)
        VALUES ('$name','$username','$email','$phone','$hashed')";

if (mysqli_query($conn, $sql)) {
    echo json_encode(["status"=>"success"]);
} else {
    echo json_encode([
        "status"=>"error",
        "db_error"=>mysqli_error($conn)
    ]);
}
?>
