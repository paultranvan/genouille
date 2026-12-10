import { dayKey, formatDay, formatMinutes } from '../domain/dates';
import { byNewest, totalMinutes } from '../domain/stats';
import type { Session } from '../domain/types';
import { useData } from '../store/store';
import { Frog } from './Frog';
import { SessionRow } from './SessionRow';

interface HistoryScreenProps {
  now: Date;
  onEdit: (session: Session) => void;
}

export function HistoryScreen({ now, onEdit }: HistoryScreenProps) {
  const data = useData();

  const days: { key: string; date: Date; sessions: Session[] }[] = [];
  for (const session of byNewest(data.sessions)) {
    const date = new Date(session.at);
    const key = dayKey(date);
    const last = days[days.length - 1];
    if (last?.key === key) last.sessions.push(session);
    else days.push({ key, date, sessions: [session] });
  }

  return (
    <div className="screen">
      <header className="screen-header">
        <h1>Historique</h1>
      </header>

      {days.length === 0 && (
        <div className="empty-state">
          <Frog mood="waiting" size={110} />
          <p>Aucune séance pour l’instant. La première sera la plus belle.</p>
        </div>
      )}

      {days.map((day) => (
        <section key={day.key}>
          <h2 className="section-title section-title-row">
            <span>{formatDay(day.date, now)}</span>
            <span className="section-total">{formatMinutes(totalMinutes(day.sessions))}</span>
          </h2>
          <ul className="card list">
            {day.sessions.map((session) => (
              <SessionRow
                key={session.id}
                session={session}
                exercises={data.exercises}
                onEdit={onEdit}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
