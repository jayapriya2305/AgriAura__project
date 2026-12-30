package com.priya.agriaura

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import com.priya.agriaura.model.Plant
import android.widget.Toast
import android.content.Context
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.viewmodel.compose.viewModel
import com.priya.agriaura.network.WeatherService
import com.priya.agriaura.viewmodel.AuthViewModel
import androidx.compose.material3.IconButton
import java.util.Locale
import java.util.concurrent.TimeUnit







@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MyGardenDashboardScreen(navController: NavController) {
    val context = LocalContext.current
    val viewModel: AuthViewModel = viewModel()

    val userId = remember {
        context.getSharedPreferences(
            "AgriAuraPrefs",
            Context.MODE_PRIVATE
        ).getInt("user_id", -1)
    }

    var weatherData by remember { mutableStateOf(WeatherService.getCachedWeather(context)) }

    LaunchedEffect(userId) {
        if (userId > 0) {
            viewModel.getMyGarden(userId) { plants ->
                myGarden.clear()
                myGarden.addAll(plants)
            }
        } else {
            myGarden.clear()
            Toast.makeText(context, "Please login again", Toast.LENGTH_SHORT).show()
        }
        val fetched = WeatherService.fetchLiveWeather(context)
        if (fetched != null) {
            weatherData = fetched
        }
    }

    Box(modifier = Modifier.fillMaxSize()) {

        // 🌿 Background
        Image(
            painter = painterResource(id = R.drawable.terrace_plants_bg),
            contentDescription = null,
            modifier = Modifier.fillMaxSize(),
            contentScale = ContentScale.Crop
        )

        Scaffold(
            containerColor = Color.Transparent,

            topBar = {
                TopAppBar(
                    title = { Text("My Garden 🌿") },
                    colors = TopAppBarDefaults.topAppBarColors(
                        containerColor = Color.White.copy(alpha = 0.9f)
                    )
                )
            },

            // ✅ CORRECT FAB (WORKING)
            floatingActionButton = {
                FloatingActionButton(
                    onClick = {
                        navController.navigate("create_garden")
                    },
                    containerColor = Color(0xFF16C25D)
                ) {
                    Icon(Icons.Default.Add, contentDescription = "Add Plant")
                }
            }

        ) { padding ->

            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(padding)
                    .padding(16.dp)
            ) {

                Text(
                    "Good Day 🌱",
                    fontSize = 22.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color.White
                )

                Text(
                    "Take care of your plants today!",
                    color = Color.White.copy(alpha = 0.8f)
                )

                Spacer(modifier = Modifier.height(16.dp))

                // 🌤 Weather Card
                Card(
                    shape = RoundedCornerShape(20.dp),
                    modifier = Modifier

                        .fillMaxWidth(),
                    colors = CardDefaults.cardColors(
                        containerColor = Color(0xFF16C25D)
                    )
                ) {
                    Row(
                        modifier = Modifier.padding(16.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            Icons.Default.WbSunny,
                            contentDescription = null,
                            tint = Color.White,
                            modifier = Modifier.size(40.dp)
                        )
                        Spacer(modifier = Modifier.width(12.dp))
                        Column {
                            val tempLabel = weatherData?.let {
                                String.format(Locale.US, "%.1f°C", it.temperatureC)
                            } ?: "Weather"
                            val conditionLabel = weatherData?.let {
                                "${it.condition} · ${it.city}"
                            } ?: "Tap Home to load live weather"
                            Text(tempLabel, color = Color.White, fontSize = 20.sp)
                            Text(conditionLabel, color = Color.White)
                        }
                    }
                }

                Spacer(modifier = Modifier.height(20.dp))

                Text(
                    "Your Plants",
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color.White
                )

                Spacer(modifier = Modifier.height(12.dp))

                if (myGarden.isEmpty()) {
                    EmptyGardenUI(navController)
                } else {
                    PlantGrid(
                        userId = userId,
                        viewModel = viewModel,
                        navController = navController
                    )
                }
            }
        }
    }
}

