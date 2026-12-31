<?php
header("Content-Type: application/json");
$allowedOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost'];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowedOrigins, true)) {
    header("Access-Control-Allow-Origin: $origin");
    header("Vary: Origin");
}

include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

$space = trim($data['plan_space'] ?? '');
$categories = trim($data['plant_category'] ?? '');
$containers = trim($data['container_type'] ?? '');

if ($space === '' || $categories === '' || $containers === '') {
    echo json_encode([
        "status" => "error",
        "message" => "Missing fields",
        "plants" => []
    ]);
    exit;
}

$sql = "SELECT id, name, category, space, container_type,
               light_requirement, care_level
        FROM plants
        WHERE FIND_IN_SET(category, ?) > 0
        ORDER BY
            (space = ?) DESC,
            (FIND_IN_SET(container_type, ?) > 0) DESC
        LIMIT 10";

$stmt = $conn->prepare($sql);

if (!$stmt) {
    echo json_encode([
        "status" => "error",
        "message" => "Query preparation failed",
        "plants" => []
    ]);
    exit;
}

$stmt->bind_param("sss", $categories, $space, $containers);
$stmt->execute();

$result = $stmt->get_result();
$plants = [];

while ($row = $result->fetch_assoc()) {
    $plants[] = $row;
}

echo json_encode([
    "status" => "success",
    "plants" => $plants
]);

$stmt->close();
$conn->close();
?>
