// All day arithmetic is done in the device's local time zone: a "day" is what
// the user sees on their phone's clock, not a UTC day.

const pad = (n: number): string => String(n).padStart(2, '0');

/** Local calendar day of a date, as "YYYY-MM-DD". */
export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** The same local day shifted by `days`, at midnight. Safe across DST changes. */
export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Whole calendar days from `from` to `to` (negative if `to` is earlier). */
export function daysBetween(from: Date, to: Date): number {
  const a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const b = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((b - a) / 86_400_000);
}

/** Parses "HH:MM"; returns null when the text is not a valid time of day. */
export function parseTime(time: string): { hour: number; minute: number } | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return { hour, minute };
}

/** `date`'s local day at the given time of day. */
export function atTime(date: Date, hour: number, minute: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour, minute, 0, 0);
}

/** Value for an `<input type="datetime-local">`, in local time. */
export function toLocalInputValue(date: Date): string {
  return `${dayKey(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const dayFormat = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});
const shortDayFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });
const timeFormat = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' });

export function formatTime(date: Date): string {
  return timeFormat.format(date);
}

export function formatShortDay(date: Date): string {
  return shortDayFormat.format(date);
}

/** "Aujourd’hui", "Hier", or "Mardi 8 décembre". */
export function formatDay(date: Date, now: Date): string {
  const diff = daysBetween(date, now);
  if (diff === 0) return 'Aujourd’hui';
  if (diff === 1) return 'Hier';
  const text = dayFormat.format(date);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "45 min", "1 h", "1 h 05". */
export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} h` : `${h} h ${pad(m)}`;
}
