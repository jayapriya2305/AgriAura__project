package com.priya.agriaura.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.priya.agriaura.model.Plant
import com.priya.agriaura.network.*
import kotlinx.coroutines.launch
import com.priya.agriaura.R
import com.priya.agriaura.model.plantList


class AuthViewModel : ViewModel() {

    // ================= AUTH =================

    fun register(
        request: RegisterRequest,
        onResult: (String) -> Unit
    ) {
        viewModelScope.launch {
            try {
                val response = RetrofitClient.api.register(request)
                onResult(response.body()?.status ?: "error")
            } catch (e: Exception) {
                onResult("network_error")
            }
        }
    }

    fun login(
        request: LoginRequest,
        onResult: (LoginResponse?) -> Unit
    ) {
        viewModelScope.launch {
            try {
                onResult(RetrofitClient.api.login(request).body())
            } catch (e: Exception) {
                onResult(null)
            }
        }
    }

    fun forgotPassword(
        request: ForgotPasswordRequest,
        onResult: (String) -> Unit
    ) {
        viewModelScope.launch {
            try {
                val response = RetrofitClient.api.forgotPassword(request)
                onResult(response.body()?.status ?: "error")
            } catch (e: Exception) {
                onResult("network_error")
            }
        }
    }

    // Send OTP to email
    fun sendOtp(
        request: ForgotPasswordRequest,
        onResult: (String) -> Unit
    ) {
        viewModelScope.launch {
            try {
                val response = RetrofitClient.api.sendOtp(request)
                onResult(response.body()?.status ?: "error")
            } catch (e: Exception) {
                onResult("network_error")
            }
        }
    }

    // Verify OTP
    fun verifyOtp(
        request: VerifyOtpRequest,
        onResult: (String) -> Unit
    ) {
        viewModelScope.launch {
            try {
                val response = RetrofitClient.api.verifyOtp(request)
                onResult(response.body()?.status ?: "error")
            } catch (e: Exception) {
                onResult("network_error")
            }
        }
    }

    // Reset Password
    fun resetPassword(
        request: ResetPasswordRequest,
        onResult: (String) -> Unit
    ) {
        viewModelScope.launch {
            try {
                val response = RetrofitClient.api.resetPassword(request)
                onResult(response.body()?.status ?: "error")
            } catch (e: Exception) {
                onResult("network_error")
            }
        }
    }

    // ================= GARDEN SETUP =================

    fun saveGardenSpace(
        request: GardenSpaceRequest,
        onResult: (String) -> Unit
    ) {
        viewModelScope.launch {
            try {
                val response = RetrofitClient.api.saveGardenSpace(request)
                if (response.isSuccessful) {
                    onResult(response.body()?.status ?: "error")
                } else {
                    onResult("error")
                }
            } catch (e: Exception) {
                onResult("network_error")
            }
        }
    }

    fun savePlanSpace(
        request: PlanSpaceRequest,
        onResult: (String) -> Unit
    ) {
        viewModelScope.launch {
            try {
                val response = RetrofitClient.api.savePlanSpace(request)
                if (response.isSuccessful) {
                    onResult(response.body()?.status ?: "error")
                } else {
                    onResult("error")
                }
            } catch (e: Exception) {
                onResult("network_error")
            }
        }
    }

    fun saveContainers(
        request: ContainerRequest,
        onResult: (String) -> Unit
    ) {
        viewModelScope.launch {
            try {
                val response = RetrofitClient.api.saveContainers(request)

                if (response.isSuccessful) {
                    onResult(response.body()?.status ?: "Empty response")
                } else {
                    onResult(
                        "HTTP ${response.code()}: ${response.errorBody()?.string()}"
                    )
                }
            } catch (e: Exception) {
                onResult("Network error: ${e.message}")
            }
        }
    }

    fun saveGrowPreferences(
        request: GrowPreferenceRequest,
        onResult: (String) -> Unit
    ) {
        viewModelScope.launch {
            try {
                val response = RetrofitClient.api.saveGrowPreferences(request)
                if (response.isSuccessful) {
                    onResult(response.body()?.status ?: "error")
                } else {
                    onResult("error")
                }
            } catch (e: Exception) {
                onResult("network_error")
            }
        }
    }

    // ================= PLANT RECOMMENDATIONS =================

    fun getPlantRecommendations(
        request: PlantRecommendationRequest,
        onResult: (List<PlantRecommendationItem>) -> Unit
    ) {
        viewModelScope.launch {
            try {
                val response = RetrofitClient.api.getPlantRecommendations(request)

                if (response.isSuccessful && response.body()?.status == "success") {
                    onResult(response.body()?.plants ?: emptyList())
                } else {
                    onResult(emptyList())
                }
            } catch (e: Exception) {
                onResult(emptyList())
            }
        }
    }

