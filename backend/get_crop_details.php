<?php
header("Content-Type: application/json");
include "db.php";

$crop_name = trim($_GET['crop_name'] ?? '');

if ($crop_name === '') {
    echo json_encode([
        "success" => false,
        "message" => "Crop name is required"
    ]);
    exit;
}

$sql = "SELECT * FROM crops WHERE crop_name = ?";
$stmt = $conn->prepare($sql);
if (!$stmt) {
    echo json_encode([
        "success" => false,
        "message" => "Query preparation failed"
    ]);
    exit;
}

$stmt->bind_param("s", $crop_name);
$stmt->execute();

$result = $stmt->get_result();
if ($row = $result->fetch_assoc()) {
    echo json_encode([
        "success" => true,
        "data" => $row
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Crop not found"
    ]);
}

$stmt->close();
$conn->close();
?>
