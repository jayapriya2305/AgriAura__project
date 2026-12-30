<?php
header("Content-Type: application/json");

include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

$user_id = $data['user_id'] ?? 0;

if (!is_numeric($user_id) || (int)$user_id <= 0) {
    echo json_encode([
        "status" => "error",
        "message" => "Invalid user ID"
    ]);
    exit;
}

$uid = (int)$user_id;

// Clean up related records in tables that have a user_id column
$relatedTables = [
    'calendar_events',
    'user_garden',
    'garden_space_details',
    'user_containers',
    'user_grow_preferences'
];
foreach ($relatedTables as $table) {
    $tableCheck = $conn->query("SHOW TABLES LIKE '$table'");
    if ($tableCheck && $tableCheck->num_rows > 0) {
        $delRel = $conn->prepare("DELETE FROM $table WHERE user_id = ?");
        if ($delRel) {
            $delRel->bind_param("i", $uid);
            $delRel->execute();
            $delRel->close();
        }
    }
}

$stmt = $conn->prepare("DELETE FROM users WHERE id = ?");
if (!$stmt) {
    echo json_encode([
        "status" => "error",
        "message" => "Query preparation failed"
    ]);
    exit;
}

$stmt->bind_param("i", $uid);
$stmt->execute();

if ($stmt->affected_rows > 0) {
    echo json_encode([
        "status" => "success",
        "message" => "Account deleted successfully"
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
