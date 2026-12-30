
package com.priya.agriaura.network

data class PlantRecommendationResponse(
    val status: String,
    val plants: List<PlantRecommendationItem>
)
