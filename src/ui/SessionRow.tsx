import { formatMinutes, formatTime } from '../domain/dates';
import { findExercise } from '../domain/exercises';
import { formatNumber } from '../domain/text';
import type { ExerciseType, Session } from '../domain/types';
import { ChevronIcon } from './icons';

interface SessionRowProps {
  session: Session;
  exercises: ExerciseType[];
  onEdit: (session: Session) => void;
}

/** One logged session, as a row that opens it for editing. */
export function SessionRow({ session, exercises, onEdit }: SessionRowProps) {
  const exercise = findExercise(exercises, session.exerciseId);
  const details = [formatTime(new Date(session.at))];
  if (session.flexionDeg !== undefined) details.push(`${formatNumber(session.flexionDeg)}°`);
  if (session.footHipCm !== undefined) details.push(`${formatNumber(session.footHipCm)} cm`);

  return (
    <li>
      <button type="button" className="session-row" onClick={() => onEdit(session)}>
        <span className="session-emoji" aria-hidden="true">
          {exercise.emoji}
        </span>
        <span className="session-main">
          <span className="session-title">{exercise.label}</span>
          <span className="session-details">{details.join(' · ')}</span>
          {session.note && <span className="session-note">{session.note}</span>}
        </span>
        <span className="session-minutes">{formatMinutes(session.minutes)}</span>
        <span className="session-chevron">
          <ChevronIcon />
        </span>
      </button>
    </li>
  );
}
