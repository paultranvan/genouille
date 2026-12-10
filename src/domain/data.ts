import { dayKey, formatTime } from './dates';
import { DEFAULT_EXERCISES, findExercise } from './exercises';
import type { AppData, ExerciseType, ReminderSlot, Session, Settings } from './types';

export const DEFAULT_SETTINGS: Settings = {
  reminders: {
    enabled: true,
    slots: [
      { time: '12:00', enabled: true },
      { time: '20:00', enabled: true },
    ],
    strict: false,
  },
};

export function createInitialData(now: Date): AppData {
  return {
    version: 1,
    installedAt: now.toISOString(),
    sessions: [],
    exercises: DEFAULT_EXERCISES.map((exercise) => ({ ...exercise })),
    settings: structuredClone(DEFAULT_SETTINGS),
    usedLines: [],
  };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isPositiveNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0;

const isValidDate = (value: unknown): value is string =>
  typeof value === 'string' && !Number.isNaN(new Date(value).getTime());

function readSession(value: unknown): Session | null {
  if (!isRecord(value)) return null;
  const { id, at, exerciseId, minutes, flexionDeg, footHipCm, note } = value;
  if (typeof id !== 'string' || typeof exerciseId !== 'string') return null;
  if (!isValidDate(at) || !isPositiveNumber(minutes)) return null;
  const session: Session = { id, at: new Date(at).toISOString(), exerciseId, minutes };
  if (isPositiveNumber(flexionDeg)) session.flexionDeg = flexionDeg;
  if (isPositiveNumber(footHipCm)) session.footHipCm = footHipCm;
  if (typeof note === 'string' && note.trim() !== '') session.note = note;
  return session;
}

function readExercise(value: unknown): ExerciseType | null {
  if (!isRecord(value)) return null;
  const { id, label, emoji, archived } = value;
  if (typeof id !== 'string' || typeof label !== 'string' || label.trim() === '') return null;
  const exercise: ExerciseType = { id, label, emoji: typeof emoji === 'string' ? emoji : '🐸' };
  if (archived === true) exercise.archived = true;
  return exercise;
}

function readSlot(value: unknown): ReminderSlot | null {
  if (!isRecord(value)) return null;
  if (typeof value.time !== 'string' || !/^\d{2}:\d{2}$/.test(value.time)) return null;
  return { time: value.time, enabled: value.enabled !== false };
}

/**
 * Rebuilds app data from anything that was stored or imported, dropping what
 * does not have the expected shape. Returns null when the value is not app
 * data at all, so a wrong file never replaces the user's sessions.
 */
export function readData(value: unknown, now: Date): AppData | null {
  if (!isRecord(value) || value.version !== 1 || !Array.isArray(value.sessions)) return null;
  const initial = createInitialData(now);

  const sessions = value.sessions.map(readSession).filter((session) => session !== null);
  const exercises = Array.isArray(value.exercises)
    ? value.exercises.map(readExercise).filter((exercise) => exercise !== null)
    : [];

  const settings = structuredClone(DEFAULT_SETTINGS);
  const reminders = isRecord(value.settings) ? value.settings.reminders : undefined;
  if (isRecord(reminders)) {
    settings.reminders.enabled = reminders.enabled !== false;
    settings.reminders.strict = reminders.strict === true;
    if (Array.isArray(reminders.slots)) {
      const slots = reminders.slots.map(readSlot).filter((slot) => slot !== null);
      if (slots.length > 0) settings.reminders.slots = slots;
    }
  }

  return {
    version: 1,
    installedAt: isValidDate(value.installedAt)
      ? new Date(value.installedAt).toISOString()
      : initial.installedAt,
    sessions,
    exercises: exercises.length > 0 ? exercises : initial.exercises,
    settings,
    usedLines: Array.isArray(value.usedLines)
      ? value.usedLines.filter((line) => typeof line === 'string')
      : [],
  };
}

const csvCell = (value: string | number | undefined): string => {
  if (value === undefined) return '';
  const text = typeof value === 'number' ? String(value).replace('.', ',') : value;
  return /[";\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/**
 * Sessions as CSV, oldest first. Semicolons and decimal commas, so that a
 * French spreadsheet opens it without an import dialog.
 */
export function toCsv(data: AppData): string {
  const rows = [
    ['Date', 'Heure', 'Exercice', 'Durée (min)', 'Flexion (°)', 'Pied-hanche (cm)', 'Note'],
  ];
  const sessions = [...data.sessions].sort(
    (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime(),
  );
  for (const session of sessions) {
    const at = new Date(session.at);
    rows.push([
      dayKey(at),
      formatTime(at),
      csvCell(findExercise(data.exercises, session.exerciseId).label),
      csvCell(session.minutes),
      csvCell(session.flexionDeg),
      csvCell(session.footHipCm),
      csvCell(session.note),
    ]);
  }
  return rows.map((row) => row.join(';')).join('\n') + '\n';
}
