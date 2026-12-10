import { useState, type FormEvent } from 'react';
import { formatDay, formatTime, toLocalInputValue } from '../domain/dates';
import { byNewest, latestMeasure } from '../domain/stats';
import { formatNumber } from '../domain/text';
import type { Session } from '../domain/types';
import { buzzTap } from '../native/haptics';
import { useData, useStore, type SessionDraft } from '../store/store';
import { CloseIcon } from './icons';

interface SessionSheetProps {
  /** The session to edit; absent when logging a new one. */
  editing?: Session;
  now: Date;
  onClose: () => void;
  /** Called with the draft once it is valid. */
  onSubmit: (draft: SessionDraft) => void;
}

const QUICK_MINUTES = [5, 10, 15, 20, 30, 45];
const MAX_MINUTES = 600;

/** Reads "92", "92,5" or "92.5"; undefined when empty, NaN when not a number. */
function parseMeasure(text: string): number | undefined {
  const trimmed = text.trim();
  if (trimmed === '') return undefined;
  return /^\d+([.,]\d+)?$/.test(trimmed) ? Number(trimmed.replace(',', '.')) : Number.NaN;
}

export function SessionSheet({ editing, now, onClose, onSubmit }: SessionSheetProps) {
  const data = useData();
  const deleteSession = useStore((store) => store.deleteSession);

  const previous = byNewest(data.sessions)[0];
  const choices = data.exercises.filter(
    (exercise) => !exercise.archived || exercise.id === editing?.exerciseId,
  );

  const [exerciseId, setExerciseId] = useState(
    editing?.exerciseId ?? previous?.exerciseId ?? choices[0]?.id ?? '',
  );
  const [minutes, setMinutes] = useState(String(editing?.minutes ?? previous?.minutes ?? 10));
  const [flexion, setFlexion] = useState(
    editing?.flexionDeg !== undefined ? formatNumber(editing.flexionDeg) : '',
  );
  const [distance, setDistance] = useState(
    editing?.footHipCm !== undefined ? formatNumber(editing.footHipCm) : '',
  );
  const [note, setNote] = useState(editing?.note ?? '');
  /** Null means "now", resolved when saving. */
  const [when, setWhen] = useState<string | null>(
    editing ? toLocalInputValue(new Date(editing.at)) : null,
  );
  const [error, setError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const lastFlexion = latestMeasure(data.sessions, 'flexionDeg')?.flexionDeg;
  const lastDistance = latestMeasure(data.sessions, 'footHipCm')?.footHipCm;

  const changeMinutes = (delta: number) => {
    const current = Number.parseInt(minutes, 10) || 0;
    setMinutes(String(Math.min(MAX_MINUTES, Math.max(1, current + delta))));
    buzzTap();
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const duration = Number.parseInt(minutes, 10);
    const flexionDeg = parseMeasure(flexion);
    const footHipCm = parseMeasure(distance);
    const at = when ? new Date(when) : new Date();

    if (!exerciseId) return setError('Choisis un type d’exercice.');
    if (!Number.isFinite(duration) || duration < 1 || duration > MAX_MINUTES) {
      return setError('La durée doit être comprise entre 1 et 600 minutes.');
    }
    if (flexionDeg !== undefined && !(flexionDeg > 0 && flexionDeg <= 180)) {
      return setError('La flexion doit être un angle entre 1 et 180°.');
    }
    if (footHipCm !== undefined && !(footHipCm > 0 && footHipCm <= 150)) {
      return setError('La distance pied–hanche doit être comprise entre 1 et 150 cm.');
    }
    if (Number.isNaN(at.getTime())) return setError('La date n’est pas valide.');
    if (at.getTime() > Date.now() + 60_000) {
      return setError('Une séance ne peut pas être dans le futur. Bien tenté.');
    }

    const draft: SessionDraft = { at: at.toISOString(), exerciseId, minutes: duration };
    if (flexionDeg !== undefined) draft.flexionDeg = flexionDeg;
    if (footHipCm !== undefined) draft.footHipCm = footHipCm;
    if (note.trim() !== '') draft.note = note.trim();
    onSubmit(draft);
  };

  const remove = () => {
    if (!editing) return;
    if (!confirmingDelete) return setConfirmingDelete(true);
    deleteSession(editing.id);
    onClose();
  };

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <form
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        onClick={(event) => event.stopPropagation()}
        onSubmit={submit}
        noValidate
      >
        <header className="sheet-header">
          <h2 id="sheet-title">{editing ? 'Modifier la séance' : 'Nouvelle séance'}</h2>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Fermer">
            <CloseIcon />
          </button>
        </header>

        <div className="sheet-body">
          <fieldset className="field">
            <legend>Exercice</legend>
            <div className="chips">
              {choices.map((exercise) => (
                <label
                  key={exercise.id}
                  className={exercise.id === exerciseId ? 'chip chip-on' : 'chip'}
                >
                  <input
                    type="radio"
                    name="exercise"
                    className="visually-hidden"
                    checked={exercise.id === exerciseId}
                    onChange={() => setExerciseId(exercise.id)}
                  />
                  <span aria-hidden="true">{exercise.emoji}</span> {exercise.label}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="field">
            <legend>Durée</legend>
            <div className="stepper">
              <button
                type="button"
                onClick={() => changeMinutes(-1)}
                aria-label="Une minute de moins"
              >
                −
              </button>
              <label className="stepper-value">
                <input
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={minutes}
                  onChange={(event) =>
                    setMinutes(event.target.value.replace(/\D/g, '').slice(0, 3))
                  }
                  aria-label="Durée en minutes"
                />
                <span>min</span>
              </label>
              <button
                type="button"
                onClick={() => changeMinutes(1)}
                aria-label="Une minute de plus"
              >
                +
              </button>
            </div>
            <div className="chips chips-center">
              {QUICK_MINUTES.map((value) => (
                <button
                  key={value}
                  type="button"
                  className={
                    String(value) === minutes ? 'chip chip-small chip-on' : 'chip chip-small'
                  }
                  onClick={() => setMinutes(String(value))}
                >
                  {value}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="field">
            <legend>
              Mesures <span className="optional">facultatif</span>
            </legend>
            <div className="measure-grid">
              <label className="measure">
                <span className="measure-label">Flexion</span>
                <span className="measure-input">
                  <input
                    inputMode="decimal"
                    value={flexion}
                    onChange={(event) => setFlexion(event.target.value)}
                    placeholder={lastFlexion !== undefined ? formatNumber(lastFlexion) : '–'}
                  />
                  <span>°</span>
                </span>
              </label>
              <label className="measure">
                <span className="measure-label">Pied–hanche</span>
                <span className="measure-input">
                  <input
                    inputMode="decimal"
                    value={distance}
                    onChange={(event) => setDistance(event.target.value)}
                    placeholder={lastDistance !== undefined ? formatNumber(lastDistance) : '–'}
                  />
                  <span>cm</span>
                </span>
              </label>
            </div>
            <p className="hint">
              Pied–hanche : la distance entre le pied et la hanche, allongé, genou plié au maximum.
            </p>
          </fieldset>

          <div className="field">
            <div className="field-row">
              <span className="field-title">Quand</span>
              {when === null ? (
                <button
                  type="button"
                  className="link-button"
                  onClick={() => setWhen(toLocalInputValue(new Date()))}
                >
                  Maintenant · changer
                </button>
              ) : (
                <input
                  type="datetime-local"
                  className="text-input when-input"
                  value={when}
                  max={toLocalInputValue(now)}
                  onChange={(event) => setWhen(event.target.value)}
                  aria-label="Date et heure de la séance"
                />
              )}
            </div>
          </div>

          <label className="field">
            <span className="field-title">
              Note <span className="optional">facultatif</span>
            </span>
            <input
              className="text-input"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Ressenti, douleur, détail…"
              maxLength={200}
            />
          </label>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </div>

        <footer className="sheet-footer">
          {editing && (
            <button type="button" className="button button-danger" onClick={remove}>
              {confirmingDelete ? 'Confirmer la suppression' : 'Supprimer'}
            </button>
          )}
          <button type="submit" className="button button-primary button-grow">
            {editing ? 'Enregistrer' : 'C’est fait !'}
          </button>
        </footer>
        {editing && (
          <p className="sheet-caption">
            Séance du {formatDay(new Date(editing.at), now).toLowerCase()} à{' '}
            {formatTime(new Date(editing.at))}
          </p>
        )}
      </form>
    </div>
  );
}
