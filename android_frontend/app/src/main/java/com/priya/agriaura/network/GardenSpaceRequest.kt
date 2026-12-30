
package com.priya.agriaura.network

data class GardenSpaceRequest(
    val user_id: Int,
    val space_type: String,
    val length: Double,
    val width: Double,
    val height: Double,
    val unit: String
)
