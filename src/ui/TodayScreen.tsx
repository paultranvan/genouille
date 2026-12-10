import { useEffect, useState } from 'react';
import { formatDay, formatMinutes } from '../domain/dates';
import { frogState } from '../domain/mood';
import {
  bestMeasure,
  byNewest,
  currentStreak,
  latestMeasure,
  measureSeries,
  sessionsOnDay,
  totalMinutes,
  type Measure,
} from '../domain/stats';
import { formatNumber } from '../domain/text';
import type { Session } from '../domain/types';
import {
  reminderPermission,
  requestReminderPermission,
  type ReminderPermission,
} from '../native/notifications';
import { useData, useStore } from '../store/store';
import { Frog } from './Frog';
import { PlusIcon } from './icons';
import { SessionRow } from './SessionRow';

interface TodayScreenProps {
  now: Date;
  onAdd: () => void;
  onEdit: (session: Session) => void;
}

const fullDate = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

/** Asks for the notification permission, once, in context. */
function ReminderPrompt() {
  const data = useData();
  const [permission, setPermission] = useState<ReminderPermission | null>(null);

  useEffect(() => {
    void reminderPermission().then(setPermission);
  }, []);

  if (permission !== 'prompt' && permission !== 'denied') return null;
  if (!data.settings.reminders.enabled) return null;

  const allow = async () => {
    const result = await requestReminderPermission();
    setPermission(result);
    // Granting is what makes scheduling possible: plan the reminders now.
    if (result === 'granted') useStore.getState().setReminders(data.settings.reminders);
  };

  return (
    <section className="card prompt-card">
      <p>
        <strong>Genouille aimerait pouvoir te faire culpabiliser.</strong> Autorise les
        notifications pour recevoir ses rappels quand rien n’est enregistré.
      </p>
      {permission === 'prompt' ? (
        <button type="button" className="button button-secondary" onClick={allow}>
          Autoriser les rappels
        </button>
      ) : (
        <p className="hint">
          Les notifications sont bloquées : autorise-les dans les réglages Android de l’application.
        </p>
      )}
    </section>
  );
}

function MeasureTile({ measure, label, unit }: { measure: Measure; label: string; unit: string }) {
  const { sessions } = useData();
  const latest = latestMeasure(sessions, measure)?.[measure];
  if (latest === undefined) return null;
  const series = measureSeries(sessions, measure);
  const first = series[0]!.value;
  const best = bestMeasure(sessions, measure)!;
  const delta = latest - first;
  const improving = measure === 'flexionDeg' ? delta > 0 : delta < 0;

  return (
    <div className="tile">
      <span className="tile-label">{label}</span>
      <span className="tile-value">
        {formatNumber(latest)}
        <small>{unit}</small>
      </span>
      <span className="tile-sub">
        {series.length > 1 && delta !== 0 ? (
          <>
            <span className={improving ? 'delta delta-good' : 'delta'}>
              {delta > 0 ? '+' : '−'}
              {formatNumber(Math.abs(delta))}
              {unit}
            </span>{' '}
            depuis le début
          </>
        ) : (
          <>
            Record : {formatNumber(best)}
            {unit}
          </>
        )}
      </span>
    </div>
  );
}

export function TodayScreen({ now, onAdd, onEdit }: TodayScreenProps) {
  const data = useData();
  const today = byNewest(sessionsOnDay(data.sessions, now));
  const streak = currentStreak(data.sessions, now);
  const frog = frogState(data.sessions, now);
  const minutes = totalMinutes(today);
  const date = fullDate.format(now);

  return (
    <div className="screen">
      <header className="screen-header">
        <h1>Genouille</h1>
        <p>{date.charAt(0).toUpperCase() + date.slice(1)}</p>
      </header>

      <section className={`hero hero-${frog.mood}`}>
        <Frog mood={frog.mood} size={132} />
        <p className="bubble">{frog.line}</p>
      </section>

      <button
        type="button"
        className="button button-primary button-wide button-big"
        onClick={onAdd}
      >
        <PlusIcon /> Enregistrer une séance
      </button>

      <section className="tiles">
        <div className="tile">
          <span className="tile-label">{formatDay(now, now)}</span>
          <span className="tile-value">
            {today.length}
            <small>{today.length > 1 ? ' séances' : ' séance'}</small>
          </span>
          <span className="tile-sub">
            {minutes > 0 ? formatMinutes(minutes) : 'Rien pour l’instant'}
          </span>
        </div>
        <div className="tile">
          <span className="tile-label">Série</span>
          <span className="tile-value">
            {streak}
            <small>{streak > 1 ? ' jours' : ' jour'}</small>
          </span>
          <span className="tile-sub">
            {data.sessions.length === 0
              ? 'Elle démarre à la première séance'
              : streak === 0
                ? 'À relancer aujourd’hui'
                : today.length > 0
                  ? 'Protégée pour aujourd’hui'
                  : 'En danger : rien aujourd’hui'}
          </span>
        </div>
        <MeasureTile measure="flexionDeg" label="Flexion" unit="°" />
        <MeasureTile measure="footHipCm" label="Pied–hanche" unit=" cm" />
      </section>

      <ReminderPrompt />

      {today.length > 0 && (
        <section>
          <h2 className="section-title">Séances du jour</h2>
          <ul className="card list">
            {today.map((session) => (
              <SessionRow
                key={session.id}
                session={session}
                exercises={data.exercises}
                onEdit={onEdit}
              />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
