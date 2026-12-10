import { Preferences } from '@capacitor/preferences';
import { create } from 'zustand';
import { celebrate, type Celebration } from '../domain/celebrate';
import { createInitialData, readData } from '../domain/data';
import type { AppData, ExerciseType, ReminderSettings, Session } from '../domain/types';
import { clearDeliveredReminders, syncReminders } from '../native/notifications';

// Preferences is the phone's native key-value store (and localStorage in a
// browser): unlike the WebView's own storage, the system does not evict it.
const STORAGE_KEY = 'genouille.data';

export type SessionDraft = Omit<Session, 'id'>;

interface Store {
  /** Null until the stored data has been read. */
  data: AppData | null;
  load: () => Promise<void>;
  /** Logs a session and returns the celebration it earned. */
  addSession: (draft: SessionDraft) => Celebration;
  updateSession: (id: string, draft: SessionDraft) => void;
  deleteSession: (id: string) => void;
  saveExercise: (exercise: ExerciseType) => void;
  setReminders: (reminders: ReminderSettings) => void;
  /** Replaces everything with imported data. */
  replaceData: (data: AppData) => void;
}

function persist(data: AppData): void {
  void Preferences.set({ key: STORAGE_KEY, value: JSON.stringify(data) });
  void syncReminders(data).catch((error) => console.warn('Reminders not scheduled', error));
}

export const newId = (): string => crypto.randomUUID();

export const useStore = create<Store>((set, get) => {
  /** Applies a change to the data, then saves it and replans the reminders. */
  const commit = (change: (data: AppData) => AppData): AppData => {
    const current = get().data;
    if (!current) throw new Error('Data used before it was loaded');
    const next = change(current);
    set({ data: next });
    persist(next);
    return next;
  };

  return {
    data: null,

    load: async () => {
      const now = new Date();
      let data: AppData | null = null;
      try {
        const { value } = await Preferences.get({ key: STORAGE_KEY });
        if (value) {
          try {
            data = readData(JSON.parse(value), now);
          } catch {
            data = null;
          }
          // Never overwrite data that could not be read: set it aside first.
          if (!data) await Preferences.set({ key: `${STORAGE_KEY}.unreadable`, value });
        }
      } catch (error) {
        console.warn('Stored data unreadable, starting fresh', error);
      }
      const loaded = data ?? createInitialData(now);
      set({ data: loaded });
      persist(loaded);
    },

    addSession: (draft) => {
      const session: Session = { ...draft, id: newId() };
      let celebration!: Celebration;
      commit((data) => {
        const sessions = [...data.sessions, session];
        const result = celebrate({
          session,
          sessions,
          exercises: data.exercises,
          usedLines: data.usedLines,
        });
        celebration = result.celebration;
        return { ...data, sessions, usedLines: result.usedLines };
      });
      // The guilt trips still in the notification shade are no longer deserved.
      void clearDeliveredReminders().catch(() => {});
      return celebration;
    },

    updateSession: (id, draft) => {
      commit((data) => ({
        ...data,
        sessions: data.sessions.map((session) => (session.id === id ? { ...draft, id } : session)),
      }));
    },

    deleteSession: (id) => {
      commit((data) => ({
        ...data,
        sessions: data.sessions.filter((session) => session.id !== id),
      }));
    },

    saveExercise: (exercise) => {
      commit((data) => ({
        ...data,
        exercises: data.exercises.some((existing) => existing.id === exercise.id)
          ? data.exercises.map((existing) => (existing.id === exercise.id ? exercise : existing))
          : [...data.exercises, exercise],
      }));
    },

    setReminders: (reminders) => {
      commit((data) => ({ ...data, settings: { ...data.settings, reminders } }));
    },

    replaceData: (data) => {
      commit(() => data);
    },
  };
});

/** The loaded data. Only for components rendered once loading is done. */
export function useData(): AppData {
  const data = useStore((store) => store.data);
  if (!data) throw new Error('Data used before it was loaded');
  return data;
}
