package com.priya.agriaura.utils

import android.Manifest
import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import com.priya.agriaura.network.CalendarEventItem
import com.priya.agriaura.ui.screens.MainActivity
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

class CalendarAlertReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent) {
        val eventId = intent.getIntExtra(EXTRA_EVENT_ID, 0)
        val title = intent.getStringExtra(EXTRA_TITLE) ?: "AgriAura Event Reminder"
        val description = intent.getStringExtra(EXTRA_DESCRIPTION)
            ?.takeIf { it.isNotBlank() }
            ?: "You have a scheduled gardening event."

        CalendarAlertHelper.ensureNotificationChannel(context)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted = ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
            if (!granted) return
        }

        val tapIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val contentPendingIntent = PendingIntent.getActivity(
            context,
            eventId,
            tapIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification = NotificationCompat.Builder(context, CalendarAlertHelper.CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_menu_my_calendar)
            .setContentTitle(title)
            .setContentText(description)
            .setStyle(NotificationCompat.BigTextStyle().bigText(description))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .setContentIntent(contentPendingIntent)
            .build()

        runCatching {
            NotificationManagerCompat.from(context).notify(eventId, notification)
        }
    }

    companion object {
        const val EXTRA_EVENT_ID = "extra_event_id"
        const val EXTRA_TITLE = "extra_title"
        const val EXTRA_DESCRIPTION = "extra_description"
    }
}

object CalendarAlertHelper {

    const val CHANNEL_ID = "agriaura_calendar_alerts"
    private const val CHANNEL_NAME = "Calendar Reminders"
    private const val PREFS_NAME = "AgriAuraPrefs"
    private const val EVENTS_CACHE_PREFIX = "calendar_events_user_"

    fun ensureNotificationChannel(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
                ?: return
            val existing = manager.getNotificationChannel(CHANNEL_ID)
            if (existing == null) {
                val channel = NotificationChannel(
                    CHANNEL_ID,
                    CHANNEL_NAME,
                    NotificationManager.IMPORTANCE_HIGH
                ).apply {
                    description = "Alerts for your saved AgriAura calendar events"
                }
                manager.createNotificationChannel(channel)
            }
        }
    }

    fun scheduleEventAlert(
        context: Context,
        eventId: Int,
        title: String,
        description: String,
        eventDate: String
    ) {
        ensureNotificationChannel(context)

        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return

        val triggerAtMillis = computeTriggerTimeMillis(eventDate)

        val intent = Intent(context, CalendarAlertReceiver::class.java).apply {
            putExtra(CalendarAlertReceiver.EXTRA_EVENT_ID, eventId)
            putExtra(CalendarAlertReceiver.EXTRA_TITLE, title)
            putExtra(CalendarAlertReceiver.EXTRA_DESCRIPTION, description)
        }

        val pendingIntent = PendingIntent.getBroadcast(
            context,
            eventId,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        runCatching {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                alarmManager.setAndAllowWhileIdle(
                    AlarmManager.RTC_WAKEUP,
                    triggerAtMillis,
                    pendingIntent
                )
            } else {
                alarmManager.set(
                    AlarmManager.RTC_WAKEUP,
                    triggerAtMillis,
                    pendingIntent
                )
            }
        }
    }

    fun cancelEventAlert(context: Context, eventId: Int) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
        val intent = Intent(context, CalendarAlertReceiver::class.java)
        val pendingIntent = PendingIntent.getBroadcast(
            context,
            eventId,
            intent,
            PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE
        )
        if (pendingIntent != null) {
            alarmManager.cancel(pendingIntent)
            pendingIntent.cancel()
        }
    }

    private fun computeTriggerTimeMillis(eventDate: String): Long {
        val now = System.currentTimeMillis()
        return try {
            val sdf = SimpleDateFormat("yyyy-MM-dd", Locale.US).apply { isLenient = false }
            val parsed = sdf.parse(eventDate) ?: return now + 5_000L
            val cal = Calendar.getInstance().apply {
                time = parsed
                set(Calendar.HOUR_OF_DAY, 8)
                set(Calendar.MINUTE, 0)
                set(Calendar.SECOND, 0)
                set(Calendar.MILLISECOND, 0)
            }
            if (cal.timeInMillis <= now) {
                // If scheduled for today (after 8 AM) or earlier, fire a quick reminder so user gets alerted
                now + 5_000L
            } else {
                cal.timeInMillis
            }
        } catch (e: Exception) {
            now + 5_000L
        }
    }

    fun saveEventsCache(context: Context, userId: Int, events: List<CalendarEventItem>) {
        val arr = JSONArray()
        for (e in events) {
            val obj = JSONObject()
                .put("id", e.id)
                .put("user_id", e.user_id)
                .put("event_date", e.event_date)
                .put("title", e.title)
                .put("description", e.description)
            arr.put(obj)
        }
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString("$EVENTS_CACHE_PREFIX$userId", arr.toString())
            .apply()
    }

    fun loadEventsCache(context: Context, userId: Int): List<CalendarEventItem> {
        val raw = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .getString("$EVENTS_CACHE_PREFIX$userId", null) ?: return emptyList()
        return try {
            val arr = JSONArray(raw)
            val list = mutableListOf<CalendarEventItem>()
            for (i in 0 until arr.length()) {
                val obj = arr.getJSONObject(i)
                list.add(
                    CalendarEventItem(
                        id = obj.optInt("id"),
                        user_id = obj.optInt("user_id", userId),
                        event_date = obj.optString("event_date"),
                        title = obj.optString("title"),
                        description = obj.optString("description")
                    )
                )
            }
            list
        } catch (e: Exception) {
            emptyList()
        }
    }
}
