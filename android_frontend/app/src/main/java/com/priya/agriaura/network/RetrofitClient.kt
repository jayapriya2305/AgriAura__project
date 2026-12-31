package com.priya.agriaura.network

import android.content.Context
import com.priya.agriaura.utils.SecureTokenStore
import okhttp3.Interceptor
import okhttp3.OkHttpClient
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory

object RetrofitClient {

    private const val BASE_URL = "http://10.0.2.2/agriaura_api/"

    @Volatile
    private var authToken: String? = null

    fun init(context: Context) {
        authToken = SecureTokenStore.loadToken(context)
    }

    fun saveToken(context: Context, token: String?) {
        authToken = token?.takeIf { it.isNotBlank() }
        SecureTokenStore.saveToken(context, authToken)
    }

    fun setToken(token: String?) {
        authToken = token?.takeIf { it.isNotBlank() }
    }

    fun clearToken(context: Context? = null) {
        authToken = null
        if (context != null) {
            SecureTokenStore.clearToken(context)
        }
    }

    private val authInterceptor = Interceptor { chain ->
        val original = chain.request()
        val token = authToken
        val request = if (!token.isNullOrBlank()) {
            original.newBuilder()
                .header("Authorization", "Bearer $token")
                .build()
        } else {
            original
        }
        chain.proceed(request)
    }

    private val okHttpClient: OkHttpClient by lazy {
        OkHttpClient.Builder()
            .addInterceptor(authInterceptor)
            .build()
    }

    val api: ApiService by lazy {
        Retrofit.Builder()
            .baseUrl(BASE_URL)
            .client(okHttpClient)
            .addConverterFactory(GsonConverterFactory.create())
            .build()
            .create(ApiService::class.java)
    }
}
