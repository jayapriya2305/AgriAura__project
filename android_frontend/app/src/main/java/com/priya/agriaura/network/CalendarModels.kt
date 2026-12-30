package com.priya.agriaura.network

data class CalendarEventItem(
    val id: Int,
    val user_id: Int,
    val event_date: String,
    val title: String,
    val description: String = ""
)

data class CalendarEventsResponse(
    val status: String,
    val message: String? = null,
    val events: List<CalendarEventItem> = emptyList()
)

data class SaveCalendarEventRequest(
    val user_id: Int,
    val event_date: String,
    val title: String,
    val description: String
)

data class SaveCalendarEventResponse(
    val status: String,
    val message: String? = null,
    val event: CalendarEventItem? = null
)

data class DeleteCalendarEventRequest(
    val user_id: Int,
    val event_id: Int
)

data class DeleteCalendarEventResponse(
    val status: String,
    val message: String? = null
)
