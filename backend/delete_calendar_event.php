<?php
header("Content-Type: application/json");

include "db.php";

$conn->query("CREATE TABLE IF NOT EXISTS calendar_events (
    id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
    user_id INT(11) NOT NULL,
    event_date VARCHAR(10) NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_date (user_id, event_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

$data = json_decode(file_get_contents("php://input"), true);

$user_id  = $data['user_id'] ?? 0;
$event_id = $data['event_id'] ?? 0;

if (
    !is_numeric($user_id) || (int)$user_id <= 0 ||
    !is_numeric($event_id) || (int)$event_id <= 0
) {
    echo json_encode([
        "status" => "error",
        "message" => "Invalid user or event ID"
    ]);
    exit;
}

$uid = (int)$user_id;
$eid = (int)$event_id;

$stmt = $conn->prepare("DELETE FROM calendar_events WHERE id = ? AND user_id = ?");
if (!$stmt) {
    echo json_encode([
        "status" => "error",
        "message" => "Query preparation failed"
    ]);
    exit;
}

$stmt->bind_param("ii", $eid, $uid);
$stmt->execute();

if ($stmt->affected_rows > 0) {
    echo json_encode([
        "status" => "success",
        "message" => "Event deleted successfully"
    ]);
} else {
    echo json_encode([
        "status" => "not_found",
        "message" => "Event not found"
    ]);
}

$stmt->close();
$conn->close();
?>
