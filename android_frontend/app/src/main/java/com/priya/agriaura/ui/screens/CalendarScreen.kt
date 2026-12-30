package com.priya.agriaura.ui.screens

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import android.widget.Toast
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.ArrowLeft
import androidx.compose.material.icons.filled.ArrowRight
import androidx.compose.material.icons.filled.CalendarToday
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavHostController
import com.priya.agriaura.R
import com.priya.agriaura.model.Plant
import com.priya.agriaura.network.CalendarEventItem
import com.priya.agriaura.network.SaveCalendarEventRequest
import com.priya.agriaura.utils.CalendarAlertHelper
import com.priya.agriaura.viewmodel.AuthViewModel
import java.time.LocalDate
import java.time.YearMonth
import java.time.format.DateTimeFormatter
import java.time.format.TextStyle
import java.time.temporal.ChronoUnit
import java.util.Locale

private data class PlantReminderItem(
    val id: String,
    val title: String,
    val subtitle: String,
    val date: String
)

private fun parsePlantingDate(raw: String): LocalDate? {
    val trimmed = raw.trim()
    val patterns = listOf("dd/MM/yyyy", "MM/dd/yyyy", "yyyy-MM-dd", "d/M/yyyy", "M/d/yyyy")
    for (pattern in patterns) {
        val parsed = runCatching {
            LocalDate.parse(trimmed, DateTimeFormatter.ofPattern(pattern, Locale.US))
        }.getOrNull()
        if (parsed != null) return parsed
    }
    return null
}

