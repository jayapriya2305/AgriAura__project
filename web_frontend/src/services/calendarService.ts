import { apiClient } from './apiClient';
import type {
  CalendarEventsResponse,
  DeleteCalendarEventRequest,
  DeleteCalendarEventResponse,
  SaveCalendarEventRequest,
  SaveCalendarEventResponse,
} from '../types/calendar';

/**
 * Calendar event endpoints backed by existing PHP files in agriaura_api/.
 */
export const calendarService = {
  async getEvents(userId: number): Promise<CalendarEventsResponse> {
    const { data } = await apiClient.get<CalendarEventsResponse>('/get_calendar_events.php', {
      params: { user_id: userId },
    });
    return data;
  },

  async saveEvent(payload: SaveCalendarEventRequest): Promise<SaveCalendarEventResponse> {
    const { data } = await apiClient.post<SaveCalendarEventResponse>(
      '/save_calendar_event.php',
      payload
    );
    return data;
  },

  async deleteEvent(payload: DeleteCalendarEventRequest): Promise<DeleteCalendarEventResponse> {
    const { data } = await apiClient.post<DeleteCalendarEventResponse>(
      '/delete_calendar_event.php',
      payload
    );
    return data;
  },
};
