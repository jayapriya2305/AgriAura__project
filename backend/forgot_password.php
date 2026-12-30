<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);
header("Content-Type: application/json");

include "db.php";

$data = json_decode(file_get_contents("php://input"), true);
$email = $data['email'] ?? '';

if ($email == '') {
    echo json_encode([
        "status" => "error",
        "message" => "Email required"
    ]);
    exit;
}

// Check if email exists
$query = mysqli_query($conn, "SELECT id FROM users WHERE email='$email'");

if (mysqli_num_rows($query) > 0) {
    echo json_encode([
        "status" => "success"
    ]);
} else {
    echo json_encode([
        "status" => "not_found"
    ]);
}
?>
