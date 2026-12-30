package com.priya.agriaura.network

import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.POST
import retrofit2.http.Query


interface ApiService {

    // ---------- AUTH ----------

    @POST("register.php")
    suspend fun register(
        @Body request: RegisterRequest
    ): Response<RegisterResponse>

    @POST("login.php")
    suspend fun login(
        @Body request: LoginRequest
    ): Response<LoginResponse>

    @POST("forgot_password.php")
    suspend fun forgotPassword(
        @Body request: ForgotPasswordRequest
    ): Response<ForgotPasswordResponse>

    @POST("send_otp.php")
    suspend fun sendOtp(
        @Body request: ForgotPasswordRequest
    ): Response<ForgotPasswordResponse>

    @POST("verify_otp.php")
    suspend fun verifyOtp(
        @Body request: VerifyOtpRequest
    ): Response<ForgotPasswordResponse>

    @POST("reset_password.php")
    suspend fun resetPassword(
        @Body request: ResetPasswordRequest
    ): Response<ForgotPasswordResponse>

    // ---------- GARDEN SETUP ----------

    @POST("save_garden_space.php")
    suspend fun saveGardenSpace(
        @Body request: GardenSpaceRequest
    ): Response<GardenSpaceResponse>

    @POST("save_plan_space.php")
    suspend fun savePlanSpace(
        @Body request: PlanSpaceRequest
    ): Response<PlanSpaceResponse>

    @POST("save_containers.php")
    suspend fun saveContainers(
        @Body request: ContainerRequest
    ): Response<ContainerResponse>

    @POST("save_grow_preferences.php")
    suspend fun saveGrowPreferences(
        @Body request: GrowPreferenceRequest
    ): Response<GrowPreferenceResponse>

    // ---------- PLANTS ----------

    @POST("plant_recommendations.php")
    suspend fun getPlantRecommendations(
        @Body request: PlantRecommendationRequest
    ): Response<PlantRecommendationResponse>

    @GET("get_recommended_crops.php")
    suspend fun getRecommendedCrops(
        @Query("ph") ph: Float,
        @Query("texture") texture: String,
        @Query("district") district: String
    ): Response<RecommendedCropsResponse>

    @GET("get_crop_details.php")
    suspend fun getCropDetails(
        @Query("crop_name") cropName: String
    ): Response<CropDetailResponse>

    @POST("add_plant.php")
    suspend fun addPlant(
        @Body request: AddPlantRequest
    ): Response<AddPlantResponse>

    @GET("get_my_garden.php")
    suspend fun getMyGarden(
        @Query("user_id") userId: Int
    ): Response<MyGardenResponse>

    @POST("delete_plant.php")
    suspend fun deletePlant(
        @Body request: DeletePlantRequest
    ): Response<DeletePlantResponse>

    // ---------- PROFILE ----------

    @GET("get_profile.php")
    suspend fun getProfile(
        @Query("user_id") userId: Int
    ): Response<ProfileResponse>

    @POST("update_profile.php")
    suspend fun updateProfile(
        @Body request: UpdateProfileRequest
    ): Response<ProfileResponse>

    @POST("delete_account.php")
    suspend fun deleteAccount(
        @Body request: DeleteAccountRequest
    ): Response<DeleteAccountResponse>

    // ---------- CALENDAR EVENTS ----------

    @GET("get_calendar_events.php")
    suspend fun getCalendarEvents(
        @Query("user_id") userId: Int
    ): Response<CalendarEventsResponse>

    @POST("save_calendar_event.php")
    suspend fun saveCalendarEvent(
        @Body request: SaveCalendarEventRequest
    ): Response<SaveCalendarEventResponse>

    @POST("delete_calendar_event.php")
    suspend fun deleteCalendarEvent(
        @Body request: DeleteCalendarEventRequest
    ): Response<DeleteCalendarEventResponse>


}