private fun buildPlantRemindersForDate(
    plants: List<Plant>,
    selectedDate: LocalDate
): List<PlantReminderItem> {
    val dateStr = selectedDate.toString()
    val list = mutableListOf<PlantReminderItem>()
    for (plant in plants) {
        val planted = parsePlantingDate(plant.plantingDate) ?: continue
        val daysSince = ChronoUnit.DAYS.between(planted, selectedDate)
        if (daysSince == 0L) {
            list.add(
                PlantReminderItem(
                    id = "planted_${plant.id}_$dateStr",
                    title = "Planted: ${plant.name}",
                    subtitle = "${plant.area} · ${plant.container}",
                    date = dateStr
                )
            )
        } else if (daysSince > 0L && daysSince % 2L == 0L) {
            list.add(
                PlantReminderItem(
                    id = "water_${plant.id}_$dateStr",
                    title = "Water ${plant.name}",
                    subtitle = "Scheduled watering · ${plant.area} (${plant.lightRequirement})",
                    date = dateStr
                )
            )
        }
    }
    return list
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CalendarScreen(navController: NavHostController) {
    val context = LocalContext.current
    val viewModel: AuthViewModel = viewModel()
    val userId = remember {
        context.getSharedPreferences("AgriAuraPrefs", Context.MODE_PRIVATE)
            .getInt("user_id", -1)
    }

    var selectedDate by remember { mutableStateOf(LocalDate.now()) }
    var currentMonth by remember { mutableStateOf(YearMonth.now()) }
    var eventTitle by remember { mutableStateOf("") }
    var eventDescription by remember { mutableStateOf("") }
    var isSaving by remember { mutableStateOf(false) }

    val events = remember { mutableStateListOf<CalendarEventItem>() }
    val gardenPlants = remember { mutableStateListOf<Plant>() }

    val notificationPermissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { /* Alert notification will post if granted */ }

    LaunchedEffect(userId) {
        if (userId > 0) {
            val cached = CalendarAlertHelper.loadEventsCache(context, userId)
            events.clear()
            events.addAll(cached)

            viewModel.getCalendarEvents(userId) { response ->
                if (response?.status == "success") {
                    events.clear()
                    events.addAll(response.events)
                    CalendarAlertHelper.saveEventsCache(context, userId, response.events)
                }
            }

            viewModel.getMyGarden(userId) { plants ->
                gardenPlants.clear()
                gardenPlants.addAll(plants)
            }
        }
    }

    val plantingDates = remember(gardenPlants.toList()) {
        gardenPlants.mapNotNull { parsePlantingDate(it.plantingDate)?.toString() }.toSet()
    }
    val eventDates = remember(events.toList(), plantingDates) {
        events.map { it.event_date }.toSet() + plantingDates
    }
    val selectedDateStr = selectedDate.toString()
    val selectedDateEvents = events.filter { it.event_date == selectedDateStr }
    val plantReminders = remember(gardenPlants.toList(), selectedDate) {
        buildPlantRemindersForDate(gardenPlants.toList(), selectedDate)
    }

    fun performSaveEvent() {
        val trimmedTitle = eventTitle.trim()
        val trimmedDesc = eventDescription.trim()

        if (trimmedTitle.isEmpty()) {
            Toast.makeText(context, "Please enter an event title", Toast.LENGTH_SHORT).show()
            return
        }

        if (userId <= 0) {
            Toast.makeText(context, "Please log in again", Toast.LENGTH_SHORT).show()
            return
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted = ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
            if (!granted) {
                notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
            }
        }

        isSaving = true
        viewModel.saveCalendarEvent(
            SaveCalendarEventRequest(
                user_id = userId,
                event_date = selectedDateStr,
                title = trimmedTitle,
                description = trimmedDesc
            )
        ) { response ->
            isSaving = false
            val saved = response?.event
            if (response?.status == "success" && saved != null) {
                events.add(0, saved)
                CalendarAlertHelper.saveEventsCache(context, userId, events.toList())
                CalendarAlertHelper.scheduleEventAlert(
                    context = context,
                    eventId = saved.id,
                    title = saved.title,
                    description = saved.description,
                    eventDate = saved.event_date
                )
                eventTitle = ""
                eventDescription = ""
                Toast.makeText(context, "Event saved & alert set!", Toast.LENGTH_SHORT).show()
            } else {
                Toast.makeText(
                    context,
                    response?.message ?: "Unable to save event. Check server connection.",
                    Toast.LENGTH_SHORT
                ).show()
            }
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Calendar", color = Color.White) },
                navigationIcon = {
                    IconButton(onClick = { navController.popBackStack() }) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "Back", tint = Color.White)
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = Color.Black)
            )
        },
        containerColor = Color.Black
    ) { paddingValues ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
                .padding(16.dp)
        ) {
            item {
                CalendarView(
                    currentMonth = currentMonth,
                    selectedDate = selectedDate,
                    eventDates = eventDates,
                    onMonthChange = { currentMonth = it },
                    onDateSelected = { selectedDate = it }
                )
            }
            item {
                Spacer(modifier = Modifier.height(24.dp))
                EventInputSection(
                    title = eventTitle,
                    description = eventDescription,
                    isSaving = isSaving,
                    onTitleChange = { eventTitle = it },
                    onDescriptionChange = { eventDescription = it },
                    onSaveEvent = { performSaveEvent() }
                )
            }
            item {
                Spacer(modifier = Modifier.height(24.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        painter = painterResource(id = R.drawable.ic_your_events),
                        contentDescription = "Your Events",
                        modifier = Modifier.size(24.dp),
                        tint = Color.White
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Your Events", fontSize = 20.sp, fontWeight = FontWeight.Bold, color = Color.White)
                }
                Spacer(modifier = Modifier.height(12.dp))
            }

            if (selectedDateEvents.isEmpty() && plantReminders.isEmpty()) {
                item {
                    Text(
                        text = "No events or plant reminders for $selectedDateStr",
                        color = Color.Gray,
                        fontSize = 14.sp,
                        modifier = Modifier.padding(vertical = 8.dp)
                    )
                }
            } else {
                items(selectedDateEvents, key = { "evt_${it.id}" }) { eventItem ->
                    Card(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 6.dp),
                        shape = RoundedCornerShape(12.dp),
                        colors = CardDefaults.cardColors(containerColor = Color(0xFF3A2E2E))
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 14.dp, vertical = 12.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = eventItem.title,
                                    color = Color.White,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 16.sp
                                )
                                if (eventItem.description.isNotBlank()) {
                                    Spacer(modifier = Modifier.height(4.dp))
                                    Text(
                                        text = eventItem.description,
                                        color = Color(0xFFDDDDDD),
                                        fontSize = 13.sp
                                    )
                                }
                                Spacer(modifier = Modifier.height(4.dp))
                                Text(
                                    text = eventItem.event_date,
                                    color = Color(0xFF4CAF50),
                                    fontSize = 12.sp
                                )
                            }
                            IconButton(
                                onClick = {
                                    viewModel.deleteCalendarEvent(userId, eventItem.id) { resp ->
                                        if (resp?.status == "success" || resp?.status == "not_found") {
                                            events.removeAll { it.id == eventItem.id }
                                            CalendarAlertHelper.saveEventsCache(
                                                context,
                                                userId,
                                                events.toList()
                                            )
                                            CalendarAlertHelper.cancelEventAlert(
                                                context,
                                                eventItem.id
                                            )
                                            Toast.makeText(
                                                context,
                                                "Event deleted",
                                                Toast.LENGTH_SHORT
                                            ).show()
                                        } else {
                                            Toast.makeText(
                                                context,
                                                resp?.message ?: "Unable to delete event",
                                                Toast.LENGTH_SHORT
                                            ).show()
                                        }
                                    }
                                }
                            ) {
                                Icon(
                                    Icons.Default.Delete,
                                    contentDescription = "Delete Event",
                                    tint = Color(0xFFEF5350)
                                )
                            }
                        }
                    }
                }

                items(plantReminders, key = { it.id }) { reminder ->
                    Card(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 6.dp),
                        shape = RoundedCornerShape(12.dp),
                        colors = CardDefaults.cardColors(containerColor = Color(0xFF263829))
                    ) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 14.dp, vertical = 12.dp)
                        ) {
                            Text(
                                text = reminder.title,
                                color = Color.White,
                                fontWeight = FontWeight.Bold,
                                fontSize = 16.sp
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = reminder.subtitle,
                                color = Color(0xFFDDDDDD),
                                fontSize = 13.sp
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = "Plant Reminder · ${reminder.date}",
                                color = Color(0xFF4CAF50),
                                fontSize = 12.sp
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun CalendarView(
    currentMonth: YearMonth,
    selectedDate: LocalDate,
    eventDates: Set<String> = emptySet(),
    onMonthChange: (YearMonth) -> Unit,
    onDateSelected: (LocalDate) -> Unit
) {
    val daysInMonth = currentMonth.lengthOfMonth()
    val firstOfMonth = currentMonth.atDay(1)
    val dates = (1..daysInMonth).map { currentMonth.atDay(it) }

    val daysOfWeek = listOf("SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT")
    val padding = (firstOfMonth.dayOfWeek.value) % 7

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(Color(0xFF3A2E2E), RoundedCornerShape(16.dp))
            .padding(16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = { onMonthChange(currentMonth.minusMonths(1)) }) {
                Icon(Icons.Default.ArrowLeft, contentDescription = "Previous Month", tint = Color(0xFF4CAF50))
            }
            Text(
                text = "${currentMonth.month.getDisplayName(TextStyle.FULL, Locale.getDefault())} ${currentMonth.year}",
                fontSize = 20.sp,
                fontWeight = FontWeight.Bold,
                color = Color.White
            )
            IconButton(onClick = { onMonthChange(currentMonth.plusMonths(1)) }) {
                Icon(Icons.Default.ArrowRight, contentDescription = "Next Month", tint = Color(0xFF4CAF50))
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        Row(modifier = Modifier.fillMaxWidth()) {
            for (dayName in daysOfWeek) {
                Text(
                    text = dayName,
                    modifier = Modifier.weight(1f),
                    textAlign = TextAlign.Center,
                    color = Color.White,
                    fontWeight = FontWeight.Bold
                )
            }
        }

        Spacer(modifier = Modifier.height(8.dp))

        LazyVerticalGrid(
            columns = GridCells.Fixed(7),
            modifier = Modifier.heightIn(max = 260.dp)
        ) {
            for (i in 0 until padding) {
                item { Box(modifier = Modifier.size(36.dp)) }
            }

            items(dates) { date ->
                val isSelected = date == selectedDate
                val hasEvent = eventDates.contains(date.toString())
                Box(
                    modifier = Modifier
                        .size(36.dp)
                        .clip(CircleShape)
                        .background(if (isSelected) Color(0xFF4CAF50) else Color.Transparent)
                        .clickable { onDateSelected(date) },
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(
                            text = date.dayOfMonth.toString(),
                            color = Color.White,
                            fontSize = 14.sp
                        )
                        if (hasEvent) {
                            Box(
                                modifier = Modifier
                                    .size(4.dp)
                                    .clip(CircleShape)
                                    .background(if (isSelected) Color.White else Color(0xFF4CAF50))
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun EventInputSection(
    title: String,
    description: String,
    isSaving: Boolean = false,
    onTitleChange: (String) -> Unit,
    onDescriptionChange: (String) -> Unit,
    onSaveEvent: () -> Unit
) {
    Column {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(
                painter = painterResource(id = R.drawable.ic_event_title),
                contentDescription = "Event Title",
                modifier = Modifier.size(24.dp),
                tint = Color.White
            )
            Spacer(modifier = Modifier.width(8.dp))
            Text("Event Title", color = Color.White, fontWeight = FontWeight.SemiBold)
        }
        Spacer(modifier = Modifier.height(8.dp))
        OutlinedTextField(
            value = title,
            onValueChange = onTitleChange,
            modifier = Modifier.fillMaxWidth(),
            placeholder = { Text("Enter title", color = Color.Gray) },
            colors = OutlinedTextFieldDefaults.colors(
                focusedTextColor = Color.White,
                unfocusedTextColor = Color.White,
                focusedBorderColor = Color.White,
                unfocusedBorderColor = Color.Gray,
                cursorColor = Color.White
            )
        )

        Spacer(modifier = Modifier.height(16.dp))

        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(
                painter = painterResource(id = R.drawable.ic_event_description),
                contentDescription = "Event Description",
                modifier = Modifier.size(24.dp),
                tint = Color.White
            )
            Spacer(modifier = Modifier.width(8.dp))
            Text("Event Description", color = Color.White, fontWeight = FontWeight.SemiBold)
        }
        Spacer(modifier = Modifier.height(8.dp))
        OutlinedTextField(
            value = description,
            onValueChange = onDescriptionChange,
            modifier = Modifier.fillMaxWidth(),
            placeholder = { Text("Enter description", color = Color.Gray) },
            colors = OutlinedTextFieldDefaults.colors(
                focusedTextColor = Color.White,
                unfocusedTextColor = Color.White,
                focusedBorderColor = Color.White,
                unfocusedBorderColor = Color.Gray,
                cursorColor = Color.White
            )
        )

        Spacer(modifier = Modifier.height(16.dp))

        Button(
            onClick = onSaveEvent,
            enabled = !isSaving,
            modifier = Modifier
                .fillMaxWidth()
                .height(50.dp),
            shape = RoundedCornerShape(8.dp),
            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF2E7D32))
        ) {
            Icon(Icons.Default.CalendarToday, contentDescription = null, tint = Color.White)
            Spacer(modifier = Modifier.width(8.dp))
            Text(
                if (isSaving) "Saving..." else "Save Event & Set Alert",
                color = Color.White
            )
        }
    }
}
