<?php
header("Content-Type: application/json");
include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

$email = trim($data['email'] ?? '');
$newPassword = $data['new_password'] ?? '';
$confirmPassword = $data['confirm_password'] ?? '';

if ($email == '' || $newPassword == '' || $confirmPassword == '') {
    echo json_encode(["status" => "error", "message" => "All fields required"]);
    exit;
}

if ($newPassword !== $confirmPassword) {
    echo json_encode(["status" => "password_mismatch"]);
    exit;
}

// Check whether this email has a verified, unexpired OTP
$stmt = mysqli_prepare(
    $conn,
    "SELECT id FROM password_resets
     WHERE email = ?
     AND verified_at IS NOT NULL
     AND expires_at > NOW()
     ORDER BY id DESC LIMIT 1"
);

mysqli_stmt_bind_param($stmt, "s", $email);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);
$reset = mysqli_fetch_assoc($result);
if (!$reset) {
    echo json_encode([
        "status" => "otp_not_verified",
        "debug_email" => $email
    ]);
    exit;
}



// Update the password
$hashedPassword = password_hash($newPassword, PASSWORD_DEFAULT);

$stmt = mysqli_prepare(
    $conn,
    "UPDATE users SET password = ? WHERE email = ?"
);

mysqli_stmt_bind_param($stmt, "ss", $hashedPassword, $email);

if (mysqli_stmt_execute($stmt) &&
    mysqli_stmt_affected_rows($stmt) === 1) {
    // Delete the verified OTP so it cannot be reused
    $delete = mysqli_prepare(
        $conn,
        "DELETE FROM password_resets WHERE email = ?"
    );
    mysqli_stmt_bind_param($delete, "s", $email);
    mysqli_stmt_execute($delete);

    echo json_encode(["status" => "success"]);
} else {
    echo json_encode(["status" => "error"]);
}
?>