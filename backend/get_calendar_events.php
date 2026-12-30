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

$user_id = $_GET['user_id'] ?? '';
if (!is_numeric($user_id) || (int)$user_id <= 0) {
    echo json_encode([
        "status" => "error",
        "message" => "Invalid user ID",
        "events" => []
    ]);
    exit;
}

$uid = (int)$user_id;

$stmt = $conn->prepare(
    "SELECT id, user_id, event_date, title, description
     FROM calendar_events
     WHERE user_id = ?
     ORDER BY event_date ASC, id DESC"
);

if (!$stmt) {
    echo json_encode([
        "status" => "error",
        "message" => "Query preparation failed",
        "events" => []
    ]);
    exit;
}

$stmt->bind_param("i", $uid);
$stmt->execute();
$result = $stmt->get_result();

$events = [];
while ($row = $result->fetch_assoc()) {
    $events[] = [
        "id" => (int)$row['id'],
        "user_id" => (int)$row['user_id'],
        "event_date" => $row['event_date'],
        "title" => $row['title'],
        "description" => $row['description'] ?? ''
    ];
}

echo json_encode([
    "status" => "success",
    "events" => $events
]);

$stmt->close();
$conn->close();
?>
