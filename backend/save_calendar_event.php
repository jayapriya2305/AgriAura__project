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

$user_id     = $data['user_id'] ?? 0;
$event_date  = trim($data['event_date'] ?? '');
$title       = trim($data['title'] ?? '');
$description = trim($data['description'] ?? '');

if (!is_numeric($user_id) || (int)$user_id <= 0) {
    echo json_encode([
        "status" => "error",
        "message" => "Invalid user ID"
    ]);
    exit;
}

if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $event_date)) {
    echo json_encode([
        "status" => "error",
        "message" => "Invalid event date format (expected YYYY-MM-DD)"
    ]);
    exit;
}

if ($title === '') {
    echo json_encode([
        "status" => "error",
        "message" => "Event title is required"
    ]);
    exit;
}

$uid = (int)$user_id;

$stmt = $conn->prepare(
    "INSERT INTO calendar_events (user_id, event_date, title, description)
     VALUES (?, ?, ?, ?)"
);

if (!$stmt) {
    echo json_encode([
        "status" => "error",
        "message" => "Query preparation failed"
    ]);
    exit;
}

$stmt->bind_param("isss", $uid, $event_date, $title, $description);

if ($stmt->execute()) {
    $newId = (int)$stmt->insert_id;
    echo json_encode([
        "status" => "success",
        "message" => "Event saved successfully",
        "event" => [
            "id" => $newId,
            "user_id" => $uid,
            "event_date" => $event_date,
            "title" => $title,
            "description" => $description
        ]
    ]);
} else {
    echo json_encode([
        "status" => "error",
        "message" => "Failed to save event"
    ]);
}

$stmt->close();
$conn->close();
?>
