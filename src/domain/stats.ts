import { addDays, dayKey, daysBetween, startOfDay } from './dates';
import type { Session } from './types';

export function sessionsOnDay(sessions: Session[], day: Date): Session[] {
  const key = dayKey(day);
  return sessions.filter((session) => dayKey(new Date(session.at)) === key);
}

export function totalMinutes(sessions: Session[]): number {
  return sessions.reduce((sum, session) => sum + session.minutes, 0);
}

/** Most recent first. */
export function byNewest(sessions: Session[]): Session[] {
  return [...sessions].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
}

function activeDays(sessions: Session[]): Set<string> {
  return new Set(sessions.map((session) => dayKey(new Date(session.at))));
}

/**
 * Consecutive days with at least one session, ending today. A day without a
 * session yet does not break the streak until it is over: yesterday's streak is
 * still alive this morning.
 */
export function currentStreak(sessions: Session[], now: Date): number {
  const days = activeDays(sessions);
  let cursor = startOfDay(now);
  if (!days.has(dayKey(cursor))) cursor = addDays(cursor, -1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function longestStreak(sessions: Session[]): number {
  const keys = [...activeDays(sessions)].sort();
  let best = 0;
  let run = 0;
  let previous: Date | null = null;
  for (const key of keys) {
    const [y, m, d] = key.split('-').map(Number);
    const day = new Date(y!, m! - 1, d!);
    run = previous && daysBetween(previous, day) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    previous = day;
  }
  return best;
}

export type Measure = 'flexionDeg' | 'footHipCm';

/** Flexion improves upwards, the foot-to-hip distance improves downwards. */
export function isBetter(measure: Measure, candidate: number, reference: number): boolean {
  return measure === 'flexionDeg' ? candidate > reference : candidate < reference;
}

/** Best value ever recorded for a measure. */
export function bestMeasure(sessions: Session[], measure: Measure): number | undefined {
  let best: number | undefined;
  for (const session of sessions) {
    const value = session[measure];
    if (value === undefined) continue;
    if (best === undefined || isBetter(measure, value, best)) best = value;
  }
  return best;
}

/** The most recent session carrying this measure. */
export function latestMeasure(sessions: Session[], measure: Measure): Session | undefined {
  return byNewest(sessions).find((session) => session[measure] !== undefined);
}

export interface MeasurePoint {
  day: Date;
  value: number;
}

/** One point per day that has the measure: that day's best value, oldest first. */
export function measureSeries(sessions: Session[], measure: Measure): MeasurePoint[] {
  const perDay = new Map<string, MeasurePoint>();
  for (const session of sessions) {
    const value = session[measure];
    if (value === undefined) continue;
    const day = startOfDay(new Date(session.at));
    const key = dayKey(day);
    const existing = perDay.get(key);
    if (!existing || isBetter(measure, value, existing.value)) perDay.set(key, { day, value });
  }
  return [...perDay.values()].sort((a, b) => a.day.getTime() - b.day.getTime());
}

export interface DayActivity {
  day: Date;
  minutes: number;
  count: number;
}

/** Minutes and session count for each of the last `days` days, oldest first. */
export function recentActivity(sessions: Session[], now: Date, days: number): DayActivity[] {
  const result: DayActivity[] = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const day = addDays(now, -offset);
    const list = sessionsOnDay(sessions, day);
    result.push({ day, minutes: totalMinutes(list), count: list.length });
  }
  return result;
}
