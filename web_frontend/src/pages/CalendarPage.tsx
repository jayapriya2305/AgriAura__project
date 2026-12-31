import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertCircle,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Plus,
  Sprout,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  Input,
  Skeleton,
} from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { calendarService, getApiErrorMessage, plantService } from '../services';
import type { CalendarEventItem, MyGardenItem } from '../types';
import { cn } from '../utils/cn';
import {
  buildPlantRemindersForDate,
  formatIsoDate,
  parsePlantingDate,
} from '../utils/plantSchedule';

const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

export function CalendarPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const userId = Number(user?.id);

  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState(today.getDate());

  const [eventTitle, setEventTitle] = useState('');
  const [eventDescription, setEventDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const [events, setEvents] = useState<CalendarEventItem[]>([]);
  const [plants, setPlants] = useState<MyGardenItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pendingDelete, setPendingDelete] = useState<CalendarEventItem | null>(null);

  const selectedDate = useMemo(
    () => new Date(viewYear, viewMonth, selectedDay),
    [viewYear, viewMonth, selectedDay]
  );
  const selectedDateStr = useMemo(() => formatIsoDate(selectedDate), [selectedDate]);

  const loadCalendarData = useCallback(async () => {
    if (!Number.isFinite(userId) || userId <= 0) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const [eventsRes, gardenRes] = await Promise.all([
        calendarService.getEvents(userId),
        plantService.getMyGarden(userId),
      ]);

      setEvents(eventsRes.status === 'success' && Array.isArray(eventsRes.events) ? eventsRes.events : []);
      setPlants(gardenRes.success && Array.isArray(gardenRes.plants) ? gardenRes.plants : []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load calendar events and plant reminders.'));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void loadCalendarData();
  }, [loadCalendarData]);

  const { monthLabel, startOffset, daysInMonth } = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const days = new Date(viewYear, viewMonth + 1, 0).getDate();
    return {
      monthLabel: first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      startOffset: first.getDay(),
      daysInMonth: days,
    };
  }, [viewYear, viewMonth]);

  const markedDates = useMemo(() => {
    const set = new Set<string>();
    for (const ev of events) {
      set.add(ev.event_date);
    }
    for (const plant of plants) {
      const parsed = parsePlantingDate(plant.planting_date);
      if (parsed) set.add(formatIsoDate(parsed));
    }
    return set;
  }, [events, plants]);

  const selectedDateEvents = useMemo(
    () => events.filter((ev) => ev.event_date === selectedDateStr),
    [events, selectedDateStr]
  );

  const plantReminders = useMemo(
    () => buildPlantRemindersForDate(plants, selectedDate),
    [plants, selectedDate]
  );

  const changeMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
    setSelectedDay(1);
  };

  const handleSaveEvent = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const title = eventTitle.trim();
    const description = eventDescription.trim();

    if (!title) {
      notify({ title: 'Title required', description: 'Please enter an event title.', variant: 'warning' });
      return;
    }

    if (!Number.isFinite(userId) || userId <= 0) {
      notify({ title: 'Sign in required', description: 'Please sign in again.', variant: 'error' });
      return;
    }

    setSaving(true);
    try {
      const response = await calendarService.saveEvent({
        user_id: userId,
        event_date: selectedDateStr,
        title,
        description,
      });

      if (response.status === 'success' && response.event) {
        setEvents((prev) => [response.event!, ...prev]);
        setEventTitle('');
        setEventDescription('');
        notify({
          title: 'Event saved',
          description: `Scheduled for ${selectedDateStr}.`,
          variant: 'success',
        });
      } else {
        notify({
          title: 'Save failed',
          description: response.message || 'Unable to save calendar event.',
          variant: 'error',
        });
      }
    } catch (err) {
      notify({
        title: 'Save failed',
        description: getApiErrorMessage(err, 'Network error while saving event.'),
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEvent = async (item: CalendarEventItem) => {
    try {
      const response = await calendarService.deleteEvent({
        user_id: userId,
        event_id: item.id,
      });
      if (response.status === 'success' || response.status === 'not_found') {
        setEvents((prev) => prev.filter((ev) => ev.id !== item.id));
        notify({ title: 'Event deleted', description: `Removed "${item.title}".`, variant: 'success' });
      } else {
        notify({
          title: 'Delete failed',
          description: response.message || 'Unable to delete event.',
          variant: 'error',
        });
      }
    } catch (err) {
      notify({
        title: 'Delete failed',
        description: getApiErrorMessage(err, 'Network error while deleting event.'),
        variant: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Calendar"
        description="Manage gardening reminders synced with MySQL alongside your real plant watering schedule."
      />

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-[#f2b8b5] bg-aura-danger-bg px-4 py-3 text-sm text-aura-danger"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </span>
          <Button size="sm" variant="outline" onClick={() => void loadCalendarData()}>
            Retry
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <Button
              variant="ghost"
              size="sm"
              aria-label="Previous month"
              onClick={() => changeMonth(-1)}
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <CardTitle>{monthLabel}</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              aria-label="Next month"
              onClick={() => changeMonth(1)}
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-aura-subtle mb-2">
              {DAYS.map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: startOffset }).map((_, i) => (
                <div key={`pad-${i}`} className="h-11" />
              ))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const cellDateStr = formatIsoDate(new Date(viewYear, viewMonth, day));
                const isSelected = day === selectedDay;
                const hasMarker = markedDates.has(cellDateStr);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    aria-pressed={isSelected}
                    className={cn(
                      'h-11 w-full rounded-xl text-sm font-medium transition-colors cursor-pointer flex flex-col items-center justify-center gap-0.5',
                      isSelected
                        ? 'bg-aura-primary text-white font-semibold'
                        : 'text-aura-ink hover:bg-aura-mint-100'
                    )}
                  >
                    <span>{day}</span>
                    {hasMarker && (
                      <span
                        aria-hidden="true"
                        className={cn(
                          'h-1.5 w-1.5 rounded-full',
                          isSelected ? 'bg-white' : 'bg-aura-deep'
                        )}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Add Reminder</CardTitle>
            <CardDescription>
              Selected date: <span className="font-semibold text-aura-heading">{selectedDateStr}</span>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveEvent} className="space-y-4">
              <Input
                label="Event Title"
                placeholder="e.g., Water Tomatoes"
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                required
              />
              <Input
                label="Event Description"
                placeholder="Optional notes"
                value={eventDescription}
                onChange={(e) => setEventDescription(e.target.value)}
              />
              <Button
                type="submit"
                fullWidth
                loading={saving}
                leftIcon={<Plus className="h-4 w-4" />}
              >
                {saving ? 'Saving...' : 'Save Event'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Events & Plant Reminders for Selected Date */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-aura-deep" aria-hidden="true" />
                Schedule for {selectedDateStr}
              </CardTitle>
              <CardDescription>
                Shows your saved custom events and automatic plant care reminders from My Garden.
              </CardDescription>
            </div>
            <Badge variant="neutral">
              {selectedDateEvents.length + plantReminders.length} item
              {selectedDateEvents.length + plantReminders.length === 1 ? '' : 's'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </div>
          ) : selectedDateEvents.length === 0 && plantReminders.length === 0 ? (
            <p className="py-6 text-center text-sm text-aura-muted">
              No events or plant reminders scheduled for {selectedDateStr}.
            </p>
          ) : (
            <ul className="space-y-3">
              {selectedDateEvents.map((ev) => (
                <li
                  key={`ev-${ev.id}`}
                  className="flex items-start justify-between gap-3 rounded-xl border border-aura-border bg-white p-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-aura-heading">{ev.title}</span>
                      <Badge variant="info">Custom Event</Badge>
                    </div>
                    {ev.description && (
                      <p className="text-sm text-aura-muted">{ev.description}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete ${ev.title}`}
                    onClick={() => setPendingDelete(ev)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-aura-danger hover:bg-aura-danger-bg cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}

              {plantReminders.map((rem) => (
                <li
                  key={rem.id}
                  className="flex items-start gap-3 rounded-xl border border-aura-border bg-aura-mint-100/70 p-4"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-aura-deep border border-aura-border">
                    {rem.kind === 'watering' ? (
                      <Droplets className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Sprout className="h-4 w-4" aria-hidden="true" />
                    )}
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-aura-heading">{rem.title}</span>
                      <Badge variant="success">
                        {rem.kind === 'watering' ? 'Watering' : 'Planting'}
                      </Badge>
                    </div>
                    <p className="text-sm text-aura-muted">{rem.subtitle}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) void handleDeleteEvent(pendingDelete);
        }}
        title={`Delete "${pendingDelete?.title ?? 'event'}"?`}
        description="This reminder will be removed from your MySQL calendar."
        confirmLabel="Delete Event"
        destructive
      />
    </div>
  );
}
