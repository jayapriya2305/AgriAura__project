
<?php
header("Content-Type: application/json");
include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

$email = trim($data['email'] ?? '');
$otp = trim($data['otp'] ?? '');

if ($email == '' || $otp == '') {
    echo json_encode(["status" => "error"]);
    exit;
}

$stmt = mysqli_prepare(
    $conn,
    "SELECT id, otp_hash FROM password_resets WHERE email = ? AND expires_at > NOW() ORDER BY id DESC LIMIT 1"
);
mysqli_stmt_bind_param($stmt, "s", $email);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);
$row = mysqli_fetch_assoc($result);

if (!$row) {
    echo json_encode(["status" => "invalid_otp"]);
    exit;
}



if (!password_verify($otp, $row['otp_hash'])) {
    echo json_encode(["status" => "invalid_otp"]);
    exit;
}

$stmt = mysqli_prepare(
    $conn,
    "UPDATE password_resets
     SET verified_at = NOW()
     WHERE id = ?"
);
mysqli_stmt_bind_param($stmt, "i", $row['id']);
mysqli_stmt_execute($stmt);

echo json_encode(["status" => "success"]);
?>
