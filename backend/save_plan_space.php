<?php
header("Content-Type: application/json");
include "db.php";
include "jwt_helper.php";

$data = json_decode(file_get_contents("php://input"), true);

$user_id = $data['user_id'] ?? '';
$space_type = trim($data['space_type'] ?? '');
$length = $data['length'] ?? '';
$width = $data['width'] ?? '';
$height = $data['height'] ?? 0;
$unit = trim($data['unit'] ?? 'ft');

$uid = require_auth_user($user_id);

if (
    $space_type === '' ||
    !is_numeric($length) || (float)$length <= 0 ||
    !is_numeric($width) || (float)$width <= 0 ||
    !is_numeric($height) || (float)$height < 0
) {
    echo json_encode([
        "status" => "error",
        "message" => "Missing or invalid fields"
    ]);
    exit;
}

$len = (float)$length;
$wid = (float)$width;
$hgt = (float)$height;

$sql = "INSERT INTO garden_space_details
        (user_id, space_type, length, width, height, unit)
        VALUES (?, ?, ?, ?, ?, ?)";

$stmt = $conn->prepare($sql);
if (!$stmt) {
    echo json_encode([
        "status" => "error",
        "message" => "Query preparation failed"
    ]);
    exit;
}

$stmt->bind_param("isddds", $uid, $space_type, $len, $wid, $hgt, $unit);

if ($stmt->execute()) {
    echo json_encode(["status" => "success"]);
} else {
    echo json_encode(["status" => "error", "message" => "Failed to save plan space"]);
}

$stmt->close();
$conn->close();
?>
