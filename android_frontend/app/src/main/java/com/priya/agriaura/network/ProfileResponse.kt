package com.priya.agriaura.network

data class ProfileResponse(
    val status: String,
    val message: String? = null,
    val user: LoginUser? = null
)
