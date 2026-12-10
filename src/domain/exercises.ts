import type { ExerciseType } from './types';

/** Starting list for a knee rehabilitation; the user edits it in the settings. */
export const DEFAULT_EXERCISES: ExerciseType[] = [
  { id: 'flexion', label: 'Flexion', emoji: '🦵' },
  { id: 'extension', label: 'Extension', emoji: '📏' },
  { id: 'quadriceps', label: 'Quadriceps', emoji: '💪' },
  { id: 'etirements', label: 'Étirements', emoji: '🧘' },
  { id: 'velo', label: 'Vélo', emoji: '🚲' },
  { id: 'marche', label: 'Marche', emoji: '🚶' },
  { id: 'kine', label: 'Séance de kiné', emoji: '🩺' },
  { id: 'glace', label: 'Glaçage', emoji: '🧊' },
];

/** Shown when a session points at a type that no longer exists. */
export const UNKNOWN_EXERCISE: ExerciseType = { id: '?', label: 'Exercice', emoji: '🐸' };

export function findExercise(exercises: ExerciseType[], id: string): ExerciseType {
  return exercises.find((exercise) => exercise.id === id) ?? UNKNOWN_EXERCISE;
}
