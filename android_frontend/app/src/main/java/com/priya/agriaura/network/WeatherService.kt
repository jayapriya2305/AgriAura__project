package com.priya.agriaura.network

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.location.Geocoder
import android.location.Location
import android.location.LocationManager
import androidx.core.content.ContextCompat
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.util.Locale

data class WeatherData(
    val city: String,
    val temperatureC: Double,
    val humidityPercent: Int,
    val condition: String,
    val latitude: Double,
    val longitude: Double
) {
    fun formattedSummary(): String {
        val tempText = String.format(Locale.US, "%.1f", temperatureC)
        return "$condition · ${tempText}°C · \uD83D\uDCA7${humidityPercent}%"
    }
}

object WeatherService {

    private const val PREFS_NAME = "AgriAuraPrefs"
    private const val KEY_CITY = "weather_city"
    private const val KEY_TEMP = "weather_temp"
    private const val KEY_HUMIDITY = "weather_humidity"
    private const val KEY_CONDITION = "weather_condition"
    private const val KEY_LAT = "weather_lat"
    private const val KEY_LON = "weather_lon"
    private const val KEY_CUSTOM_CITY = "weather_custom_city"

    private const val DEFAULT_CITY = "Vellore"
    private const val DEFAULT_LAT = 12.9165
    private const val DEFAULT_LON = 79.1325

    fun getCachedWeather(context: Context): WeatherData? {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        if (!prefs.contains(KEY_TEMP)) return null
        return WeatherData(
            city = prefs.getString(KEY_CITY, DEFAULT_CITY) ?: DEFAULT_CITY,
            temperatureC = prefs.getFloat(KEY_TEMP, 30.7f).toDouble(),
            humidityPercent = prefs.getInt(KEY_HUMIDITY, 55),
            condition = prefs.getString(KEY_CONDITION, "Sunny") ?: "Sunny",
            latitude = prefs.getFloat(KEY_LAT, DEFAULT_LAT.toFloat()).toDouble(),
            longitude = prefs.getFloat(KEY_LON, DEFAULT_LON.toFloat()).toDouble()
        )
    }

