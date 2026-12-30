
<?php
header("Content-Type: application/json");

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require __DIR__ . "/phpmailer/Exception.php";
require __DIR__ . "/phpmailer/PHPMailer.php";
require __DIR__ . "/phpmailer/SMTP.php";

include "db.php";

$data = json_decode(file_get_contents("php://input"), true);
$email = trim($data['email'] ?? '');

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(["status" => "invalid_email"]);
    exit;
}

// Check whether the email is registered
$stmt = mysqli_prepare($conn, "SELECT id FROM users WHERE email = ?");
mysqli_stmt_bind_param($stmt, "s", $email);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);

if (mysqli_num_rows($result) == 0) {
    echo json_encode(["status" => "not_found"]);
    exit;
}

// Generate a 6-digit OTP
$otp = (string) random_int(100000, 999999);
$otpHash = password_hash($otp, PASSWORD_DEFAULT);



// Remove previous OTP for this email
$stmt = mysqli_prepare($conn, "DELETE FROM password_resets WHERE email = ?");
mysqli_stmt_bind_param($stmt, "s", $email);
mysqli_stmt_execute($stmt);

// Store the hashed OTP
$stmt = mysqli_prepare(
    $conn,
   "INSERT INTO password_resets (email, otp_hash, expires_at)
 VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE))"
);
mysqli_stmt_bind_param($stmt, "ss", $email, $otpHash);
mysqli_stmt_execute($stmt);

try {
    $mail = new PHPMailer(true);

    $mail->isSMTP();
    $mail->Host = "smtp.gmail.com";
    $mail->SMTPAuth = true;

    // Replace with your Gmail address
    $mail->Username = "priya1123jaya@gmail.com";

    // Replace with your 16-character Google App Password
   include_once "mail_config.php";
   $mail->Password = GMAIL_APP_PASSWORD;

    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port = 587;

    $mail->setFrom($mail->Username, "AgriAura");
    $mail->addAddress($email);

    $mail->isHTML(true);
    $mail->Subject = "AgriAura Password Reset OTP";
    $mail->Body = "
        <h2>AgriAura Password Reset</h2>
        <p>Your OTP is:</p>
        <h1>$otp</h1>
        <p>This OTP expires in 5 minutes.</p>
    ";

    $mail->send();

    echo json_encode(["status" => "success"]);

} catch (Exception $e) {
    $stmt = mysqli_prepare($conn, "DELETE FROM password_resets WHERE email = ?");
    mysqli_stmt_bind_param($stmt, "s", $email);
    mysqli_stmt_execute($stmt);

    error_log($mail->ErrorInfo);
    echo json_encode(["status" => "mail_failed"]);
}
?>
