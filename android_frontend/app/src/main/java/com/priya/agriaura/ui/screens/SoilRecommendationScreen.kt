package com.priya.agriaura

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import androidx.navigation.compose.rememberNavController
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.viewmodel.compose.viewModel
import com.priya.agriaura.viewmodel.AuthViewModel
import com.priya.agriaura.network.RecommendedCrop
import androidx.compose.foundation.clickable

// Data class for crop details including ideal conditions

@Composable
fun SoilRecommendationScreen(
    navController: NavController,
    phValue: Float,
    district: String,
    texture: String
) {
    val authViewModel: AuthViewModel = viewModel()
    val context = LocalContext.current

    var recommendedCrops by remember {
        mutableStateOf<List<RecommendedCrop>>(emptyList())
    }

    var isLoading by remember { mutableStateOf(true) }
    var hasError by remember { mutableStateOf(false) }
    LaunchedEffect(phValue, district, texture) {
        isLoading = true
        hasError = false

        authViewModel.getRecommendedCrops(
            phValue,
            texture,
            district
        ) { response ->

            if (response?.success == true) {
                recommendedCrops = response.data
                hasError = false
            } else {
                recommendedCrops = emptyList()
                hasError = true
            }

            isLoading = false
        }
    }
    // Filter crops based on pH and texture


    Box(modifier = Modifier.fillMaxSize()) {

        Image(
            painter = painterResource(id = R.drawable.soil_bg),
            contentDescription = null,
            modifier = Modifier.fillMaxSize(),
            contentScale = ContentScale.Crop
        )

        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Color(0x88000000))
        )

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {

            Text(
                text = "Recommended Crops",
                fontSize = 24.sp,
                fontWeight = FontWeight.Bold,
                color = Color.White
            )

            Spacer(modifier = Modifier.height(4.dp))

            Text(
                text = "Based on pH $phValue, $texture texture in $district",
                fontSize = 14.sp,
                color = Color.White.copy(alpha = 0.8f)
            )

            Spacer(modifier = Modifier.height(16.dp))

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
                        Text(
                            "Unable to load crops. Please try again.",
                            color = Color.White,
                            textAlign = TextAlign.Center
                        )
                    }
                }

                recommendedCrops.isEmpty() -> {
                    Box(
                        modifier = Modifier.fillMaxSize(),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            "No suitable crops found for the selected conditions.",
                            color = Color.White,
                            fontSize = 16.sp,
                            textAlign = TextAlign.Center,
                            modifier = Modifier.padding(32.dp)
                        )
                    }
                }

                else -> {
                    LazyVerticalGrid(
                        columns = GridCells.Fixed(2),
                        modifier = Modifier.fillMaxSize(),
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        items(recommendedCrops) { crop ->
                            val imageRes = when (crop.image_name.lowercase()) {
                                "crop_tomato" -> R.drawable.crop_tomato
                                "crop_carrot" -> R.drawable.crop_carrot
                                "crop_paddy" -> R.drawable.crop_paddy
                                "crop_potato" -> R.drawable.crop_potato
                                "crop_spinach" -> R.drawable.crop_spinach
                                "crop_wheat" -> R.drawable.crop_wheat
                                "crop_onion" -> R.drawable.crop_onion
                                "crop_cabbage" -> R.drawable.crop_cabbage
                                "crop_banana" -> R.drawable.crop_banana
                                "crop_garlic" -> R.drawable.crop_garlic
                                "crop_turmeric" -> R.drawable.crop_turmeric
                                "crop_raddish" -> R.drawable.crop_raddish
                                "crop_brinjal" -> R.drawable.crop_brinjal
                                "crop_sugarcane" -> R.drawable.crop_sugarcane
                                "crop_chili" -> R.drawable.chili

                                "crop_cucumber" -> R.drawable.cucumber
                                "crop_beans" -> R.drawable.beans
                                "crop_coriander" -> R.drawable.coriander
                                "crop_mint" -> R.drawable.mint
                                "crop_tulsi" -> R.drawable.tulsi
                                "crop_rose" -> R.drawable.rose
                                "crop_sunflower" -> R.drawable.sunflower
                                else -> R.drawable.crop_tomato
                            }

                            RecommendedCropCard(
                                crop = crop,
                                imageRes = imageRes,
                                onClick = {
                                    val encodedName = android.net.Uri.encode(crop.crop_name)
                                    navController.navigate("crop_detail/$encodedName/$imageRes")
                                }
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun RecommendedCropCard(
    crop: RecommendedCrop,
    imageRes: Int,
    onClick: () -> Unit
){
    Card(
        modifier = Modifier.clickable { onClick() },
        shape = RoundedCornerShape(16.dp),

        colors = CardDefaults.cardColors(
            containerColor = Color.White.copy(alpha = 0.9f)
        ),
        elevation = CardDefaults.cardElevation(4.dp)
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.fillMaxWidth()
        ) {

            Image(
                painter = painterResource(id = imageRes),
                contentDescription = crop.crop_name,
                contentScale = ContentScale.Crop,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(120.dp)
                    .clip(
                        RoundedCornerShape(
                            topStart = 16.dp,
                            topEnd = 16.dp
                        )
                    )
            )

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = crop.crop_name,
                fontWeight = FontWeight.Bold,
                fontSize = 16.sp,
                color = Color.Black,
                modifier = Modifier.padding(bottom = 8.dp)
            )
        }
    }
}

@Preview(showBackground = true)
@Composable
fun SoilRecommendationScreenPreview() {
    SoilRecommendationScreen(
        navController = rememberNavController(),
        phValue = 6.5f,
        district = "Vellore",
        texture = "Loamy"
    )
}