    private fun saveCachedWeather(context: Context, data: WeatherData) {
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_CITY, data.city)
            .putFloat(KEY_TEMP, data.temperatureC.toFloat())
            .putInt(KEY_HUMIDITY, data.humidityPercent)
            .putString(KEY_CONDITION, data.condition)
            .putFloat(KEY_LAT, data.latitude.toFloat())
            .putFloat(KEY_LON, data.longitude.toFloat())
            .apply()
    }

    fun saveCustomCity(context: Context, city: String?) {
        val editor = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit()
        if (city.isNullOrBlank()) {
            editor.remove(KEY_CUSTOM_CITY)
        } else {
            editor.putString(KEY_CUSTOM_CITY, city.trim())
        }
        editor.apply()
    }

    fun getCustomCity(context: Context): String? {
        return context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .getString(KEY_CUSTOM_CITY, null)
            ?.takeIf { it.isNotBlank() }
    }

    fun hasLocationPermission(context: Context): Boolean {
        val fine = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.ACCESS_FINE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        val coarse = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.ACCESS_COARSE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        return fine || coarse
    }

    suspend fun fetchLiveWeather(
        context: Context,
        preferredCity: String? = null
    ): WeatherData? = withContext(Dispatchers.IO) {
        try {
            val cityQuery = preferredCity?.trim()?.takeIf { it.isNotEmpty() }
                ?: getCustomCity(context)

            val coords: Triple<Double, Double, String> = when {
                cityQuery != null -> {
                    geocodeCity(cityQuery) ?: return@withContext null
                }
                else -> {
                    val deviceLoc = getLastKnownLocation(context)
                    if (deviceLoc != null) {
                        val cityName = reverseGeocodeCity(
                            context,
                            deviceLoc.latitude,
                            deviceLoc.longitude
                        ) ?: DEFAULT_CITY
                        Triple(deviceLoc.latitude, deviceLoc.longitude, cityName)
                    } else {
                        Triple(DEFAULT_LAT, DEFAULT_LON, DEFAULT_CITY)
                    }
                }
            }

            val urlStr = String.format(
                Locale.US,
                "https://api.open-meteo.com/v1/forecast?latitude=%.4f&longitude=%.4f&current=temperature_2m,relative_humidity_2m,weather_code&timezone=auto",
                coords.first,
                coords.second
            )

            val jsonStr = httpGet(urlStr) ?: return@withContext null
            val root = JSONObject(jsonStr)
            val current = root.optJSONObject("current") ?: return@withContext null

            val temp = current.optDouble("temperature_2m", Double.NaN)
            val humidity = current.optInt("relative_humidity_2m", -1)
            val code = current.optInt("weather_code", 0)

            if (temp.isNaN() || humidity < 0) return@withContext null

            val result = WeatherData(
                city = coords.third,
                temperatureC = temp,
                humidityPercent = humidity,
                condition = mapWeatherCode(code),
                latitude = coords.first,
                longitude = coords.second
            )
            saveCachedWeather(context, result)
            result
        } catch (e: Exception) {
            null
        }
    }

    private fun geocodeCity(cityName: String): Triple<Double, Double, String>? {
        return try {
            val encoded = URLEncoder.encode(cityName, "UTF-8")
            val urlStr = "https://geocoding-api.open-meteo.com/v1/search?name=$encoded&count=1&format=json"
            val jsonStr = httpGet(urlStr) ?: return null
            val root = JSONObject(jsonStr)
            val results = root.optJSONArray("results") ?: return null
            if (results.length() == 0) return null
            val first = results.getJSONObject(0)
            val lat = first.getDouble("latitude")
            val lon = first.getDouble("longitude")
            val resolvedName = first.optString("name", cityName)
            Triple(lat, lon, resolvedName)
        } catch (e: Exception) {
            null
        }
    }

    @SuppressLint("MissingPermission")
    private fun getLastKnownLocation(context: Context): Location? {
        if (!hasLocationPermission(context)) return null
        return try {
            val manager = context.getSystemService(Context.LOCATION_SERVICE) as? LocationManager
                ?: return null
            val providers = listOf(
                LocationManager.GPS_PROVIDER,
                LocationManager.NETWORK_PROVIDER,
                LocationManager.PASSIVE_PROVIDER
            )
            var bestLocation: Location? = null
            for (provider in providers) {
                if (runCatching { manager.isProviderEnabled(provider) }.getOrDefault(false)) {
                    val loc = runCatching { manager.getLastKnownLocation(provider) }.getOrNull()
                    if (loc != null && (bestLocation == null || loc.time > bestLocation.time)) {
                        bestLocation = loc
                    }
                }
            }
            bestLocation
        } catch (e: Exception) {
            null
        }
    }

    @Suppress("DEPRECATION")
    private fun reverseGeocodeCity(context: Context, lat: Double, lon: Double): String? {
        return try {
            if (!Geocoder.isPresent()) return null
            val geocoder = Geocoder(context, Locale.getDefault())
            val addresses = geocoder.getFromLocation(lat, lon, 1)
            val addr = addresses?.firstOrNull() ?: return null
            addr.locality ?: addr.subAdminArea ?: addr.adminArea
        } catch (e: Exception) {
            null
        }
    }

    private fun httpGet(urlStr: String): String? {
        var connection: HttpURLConnection? = null
        return try {
            connection = (URL(urlStr).openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = 8000
                readTimeout = 8000
                setRequestProperty("Accept", "application/json")
            }
            if (connection.responseCode in 200..299) {
                connection.inputStream.bufferedReader().use { it.readText() }
            } else {
                null
            }
        } catch (e: Exception) {
            null
        } finally {
            connection?.disconnect()
        }
    }

    private fun mapWeatherCode(code: Int): String = when (code) {
        0 -> "Sunny"
        1 -> "Mainly Clear"
        2 -> "Partly Cloudy"
        3 -> "Cloudy"
        45, 48 -> "Foggy"
        51, 53, 55, 56, 57 -> "Drizzle"
        61, 63, 65, 66, 67 -> "Rain"
        71, 73, 75, 77 -> "Snow"
        80, 81, 82 -> "Rain Showers"
        85, 86 -> "Snow Showers"
        95, 96, 99 -> "Thunderstorm"
        else -> "Clear"
    }
}
