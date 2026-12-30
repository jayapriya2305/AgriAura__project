<?php
header("Content-Type: application/json");
include "db.php";

$ph = isset($_GET['ph']) ? floatval($_GET['ph']) : -1;
$texture = trim($_GET['texture'] ?? "");

if ($ph < 0 || $ph > 14 || $texture === "") {
    echo json_encode([
        "success" => false,
        "message" => "Invalid pH or soil texture",
        "data" => []
    ]);
    exit;
}

$sql = "SELECT crop_name, image_name
        FROM crops
        WHERE soil_type LIKE ?
        AND ph_min IS NOT NULL
        AND ph_max IS NOT NULL
        AND ? BETWEEN ph_min AND ph_max";

$stmt = $conn->prepare($sql);

if (!$stmt) {
    echo json_encode([
        "success" => false,
        "message" => "Query preparation failed",
        "data" => []
    ]);
    exit;
}

$like = "%" . $texture . "%";

$stmt->bind_param("sd", $like, $ph);
$stmt->execute();

$result = $stmt->get_result();
$data = [];

while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}

echo json_encode([
    "success" => true,
    "data" => $data
]);

$stmt->close();
$conn->close();
?>
