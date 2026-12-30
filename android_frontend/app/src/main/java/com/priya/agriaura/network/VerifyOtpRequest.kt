package com.priya.agriaura.network


data class VerifyOtpRequest(
    val email: String,
    val otp: String
)