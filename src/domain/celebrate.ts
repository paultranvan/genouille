import { daysBetween, formatMinutes } from './dates';
import { findExercise } from './exercises';
import {
  BY_EXERCISE,
  COMEBACK,
  COUNT,
  EARLY,
  FIRST_DISTANCE,
  FIRST_EVER,
  FIRST_FLEXION,
  GENERIC,
  HEADLINES,
  HOURS,
  LATE,
  LONG,
  MANY_TODAY,
  RECORD_DISTANCE,
  RECORD_FLEXION,
  SECOND_TODAY,
  SHORT,
  STREAK,
  type Bank,
} from './lines';
import { bestMeasure, currentStreak, sessionsOnDay, totalMinutes } from './stats';
import { fill, formatNumber, pick, typeset, withDe } from './text';
import type { ExerciseType, Session } from './types';

export interface Badge {
  emoji: string;
  text: string;
}

export interface Celebration {
  headline: string;
  message: string;
  badges: Badge[];
  /** True for records and milestones: the party is bigger. */
  big: boolean;
}

export interface CelebrationInput {
  /** The session just logged. */
  session: Session;
  /** Every session, the new one included. */
  sessions: Session[];
  exercises: ExerciseType[];
  /** Ids of the lines already shown. */
  usedLines: string[];
  rng?: () => number;
}

export interface CelebrationResult {
  celebration: Celebration;
  /** `usedLines` updated with the lines just shown; persist it. */
  usedLines: string[];
}

const STREAK_MILESTONES = [3, 5, 7, 10, 14, 21, 30, 45, 60, 75, 90, 100, 150, 200, 365];
const COUNT_MILESTONES = [5, 10, 25, 50, 75, 100, 150, 200, 250, 300, 400, 500, 750, 1000];
const HOUR_MILESTONES = [1, 5, 10, 24, 50, 75, 100, 150, 200];

/** How often a contextual line (time of day, exercise…) wins over a generic one. */
const CONTEXT_ODDS = 0.5;

/**
 * Draws a line that has not been shown yet from a bank. Once a bank is
 * exhausted it starts over, without repeating the line shown last.
 */
function draw(
  name: string,
  bank: Bank,
  used: Set<string>,
  rng: () => number,
): { line: string; id: string } {
  const ids = bank.map((_, index) => `${name}:${index}`);
  let fresh = ids.filter((id) => !used.has(id));
  if (fresh.length === 0) {
    const last = [...used].reverse().find((id) => id.startsWith(`${name}:`));
    for (const id of ids) used.delete(id);
    fresh = ids.length > 1 ? ids.filter((id) => id !== last) : ids;
  }
  const id = pick(fresh, rng);
  used.add(id);
  return { line: bank[ids.indexOf(id)]!, id };
}

interface Candidate {
  name: string;
  bank: Bank;
  values?: Record<string, string | number>;
}

