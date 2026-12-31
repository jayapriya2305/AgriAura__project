package com.priya.agriaura.ui.screens

import android.content.Context
import android.widget.Toast
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavController
import com.priya.agriaura.network.RetrofitClient
import com.priya.agriaura.network.UpdateProfileRequest
import com.priya.agriaura.viewmodel.AuthViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ProfileDetailsScreen(navController: NavController) {

    val context = LocalContext.current
    val viewModel: AuthViewModel = viewModel()

    val prefs = remember {
        context.getSharedPreferences("AgriAuraPrefs", Context.MODE_PRIVATE)
    }
    val userId = remember { prefs.getInt("user_id", -1) }

    // Pre-fill from saved session, then sync live from backend
    var name by remember { mutableStateOf(prefs.getString("user_name", "") ?: "") }
    var email by remember { mutableStateOf(prefs.getString("user_email", "") ?: "") }
    var phoneNumber by remember { mutableStateOf(prefs.getString("user_phone", "") ?: "") }
    var isSaving by remember { mutableStateOf(false) }
    var isLoading by remember { mutableStateOf(false) }
    var showLogoutDialog by remember { mutableStateOf(false) }

    LaunchedEffect(userId) {
        if (userId > 0) {
            isLoading = true
            viewModel.getProfile(userId) { response ->
                isLoading = false
                val user = response?.user
                if (response?.status == "success" && user != null) {
                    name = user.name
                    email = user.email
                    phoneNumber = user.phone
                    prefs.edit()
                        .putString("user_name", user.name)
                        .putString("user_username", user.username)
                        .putString("user_email", user.email)
                        .putString("user_phone", user.phone)
                        .apply()
                } else if (name.isBlank() && email.isBlank()) {
                    Toast.makeText(
                        context,
                        response?.message ?: "Unable to load profile. Check server connection.",
                        Toast.LENGTH_SHORT
                    ).show()
                }
            }
        } else {
            Toast.makeText(
                context,
                "Please log in to view your profile",
                Toast.LENGTH_SHORT
            ).show()
        }
    }


    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Profile Details", fontWeight = FontWeight.Bold) },
                navigationIcon = {
                    IconButton(onClick = { navController.navigateUp() }) {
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
                .padding(horizontal = 16.dp)
                .verticalScroll(rememberScrollState()),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {

            Spacer(modifier = Modifier.height(24.dp))

            // Name
            OutlinedTextField(
                value = name,
                onValueChange = { name = it },
                modifier = Modifier.fillMaxWidth(),
                label = { Text("Name") },
                leadingIcon = { Icon(Icons.Default.Person, null) },
                shape = RoundedCornerShape(12.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedTextColor = Color.Black,
                    unfocusedTextColor = Color.Black,
                    focusedBorderColor = Color.Transparent,
                    unfocusedBorderColor = Color.Transparent,
                    focusedContainerColor = Color(0xFFE8F5E9),
                    unfocusedContainerColor = Color(0xFFE8F5E9)
                )
            )

            Spacer(modifier = Modifier.height(16.dp))

            // Email (read-only)
            OutlinedTextField(
                value = email,
                onValueChange = {},
                enabled = false,
                modifier = Modifier.fillMaxWidth(),
                label = { Text("Email") },
                leadingIcon = { Icon(Icons.Default.Email, null) },
                shape = RoundedCornerShape(12.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    disabledBorderColor = Color.Transparent,
                    disabledContainerColor = Color(0xFFE8F5E9),
                    disabledTextColor = Color.DarkGray
                )
            )

            Spacer(modifier = Modifier.height(16.dp))

            // Phone
            OutlinedTextField(
                value = phoneNumber,
                onValueChange = { phoneNumber = it },
                modifier = Modifier.fillMaxWidth(),
                label = { Text("Phone Number") },
                leadingIcon = { Icon(Icons.Default.Phone, null) },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                shape = RoundedCornerShape(12.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedTextColor = Color.Black,
                    unfocusedTextColor = Color.Black,
                    focusedBorderColor = Color.Transparent,
                    unfocusedBorderColor = Color.Transparent,
                    focusedContainerColor = Color(0xFFE8F5E9),
                    unfocusedContainerColor = Color(0xFFE8F5E9)
                )
            )

            Spacer(modifier = Modifier.height(32.dp))

            // Save Button
            Button(
                onClick = {
                    val trimmedName = name.trim()
                    val trimmedPhone = phoneNumber.trim()

                    if (userId <= 0) {
                        Toast.makeText(
                            context,
                            "Please log in again",
                            Toast.LENGTH_SHORT
                        ).show()
                        return@Button
                    }

                    if (trimmedName.isEmpty() || trimmedPhone.isEmpty()) {
                        Toast.makeText(
                            context,
                            "Name and phone number cannot be empty",
                            Toast.LENGTH_SHORT
                        ).show()
                        return@Button
                    }

                    if (trimmedPhone.length > 15) {
                        Toast.makeText(
                            context,
                            "Phone number must be 15 digits or fewer",
                            Toast.LENGTH_SHORT
                        ).show()
                        return@Button
                    }

                    isSaving = true
                    viewModel.updateProfile(
                        UpdateProfileRequest(
                            user_id = userId,
                            name = trimmedName,
                            phone = trimmedPhone
                        )
                    ) { response ->
                        isSaving = false
                        if (response?.status == "success") {
                            val updated = response.user
                            prefs.edit()
                                .putString("user_name", updated?.name ?: trimmedName)
                                .putString("user_phone", updated?.phone ?: trimmedPhone)
                                .apply()
                            Toast.makeText(
                                context,
                                response.message ?: "Profile updated successfully",
                                Toast.LENGTH_SHORT
                            ).show()
                            navController.popBackStack()
                        } else {
                            Toast.makeText(
                                context,
                                response?.message ?: "Unable to update profile",
                                Toast.LENGTH_SHORT
                            ).show()
                        }
                    }
                },
                enabled = !isSaving && !isLoading,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp),
                shape = RoundedCornerShape(12.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = Color(0xFFE8F5E9)
                )
            ) {
                Text(
                    text = if (isSaving) "Saving..." else "Save Changes",
                    color = Color.Black,
                    fontWeight = FontWeight.Bold,
                    fontSize = 16.sp
                )
            }

            Spacer(modifier = Modifier.height(16.dp))

            // Log Out Button
            OutlinedButton(
                onClick = { showLogoutDialog = true },
                enabled = !isSaving,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp),
                shape = RoundedCornerShape(12.dp),
                border = BorderStroke(1.5.dp, Color(0xFFD32F2F)),
                colors = ButtonDefaults.outlinedButtonColors(
                    containerColor = Color(0xFFFFEBEE),
                    contentColor = Color(0xFFD32F2F)
                )
            ) {
                Icon(
                    imageVector = Icons.AutoMirrored.Filled.Logout,
                    contentDescription = "Log Out"
                )
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "Log Out",
                    fontWeight = FontWeight.Bold,
                    fontSize = 16.sp
                )
            }

            Spacer(modifier = Modifier.height(24.dp))
        }

        if (showLogoutDialog) {
            AlertDialog(
                onDismissRequest = { showLogoutDialog = false },
                title = { Text("Log Out", fontWeight = FontWeight.Bold) },
                text = { Text("Are you sure you want to log out of your AgriAura account?") },
                confirmButton = {
                    TextButton(
                        onClick = {
                            showLogoutDialog = false
                            prefs.edit()
                                .remove("user_id")
                                .remove("user_name")
                                .remove("user_username")
                                .remove("user_email")
                                .remove("user_phone")
                                .apply()
                            RetrofitClient.clearToken(context)
                            navController.navigate("login") {
                                popUpTo(0) { inclusive = true }
                                launchSingleTop = true
                            }
                        }
                    ) {
                        Text(
                            text = "Log Out",
                            color = Color(0xFFD32F2F),
                            fontWeight = FontWeight.Bold
                        )
                    }
                },
                dismissButton = {
                    TextButton(onClick = { showLogoutDialog = false }) {
                        Text("Cancel", color = Color.Black)
                    }
                }
            )
        }
    }
}
