import type { MyGardenItem } from '../types/plant';

export function parsePlantingDate(raw: string): Date | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // dd/MM/yyyy (primary Android format)
  const dmy = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dmy) {
    const day = Number(dmy[1]);
    const month = Number(dmy[2]);
    const year = Number(dmy[3]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return new Date(year, month - 1, day);
    }
  }

  // yyyy-MM-dd
  const ymd = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (ymd) {
    const year = Number(ymd[1]);
    const month = Number(ymd[2]);
    const day = Number(ymd[3]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return new Date(year, month - 1, day);
    }
  }

  return null;
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function formatIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function diffDays(from: Date, to: Date): number {
  const msPerDay = 86_400_000;
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / msPerDay);
}

/**
 * Matches Android MyGardenDashboardScreen.kt 2-day watering cycle exactly.
 */
export function getWateringStatus(plantingDate: string): {
  label: string;
  dueToday: boolean;
} {
  const planted = parsePlantingDate(plantingDate);
  if (!planted) {
    return { label: 'Watering schedule unavailable', dueToday: false };
  }

  const daysSince = diffDays(planted, new Date());
  const remainder = ((daysSince % 2) + 2) % 2;
  const nextIn = remainder === 0 ? 0 : 2 - remainder;

  if (nextIn === 0) return { label: 'Water today', dueToday: true };
  if (nextIn === 1) return { label: 'Water tomorrow', dueToday: false };
  return { label: `Water in ${nextIn} days`, dueToday: false };
}

export interface PlantCalendarReminder {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  kind: 'planted' | 'watering';
}

export function buildPlantRemindersForDate(
  plants: MyGardenItem[],
  selectedDate: Date
): PlantCalendarReminder[] {
  const dateStr = formatIsoDate(selectedDate);
  const reminders: PlantCalendarReminder[] = [];

  for (const plant of plants) {
    const planted = parsePlantingDate(plant.planting_date);
    if (!planted) continue;
    const daysSince = diffDays(planted, selectedDate);
    if (daysSince === 0) {
      reminders.push({
        id: `planted_${plant.id}_${dateStr}`,
        title: `Planted: ${plant.plant_name}`,
        subtitle: `${plant.area} · ${plant.container}`,
        date: dateStr,
        kind: 'planted',
      });
    } else if (daysSince > 0 && daysSince % 2 === 0) {
      reminders.push({
        id: `water_${plant.id}_${dateStr}`,
        title: `Water ${plant.plant_name}`,
        subtitle: `Scheduled watering · ${plant.area} (${plant.light_requirement})`,
        date: dateStr,
        kind: 'watering',
      });
    }
  }

  return reminders;
}
