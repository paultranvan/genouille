import { addDays, atTime, daysBetween, parseTime, startOfDay } from './dates';
import {
  NAG_EVENING,
  NAG_FEW_DAYS,
  NAG_FOLLOW_UP,
  NAG_LONG,
  NAG_MIDDAY,
  NAG_TWO_DAYS,
  NAG_WEEK,
  type Nag,
  type NagBank,
} from './lines';
import { fill, typeset } from './text';
import type { ReminderSettings, Session } from './types';

export interface PlannedReminder {
  /** Stable within a plan; used as the notification id. */
  id: number;
  at: Date;
  title: string;
  body: string;
}

export interface PlanInput {
  now: Date;
  sessions: Session[];
  settings: ReminderSettings;
  /** First launch: idleness is measured from there until a session exists. */
  installedAt: Date;
  /** How many days ahead to plan, today included. */
  horizonDays?: number;
  rng?: () => number;
}

/** Six weeks: past that without opening the app, Genouille gives up. */
export const DEFAULT_HORIZON_DAYS = 45;

/** First notification id used by reminders. */
export const REMINDER_ID_BASE = 1000;

/** Reminders from this hour on talk about the day that is ending. */
const EVENING_FROM_HOUR = 15;

/** Hands out the items of a bank in random order, reshuffling when empty. */
class Shuffler {
  private readonly queues = new Map<NagBank, Nag[]>();
  private readonly rng: () => number;

  constructor(rng: () => number) {
    this.rng = rng;
  }

  next(bank: NagBank): Nag {
    let queue = this.queues.get(bank);
    if (!queue || queue.length === 0) {
      queue = [...bank];
      for (let i = queue.length - 1; i > 0; i -= 1) {
        const j = Math.floor(this.rng() * (i + 1));
        [queue[i], queue[j]] = [queue[j]!, queue[i]!];
      }
      this.queues.set(bank, queue);
    }
    return queue.pop()!;
  }
}

function formatHour(hour: number, minute: number): string {
  return minute === 0 ? `${hour} h` : `${hour} h ${String(minute).padStart(2, '0')}`;
}

/** The harsher the longer the knee has been left alone. */
function bankFor(daysSinceLast: number, evening: boolean): NagBank {
  if (daysSinceLast <= 1) return evening ? NAG_EVENING : NAG_MIDDAY;
  if (daysSinceLast === 2) return NAG_TWO_DAYS;
  if (daysSinceLast <= 4) return NAG_FEW_DAYS;
  if (daysSinceLast <= 7) return NAG_WEEK;
  return NAG_LONG;
}

/**
 * Lists the reminders to schedule from `now` on.
 *
 * A reminder is planned for every enabled slot of every coming day, unless a
 * session already covers it. Future days are planned as if nothing would be
 * logged: the plan is rebuilt each time a session is added, which removes that
 * day's reminders. The message of a reminder depends on how long the user would
 * have been idle by then, so the tone hardens day after day.
 */
export function planReminders(input: PlanInput): PlannedReminder[] {
  const { now, sessions, settings, installedAt } = input;
  if (!settings.enabled) return [];

  const slots = settings.slots
    .filter((slot) => slot.enabled)
    .map((slot) => parseTime(slot.time))
    .filter((time) => time !== null)
    .sort((a, b) => a.hour * 60 + a.minute - (b.hour * 60 + b.minute));
  if (slots.length === 0) return [];

  const times = sessions.map((session) => new Date(session.at).getTime()).sort((a, b) => a - b);
  const shuffler = new Shuffler(input.rng ?? Math.random);
  const horizon = input.horizonDays ?? DEFAULT_HORIZON_DAYS;
  // Before the first session, behave as if the last one was the day before the
  // install: gentle on the first day, harsher if the app is never used.
  const neverStarted = addDays(installedAt, -1);

  const plan: PlannedReminder[] = [];
  for (let offset = 0; offset < horizon; offset += 1) {
    const day = addDays(now, offset);
    const dayStart = startOfDay(day).getTime();

    slots.forEach((slot, index) => {
      const at = atTime(day, slot.hour, slot.minute);
      const due = at.getTime();
      if (due <= now.getTime()) return;

      const previousSlot = index > 0 ? slots[index - 1]! : null;
      const windowStart =
        settings.strict && previousSlot
          ? atTime(day, previousSlot.hour, previousSlot.minute).getTime()
          : dayStart;
      if (times.some((time) => time >= windowStart && time < due)) return;

      const earlier = times.filter((time) => time < due);
      const last = earlier[earlier.length - 1];
      const doneToday = last !== undefined && last >= dayStart;
      const daysSinceLast = daysBetween(last === undefined ? neverStarted : new Date(last), day);
      const bank = doneToday
        ? NAG_FOLLOW_UP
        : bankFor(daysSinceLast, slot.hour >= EVENING_FROM_HOUR);
      const nag = shuffler.next(bank);
      const values = { heure: formatHour(slot.hour, slot.minute), n: daysSinceLast };

      plan.push({
        id: REMINDER_ID_BASE + offset * slots.length + index,
        at,
        title: typeset(fill(nag.title, values)),
        body: typeset(fill(nag.body, values)),
      });
    });
  }
  return plan;
}

/** Identifies a plan by its firing times, whatever the wording. */
export function planSignature(plan: PlannedReminder[]): string {
  return plan.map((reminder) => `${reminder.id}@${reminder.at.getTime()}`).join(',');
}
