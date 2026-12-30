package com.priya.agriaura.ui.screens

import android.Manifest
import android.widget.Toast
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import com.priya.agriaura.R
import com.priya.agriaura.network.WeatherService
import kotlinx.coroutines.launch

@Composable
fun HomeScreen(navController: NavController) {

    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    var weatherData by remember { mutableStateOf(WeatherService.getCachedWeather(context)) }
    var isWeatherLoading by remember { mutableStateOf(false) }
    var weatherError by remember { mutableStateOf(false) }
    var showCityDialog by remember { mutableStateOf(false) }
    var cityInput by remember { mutableStateOf(WeatherService.getCustomCity(context) ?: "") }

    fun loadWeather(preferredCity: String? = null) {
        scope.launch {
            isWeatherLoading = true
            weatherError = false
            val fetched = WeatherService.fetchLiveWeather(context, preferredCity)
            if (fetched != null) {
                weatherData = fetched
            } else {
                weatherError = weatherData == null
                if (preferredCity != null) {
                    Toast.makeText(
                        context,
                        "Could not find weather for \"$preferredCity\"",
                        Toast.LENGTH_SHORT
                    ).show()
                } else if (weatherData != null) {
                    Toast.makeText(
                        context,
                        "Unable to refresh weather. Showing saved data.",
                        Toast.LENGTH_SHORT
                    ).show()
                }
            }
            isWeatherLoading = false
        }
    }

    val locationPermissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestMultiplePermissions()
    ) {
        loadWeather()
    }

    LaunchedEffect(Unit) {
        val hasCustomCity = WeatherService.getCustomCity(context) != null
        if (!hasCustomCity && !WeatherService.hasLocationPermission(context)) {
            locationPermissionLauncher.launch(
                arrayOf(
                    Manifest.permission.ACCESS_COARSE_LOCATION,
                    Manifest.permission.ACCESS_FINE_LOCATION
                )
            )
        } else {
            loadWeather()
        }
    }

    if (showCityDialog) {
        AlertDialog(
            onDismissRequest = { showCityDialog = false },
            title = { Text("Update Weather Location") },
            text = {
                OutlinedTextField(
                    value = cityInput,
                    onValueChange = { cityInput = it },
                    label = { Text("City name (leave blank for GPS)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
            },
            confirmButton = {
                TextButton(
                    onClick = {
                        val trimmed = cityInput.trim()
                        showCityDialog = false
                        if (trimmed.isEmpty()) {
                            WeatherService.saveCustomCity(context, null)
                            loadWeather(null)
                        } else {
                            WeatherService.saveCustomCity(context, trimmed)
                            loadWeather(trimmed)
                        }
                    }
                ) {
                    Text("Update")
                }
            },
            dismissButton = {
                TextButton(
                    onClick = {
                        showCityDialog = false
                        loadWeather()
                    }
                ) {
                    Text("Refresh")
                }
            }
        )
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
    ) {
        Image(
            painter = painterResource(id = R.drawable.`home_bg`),
            contentDescription = null,
            modifier = Modifier.fillMaxSize(),
            contentScale = ContentScale.Crop
        )
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 16.dp, vertical = 16.dp)
                .verticalScroll(rememberScrollState())
        ) {

            // ---------- TOP ICONS ----------
            Row(
                modifier = Modifier
                    .fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Image(
                        painter = painterResource(id = R.drawable.icon_calendar),
                        contentDescription = "Calendar",
                        modifier = Modifier.size(30.dp).clickable { navController.navigate("calendar") }
                    )
                }

                Row(verticalAlignment = Alignment.CenterVertically) {
                    Image(
                        painter = painterResource(id = R.drawable.icon_notification),
                        contentDescription = "Notifications",
                        modifier = Modifier.size(30.dp)
                    )
                    Spacer(modifier = Modifier.width(12.dp))
                    Image(
                        painter = painterResource(id = R.drawable.icon_profile),
                        contentDescription = "Profile",
                        modifier = Modifier
                            .size(27.dp)
                            .clickable { navController.navigate("profile")                            }
                    )
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            // ---------- WEATHER CARD ----------
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable {
                        cityInput = WeatherService.getCustomCity(context)
                            ?: weatherData?.city
                            ?: ""
                        showCityDialog = true
                    },
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = Color(0xFFD9F6FF)),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Image(
                        painter = painterResource(id = R.drawable.icon_weather),
                        contentDescription = "Weather",
                        modifier = Modifier.size(32.dp)
                    )
                    Spacer(modifier = Modifier.width(12.dp))

                    Column {
                        val titleText = when {
                            weatherData != null -> "Weather in ${weatherData!!.city}"
                            weatherError -> "Weather unavailable"
                            else -> "Weather"
                        }
                        val summaryText = when {
                            isWeatherLoading && weatherData == null -> "Loading live weather..."
                            weatherData != null -> weatherData!!.formattedSummary()
                            weatherError -> "No internet or service error · Tap to retry"
                            else -> "Loading live weather..."
                        }
                        Text(
                            text = titleText,
                            fontWeight = FontWeight.Bold,
                            fontSize = 15.sp,
                            color = Color(0xFF1D3B53)
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = summaryText,
                            fontSize = 13.sp,
                            color = Color(0xFF1D3B53)
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(18.dp))

            // ---------- FEATURE GRID ----------
            Column {

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    FeatureCard(
                        title = "Terrace Gardening",
                        imageRes = R.drawable.terrace_gardening,
                        onClick = { navController.navigate("terrace_intro") }
                    )

                    FeatureCard(
                        title = "Disease Detection",
                        imageRes = R.drawable.disease_detection,
                        onClick = { navController.navigate("disease_detection") }
                    )

                }

                Spacer(modifier = Modifier.height(14.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    FeatureCard(
                        title = "Crops",
                        imageRes = R.drawable.crops,
                        onClick = { navController.navigate("recommended_crops") }
                    )

                    FeatureCard(
                        title = "Soil Analysis",
                        imageRes = R.drawable.soil_analysis,
                        onClick = { navController.navigate("soil_analysis") }
                    )

                }
            }

            Spacer(modifier = Modifier.height(18.dp))

            // ---------- TIP CARD ----------
            TipCard(
                title = "Tip!",
                message = "Water early morning for better soil moisture."
            )

            Spacer(modifier = Modifier.height(24.dp))
        }
    }
}

/* ================== REUSABLE CARDS ================== */

// Feature card used for Terrace / Detection / Crops / Soil
@Composable
fun RowScope.FeatureCard(
    title: String,
    imageRes: Int,
    onClick: (() -> Unit)? = null
) {
    val cardModifier = if (onClick != null) {
        Modifier
            .weight(1f)
            .height(210.dp)
            .clickable { onClick() }
    } else {
        Modifier
            .weight(1f)
            .height(210.dp)
    }

    Card(
        modifier = cardModifier,
        shape = RoundedCornerShape(24.dp),
        colors = CardDefaults.cardColors(containerColor = Color(0xFFF6FFF5)),
        elevation = CardDefaults.cardElevation(defaultElevation = 4.dp)
    ) {
        Column {
            Image(
                painter = painterResource(id = imageRes),
                contentDescription = title,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(150.dp),
                contentScale = ContentScale.Crop
            )

            Spacer(modifier = Modifier.height(8.dp))

            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 8.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = title,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = Color.Black
                )
            }
        }
    }
}

@Composable
fun TipCard(
    title: String,
    message: String,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(24.dp),
        colors = CardDefaults.cardColors(containerColor = Color(0xFFFFF3C1)),
        elevation = CardDefaults.cardElevation(defaultElevation = 3.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 12.dp)
        ) {
            Text(
                text = title,
                color = Color(0xFFFF9800),
                fontWeight = FontWeight.Bold,
                fontSize = 16.sp
            )
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = message,
                color = Color.Black,
                fontSize = 14.sp
            )
        }
    }
}
