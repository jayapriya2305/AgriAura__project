<?php
$conn = mysqli_connect("localhost", "root", "", "agriaura_db");

if (!$conn) {
    echo json_encode(["status"=>"error","message"=>"Database connection failed"]);
}
?>
