package com.priya.agriaura.network

data class LoginResponse(
    val status: String,
    val user: LoginUser? = null,
    val token: String? = null
)

data class LoginUser(
    val id: Int,
    val name: String,
    val username: String,
    val email: String,
    val phone: String
)