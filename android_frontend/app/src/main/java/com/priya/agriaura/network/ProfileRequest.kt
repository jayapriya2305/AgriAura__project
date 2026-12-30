package com.priya.agriaura.network

data class UpdateProfileRequest(
    val user_id: Int,
    val name: String,
    val phone: String
)
