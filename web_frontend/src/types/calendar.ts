import type { StatusEnvelope } from './api';

export interface CalendarEventItem {
  id: number;
  user_id: number;
  event_date: string;
  title: string;
  description: string;
}

export interface CalendarEventsResponse extends StatusEnvelope<'success' | 'error'> {
  events: CalendarEventItem[];
}

export interface SaveCalendarEventRequest {
  user_id: number;
  event_date: string;
  title: string;
  description: string;
}

export interface SaveCalendarEventResponse extends StatusEnvelope<'success' | 'error'> {
  event?: CalendarEventItem;
}

export interface DeleteCalendarEventRequest {
  user_id: number;
  event_id: number;
}

export type DeleteCalendarEventResponse = StatusEnvelope<'success' | 'not_found' | 'error'>;
