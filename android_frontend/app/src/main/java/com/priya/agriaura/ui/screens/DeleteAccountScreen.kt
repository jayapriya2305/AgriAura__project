package com.priya.agriaura.ui.screens

import android.content.Context
import android.widget.Toast
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavController
import com.priya.agriaura.network.RetrofitClient
import com.priya.agriaura.viewmodel.AuthViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DeleteAccountScreen(navController: NavController) {

    val context = LocalContext.current
    val viewModel: AuthViewModel = viewModel()
    val prefs = remember {
        context.getSharedPreferences("AgriAuraPrefs", Context.MODE_PRIVATE)
    }
    val userId = remember { prefs.getInt("user_id", -1) }

    var confirmationText by remember { mutableStateOf("") }
    var isDeleting by remember { mutableStateOf(false) }
    val isButtonEnabled = confirmationText.equals("DELETE", ignoreCase = true) && !isDeleting

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Delete Account", fontWeight = FontWeight.Bold) },
                navigationIcon = {
                    IconButton(onClick = { navController.popBackStack() }) {
                        Icon(
                            Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = "Back"
                        )
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = Color(0xFFB4E7B6),
                    titleContentColor = Color.Black,
                    navigationIconContentColor = Color.Black
                )
            )
        }
    ) { paddingValues ->

        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(Color(0xFFB4E7B6))
                .padding(paddingValues)
                .padding(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {

            Spacer(modifier = Modifier.height(24.dp))

            Text(
                text = "Are you sure you want to delete your account?",
                fontSize = 18.sp,
                fontWeight = FontWeight.SemiBold,
                textAlign = TextAlign.Center
            )

            Spacer(modifier = Modifier.height(16.dp))

            Text(
                text = "This action is permanent and cannot be undone. All your data will be lost.",
                fontSize = 14.sp,
                textAlign = TextAlign.Center,
                color = Color.DarkGray
            )

            Spacer(modifier = Modifier.height(32.dp))

            Text(
                text = "To confirm, please type 'DELETE' in the box below:",
                fontSize = 14.sp,
                textAlign = TextAlign.Center,
                color = Color.DarkGray
            )

            Spacer(modifier = Modifier.height(16.dp))

            OutlinedTextField(
                value = confirmationText,
                onValueChange = { confirmationText = it },
                modifier = Modifier.fillMaxWidth(),
                label = { Text("Type DELETE to confirm") },
                singleLine = true,
                shape = RoundedCornerShape(12.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = Color(0xFFD32F2F),
                    unfocusedBorderColor = Color.Gray,
                    focusedContainerColor = Color(0xFFE8F5E9),
                    unfocusedContainerColor = Color(0xFFE8F5E9)
                )
            )

            Spacer(modifier = Modifier.height(32.dp))

            Button(
                onClick = {
                    if (userId <= 0) {
                        prefs.edit().clear().apply()
                        navController.navigate("login") {
                            popUpTo(0) { inclusive = true }
                        }
                        return@Button
                    }

                    isDeleting = true
                    viewModel.deleteAccount(userId) { response ->
                        isDeleting = false
                        if (response?.status == "success") {
                            prefs.edit().clear().apply()
                            RetrofitClient.clearToken(context)
                            Toast.makeText(
                                context,
                                "Account deleted successfully",
                                Toast.LENGTH_SHORT
                            ).show()
                            navController.navigate("login") {
                                popUpTo(0) { inclusive = true }
                            }
                        } else {
                            Toast.makeText(
                                context,
                                response?.message ?: "Unable to delete account",
                                Toast.LENGTH_SHORT
                            ).show()
                        }
                    }
                },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp),
                shape = RoundedCornerShape(12.dp),
                enabled = isButtonEnabled,
                colors = ButtonDefaults.buttonColors(
                    containerColor = Color(0xFFD32F2F),
                    disabledContainerColor = Color.Gray
                )
            ) {
                Text(
                    text = if (isDeleting) "Deleting..." else "Delete Account",
                    color = Color.White,
                    fontWeight = FontWeight.Bold,
                    fontSize = 16.sp
                )
            }

            Spacer(modifier = Modifier.height(16.dp))

            TextButton(onClick = { navController.popBackStack() }) {
                Text("Cancel", color = Color.Black)
            }
        }
    }
}