export function celebrate(input: CelebrationInput): CelebrationResult {
  const { session, sessions, exercises } = input;
  const rng = input.rng ?? Math.random;
  const used = new Set(input.usedLines);

  const at = new Date(session.at);
  const exercise = findExercise(exercises, session.exerciseId);
  const others = sessions.filter((other) => other.id !== session.id);
  const today = sessionsOnDay(sessions, at);
  const streak = currentStreak(sessions, at);
  const badges: Badge[] = [];

  /** Records and milestones: always announced, most important first. */
  const headliners: Candidate[] = [];
  /** Lighter context: announced about half of the time. */
  const context: Candidate[] = [];

  if (others.length === 0) headliners.push({ name: 'first', bank: FIRST_EVER });

  // Knee measures: a record is the best news there is.
  if (session.flexionDeg !== undefined) {
    const previous = bestMeasure(others, 'flexionDeg');
    const flexion = formatNumber(session.flexionDeg);
    if (previous === undefined) {
      headliners.push({ name: 'flexion1', bank: FIRST_FLEXION, values: { flexion } });
      badges.push({ emoji: '📐', text: `Flexion : ${flexion}°` });
    } else if (session.flexionDeg > previous) {
      const gain = formatNumber(session.flexionDeg - previous);
      headliners.push({ name: 'flexion', bank: RECORD_FLEXION, values: { flexion, gain } });
      badges.push({ emoji: '🏆', text: `Record de flexion : ${flexion}° (+${gain}°)` });
    } else {
      badges.push({ emoji: '📐', text: `Flexion : ${flexion}°` });
    }
  }
  if (session.footHipCm !== undefined) {
    const previous = bestMeasure(others, 'footHipCm');
    const distance = formatNumber(session.footHipCm);
    if (previous === undefined) {
      headliners.push({ name: 'distance1', bank: FIRST_DISTANCE, values: { distance } });
      badges.push({ emoji: '📏', text: `Pied–hanche : ${distance} cm` });
    } else if (session.footHipCm < previous) {
      const gain = formatNumber(previous - session.footHipCm);
      headliners.push({ name: 'distance', bank: RECORD_DISTANCE, values: { distance, gain } });
      badges.push({ emoji: '🏆', text: `Record pied–hanche : ${distance} cm (−${gain} cm)` });
    } else {
      badges.push({ emoji: '📏', text: `Pied–hanche : ${distance} cm` });
    }
  }

  // The streak only moves with the first session of a day.
  const firstOfDay = today.length === 1;
  if (firstOfDay && STREAK_MILESTONES.includes(streak)) {
    headliners.push({ name: 'streak', bank: STREAK, values: { serie: streak } });
  }
  if (COUNT_MILESTONES.includes(sessions.length)) {
    headliners.push({ name: 'count', bank: COUNT, values: { total: sessions.length } });
  }
  const minutesAfter = totalMinutes(sessions);
  const minutesBefore = minutesAfter - session.minutes;
  const hours = HOUR_MILESTONES.filter(
    (h) => minutesBefore < h * 60 && minutesAfter >= h * 60,
  ).pop();
  if (hours !== undefined) {
    const cap = hours === 1 ? 'la première heure' : `les ${hours} heures`;
    headliners.push({ name: 'hours', bank: HOURS, values: { cap } });
  }

  // Coming back after a break deserves a word, but not a reproach.
  const previousDay = others
    .map((other) => new Date(other.at))
    .filter((date) => date.getTime() < at.getTime())
    .sort((a, b) => b.getTime() - a.getTime())[0];
  const absence = previousDay ? daysBetween(previousDay, at) : 0;
  if (firstOfDay && absence >= 3) {
    headliners.push({ name: 'comeback', bank: COMEBACK, values: { absence } });
  }

  if (today.length === 2) context.push({ name: 'second', bank: SECOND_TODAY });
  if (today.length >= 3)
    context.push({ name: 'many', bank: MANY_TODAY, values: { nb: today.length } });
  const hour = at.getHours();
  if (hour >= 4 && hour < 7) context.push({ name: 'early', bank: EARLY });
  if (hour >= 22 || hour < 4) context.push({ name: 'late', bank: LATE });
  if (session.minutes >= 30) context.push({ name: 'long', bank: LONG });
  if (session.minutes <= 5) context.push({ name: 'short', bank: SHORT });
  const exerciseBank = BY_EXERCISE[session.exerciseId];
  if (exerciseBank) context.push({ name: `ex.${session.exerciseId}`, bank: exerciseBank });

  let chosen: Candidate = { name: 'generic', bank: GENERIC };
  if (headliners.length > 0) chosen = headliners[0]!;
  else if (context.length > 0 && rng() < CONTEXT_ODDS) chosen = pick(context, rng);

  const values = {
    min: formatMinutes(session.minutes),
    de_ex: withDe(exercise.label),
    ...chosen.values,
  };
  const message = fill(draw(chosen.name, chosen.bank, used, rng).line, values);
  const headline = draw('headline', HEADLINES, used, rng).line;

  if (streak >= 2) badges.unshift({ emoji: '🔥', text: `${streak} jours d’affilée` });
  const todayMinutes = totalMinutes(today);
  if (today.length > 1) {
    badges.push({
      emoji: '⏱️',
      text: `${formatMinutes(todayMinutes)} aujourd’hui, en ${today.length} séances`,
    });
  }

  return {
    celebration: {
      headline: typeset(headline),
      message: typeset(message),
      badges: badges.map((badge) => ({ ...badge, text: typeset(badge.text) })),
      big: headliners.length > 0,
    },
    usedLines: [...used],
  };
}