@Composable
fun EmptyGardenUI(navController: NavController) {

    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {

        Text("No plants yet 🌱", color = Color.White)

        Spacer(modifier = Modifier.height(16.dp))

        Button(
            onClick = {
                navController.navigate("create_garden")
            },
            colors = ButtonDefaults.buttonColors(
                containerColor = Color(0xFF16C25D)
            )
        ) {
            Icon(Icons.Default.Add, contentDescription = null)
            Spacer(modifier = Modifier.width(8.dp))
            Text("Add Plant")
        }
    }
}

@Composable
fun PlantGrid(
    userId: Int,
    viewModel: AuthViewModel,
    navController: NavController
) {
    LazyVerticalGrid(
        columns = GridCells.Fixed(2),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        items(myGarden.size) { index ->
            PlantCard(
                plant = myGarden[index],
                userId = userId,
                viewModel = viewModel,
                navController = navController
            )
        }
    }
}
fun getWateringText(plantingDate: String): String {
    return try {
        val formatter = java.text.SimpleDateFormat(
            "dd/MM/yyyy",
            java.util.Locale.getDefault()
        )

        formatter.isLenient = false

        val plantedDate = formatter.parse(plantingDate)
            ?: return "Watering schedule unavailable 💧"

        val today = java.util.Calendar.getInstance().apply {
            set(java.util.Calendar.HOUR_OF_DAY, 0)
            set(java.util.Calendar.MINUTE, 0)
            set(java.util.Calendar.SECOND, 0)
            set(java.util.Calendar.MILLISECOND, 0)
        }
        val planted = java.util.Calendar.getInstance().apply {
            time = plantedDate
            set(java.util.Calendar.HOUR_OF_DAY, 0)
            set(java.util.Calendar.MINUTE, 0)
            set(java.util.Calendar.SECOND, 0)
            set(java.util.Calendar.MILLISECOND, 0)
        }

        val daysSincePlant = TimeUnit.MILLISECONDS.toDays(
            today.timeInMillis - planted.timeInMillis
        ).toInt()
        val remainder = ((daysSincePlant % 2) + 2) % 2

        val nextWaterIn = if (remainder == 0) 0 else 2 - remainder

        when (nextWaterIn) {
            0 -> "Water today 💧"
            1 -> "Water tomorrow 💧"
            else -> "Water in $nextWaterIn days 💧"
        }
    } catch (e: Exception) {
        "Watering schedule unavailable 💧"
    }
}

@Composable
fun PlantCard(
    plant: Plant,
    userId: Int,
    viewModel: AuthViewModel,
    navController: NavController
) {
    val context = LocalContext.current

    Card(
        shape = RoundedCornerShape(20.dp),
        elevation = CardDefaults.cardElevation(8.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column {

            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(130.dp)
            ) {

                // ✅ Plant Image (NOT background)
                Image(
                    painter = painterResource(id = plant.image),
                    contentDescription = null,
                    modifier = Modifier.fillMaxSize(),
                    contentScale = ContentScale.Crop
                )

                Text(
                    text = plant.name,
                    color = Color.White,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier
                        .align(Alignment.BottomStart)
                        .padding(8.dp)
                )
                IconButton(
                    onClick = {
                        viewModel.deletePlant(userId, plant.id) { success ->
                            if (success) {
                                myGarden.remove(plant)
                                Toast.makeText(
                                    context,
                                    "Plant deleted successfully",
                                    Toast.LENGTH_SHORT
                                ).show()
                            } else {
                                Toast.makeText(
                                    context,
                                    "Unable to delete plant",
                                    Toast.LENGTH_SHORT
                                ).show()
                            }
                        }
                    },
                    modifier = Modifier.align(Alignment.TopEnd)
                ) {
                    Icon(
                        Icons.Default.Delete,
                        contentDescription = "Delete Plant",
                        tint = Color.Red
                    )
                }
            }

            Column(modifier = Modifier.padding(10.dp)) {

                Text(
                    getWateringText(plant.plantingDate),
                    color = Color.Gray,
                    fontSize = 12.sp
                )
                Spacer(modifier = Modifier.height(6.dp))

                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .background(Color(0xFFE8F5E9))
                        .padding(horizontal = 8.dp, vertical = 4.dp)
                ) {
                    Text(
                        "Healthy 🌿",
                        fontSize = 11.sp,
                        color = Color(0xFF2E7D32)
                    )
                }
            }
        }
    }
}