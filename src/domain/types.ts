/** A kind of exercise the user can log (editable in the settings). */
export interface ExerciseType {
  id: string;
  label: string;
  emoji: string;
  /** Archived types stay attached to past sessions but are no longer offered. */
  archived?: boolean;
}

/** One logged exercise: what, when, how long, and the optional knee measures. */
export interface Session {
  id: string;
  /** When the exercise was done, ISO 8601. */
  at: string;
  exerciseId: string;
  minutes: number;
  /** Maximum knee flexion, in degrees. Higher is better. */
  flexionDeg?: number;
  /** Foot-to-hip distance at maximum flexion, lying down, in cm. Lower is better. */
  footHipCm?: number;
  note?: string;
}

export interface ReminderSlot {
  /** Local time of day, "HH:MM". */
  time: string;
  enabled: boolean;
}

export interface ReminderSettings {
  enabled: boolean;
  slots: ReminderSlot[];
  /**
   * When false, a reminder stays silent as soon as one session was logged that
   * day. When true, each reminder wants a session since the previous reminder.
   */
  strict: boolean;
}

export interface Settings {
  reminders: ReminderSettings;
}

/** Everything the app persists. */
export interface AppData {
  version: 1;
  /** First launch, ISO 8601. Used to measure idleness before any session. */
  installedAt: string;
  sessions: Session[];
  exercises: ExerciseType[];
  settings: Settings;
  /** Ids of celebration lines already shown, so they do not come back early. */
  usedLines: string[];
}
