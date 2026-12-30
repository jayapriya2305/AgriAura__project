package com.priya.agriaura.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavHostController
import androidx.compose.runtime.*
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.viewmodel.compose.viewModel
import com.priya.agriaura.viewmodel.AuthViewModel
import com.priya.agriaura.network.CropData

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CropDetailScreen(
    navController: NavHostController,
    cropName: String?,
    imageRes: Int
) {
    val authViewModel: AuthViewModel = viewModel()
    val context = LocalContext.current

    var crop by remember {
        mutableStateOf<CropData?>(null)
    }

    var isLoading by remember { mutableStateOf(true) }
    var hasError by remember { mutableStateOf(false) }

    LaunchedEffect(cropName) {
        if (cropName.isNullOrBlank()) {
            hasError = true
            isLoading = false
        } else {
            authViewModel.getCropDetails(cropName) { response ->
                if (response?.success == true) {
                    crop = response.data
                    hasError = false
                } else {
                    hasError = true
                }
                isLoading = false
            }
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(crop?.crop_name ?: cropName ?: "Crop Details") },
                navigationIcon = {
                    IconButton(onClick = { navController.popBackStack() }) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = Color(0xFFE8F5E9)
                )
            )
        }
    ) {
        when {
            isLoading -> {
                Box(
                    modifier = Modifier.fillMaxSize(),
                    contentAlignment = Alignment.Center
                ) {
                    CircularProgressIndicator()
                }
            }

            hasError -> {
                Box(
                    modifier = Modifier.fillMaxSize(),
                    contentAlignment = Alignment.Center
                ) {
                    Text("Unable to load crop details")
                }
            }

            crop == null -> {
                Box(
                    modifier = Modifier.fillMaxSize(),
                    contentAlignment = Alignment.Center
                ) {
                    Text("Crop not found")
                }
            }

            else -> {
                val cropData = crop!!

                val databaseImage = context.resources.getIdentifier(
                    cropData.image_name,
                    "drawable",
                    context.packageName
                )

                val finalImage = if (databaseImage != 0) {
                    databaseImage
                } else {
                    imageRes
                }

                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(it)
                        .verticalScroll(rememberScrollState())
                ) {
                    Image(
                        painter = painterResource(id = finalImage),
                        contentDescription = null,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(250.dp),
                        contentScale = ContentScale.Crop
                    )

                    Column(modifier = Modifier.padding(16.dp)) {
                        Text(
                            cropData.crop_name,
                            fontSize = 24.sp,
                            fontWeight = FontWeight.Bold
                        )

                        Spacer(modifier = Modifier.height(16.dp))

                        InfoRow("Soil Type", cropData.soil_type)
                        InfoRow("Season", cropData.season)
                        InfoRow("Water & Sunlight", cropData.water_sunlight)
                        InfoRow("Fertilizer", cropData.fertilizer)
                    }
                }
            }
        }
        }
    }


@Composable
private fun InfoRow(label: String, value: String) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 8.dp)
    ) {
        Text(
            text = label,
            fontWeight = FontWeight.Bold,
            modifier = Modifier.weight(0.4f)
        )
        Text(
            text = value,
            modifier = Modifier.weight(0.6f)
        )
    }
}