    fun getRecommendedCrops(
        ph: Float,
        texture: String,
        district: String,
        onResult: (RecommendedCropsResponse?) -> Unit
    ) {
        viewModelScope.launch {
            try {
                onResult(
                    RetrofitClient.api
                        .getRecommendedCrops(ph, texture, district)
                        .body()
                )
            } catch (e: Exception) {
                onResult(null)
            }
        }
    }

    fun getCropDetails(
        cropName: String,
        onResult: (CropDetailResponse?) -> Unit
    ) {
        viewModelScope.launch {
            try {
                onResult(
                    RetrofitClient.api
                        .getCropDetails(cropName)
                        .body()
                )
            } catch (e: Exception) {
                onResult(null)
            }
        }
    }

    // ================= MY GARDEN =================

    // ================= MY GARDEN =================
    fun getMyGarden(
        userId: Int,
        onResult: (List<Plant>) -> Unit
    ) {
        viewModelScope.launch {
            try {
                val response = RetrofitClient.api.getMyGarden(userId)

                if (response.isSuccessful && response.body()?.success == true) {

                    val plants = response.body()?.plants?.map { item ->

                        val localPlant = plantList.find {
                            it.name.equals(item.plant_name, ignoreCase = true)
                        }

                        localPlant?.copy(
                            id = item.id,
                            area = item.area,
                            container = item.container,
                            plantingDate = item.planting_date,
                            lightRequirement = item.light_requirement,
                            careLevel = item.care_level
                        ) ?: Plant(
                            id = item.id,
                            name = item.plant_name,
                            category = item.category,
                            area = item.area,
                            container = item.container,
                            plantingDate = item.planting_date,
                            lightRequirement = item.light_requirement,
                            careLevel = item.care_level,
                            image = R.drawable.tomato
                        )
                    } ?: emptyList()

                    onResult(plants)

                } else {
                    onResult(emptyList())
                }

            } catch (e: Exception) {
                onResult(emptyList())
            }
        }
    }

    fun deletePlant(
        userId: Int,
        plantId: Int,
        onResult: (Boolean) -> Unit
    ) {
        viewModelScope.launch {
            try {
                val response = RetrofitClient.api.deletePlant(
                    DeletePlantRequest(
                        user_id = userId,
                        plant_id = plantId
                    )
                )

                onResult(
                    response.isSuccessful &&
                            response.body()?.success == true
                )
            } catch (e: Exception) {
                onResult(false)
            }
        }
    }


    fun addPlant(
        request: AddPlantRequest,
        onResult: (String) -> Unit
    ) {
        viewModelScope.launch {
            try {
                val response = RetrofitClient.api.addPlant(request)
                if (response.isSuccessful && response.body()?.success == true) {
                    onResult("success")
                } else {
                    onResult("error")
                }
            } catch (e: Exception) {
                onResult("network_error")
            }
        }
    }

    // ================= PROFILE =================

    fun getProfile(
        userId: Int,
        onResult: (ProfileResponse?) -> Unit
    ) {
        viewModelScope.launch {
            try {
                val response = RetrofitClient.api.getProfile(userId)
                onResult(response.body())
            } catch (e: Exception) {
                onResult(null)
            }
        }
    }

    fun updateProfile(
        request: UpdateProfileRequest,
        onResult: (ProfileResponse?) -> Unit
    ) {
        viewModelScope.launch {
            try {
                val response = RetrofitClient.api.updateProfile(request)
                onResult(response.body())
            } catch (e: Exception) {
                onResult(null)
            }
        }
    }

    fun deleteAccount(
        userId: Int,
        onResult: (DeleteAccountResponse?) -> Unit
    ) {
        viewModelScope.launch {
            try {
                val response = RetrofitClient.api.deleteAccount(DeleteAccountRequest(userId))
                onResult(response.body())
            } catch (e: Exception) {
                onResult(null)
            }
        }
    }

    // ================= CALENDAR EVENTS =================

    fun getCalendarEvents(
        userId: Int,
        onResult: (CalendarEventsResponse?) -> Unit
    ) {
        viewModelScope.launch {
            try {
                val response = RetrofitClient.api.getCalendarEvents(userId)
                onResult(response.body())
            } catch (e: Exception) {
                onResult(null)
            }
        }
    }

    fun saveCalendarEvent(
        request: SaveCalendarEventRequest,
        onResult: (SaveCalendarEventResponse?) -> Unit
    ) {
        viewModelScope.launch {
            try {
                val response = RetrofitClient.api.saveCalendarEvent(request)
                onResult(response.body())
            } catch (e: Exception) {
                onResult(null)
            }
        }
    }

    fun deleteCalendarEvent(
        userId: Int,
        eventId: Int,
        onResult: (DeleteCalendarEventResponse?) -> Unit
    ) {
        viewModelScope.launch {
            try {
                val response = RetrofitClient.api.deleteCalendarEvent(
                    DeleteCalendarEventRequest(user_id = userId, event_id = eventId)
                )
                onResult(response.body())
            } catch (e: Exception) {
                onResult(null)
            }
        }
    }
}


