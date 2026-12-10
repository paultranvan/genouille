import { formatMinutes, formatShortDay } from '../domain/dates';
import {
  currentStreak,
  longestStreak,
  measureSeries,
  recentActivity,
  totalMinutes,
  type Measure,
  type MeasurePoint,
} from '../domain/stats';
import { formatNumber } from '../domain/text';
import { useData } from '../store/store';
import { ColumnChart } from './charts/ColumnChart';
import { LineChart } from './charts/LineChart';

const ACTIVITY_DAYS = 14;

interface MeasureCardProps {
  measure: Measure;
  title: string;
  unit: string;
  color: string;
  /** What to say when nothing was measured yet. */
  empty: string;
}

/** Every value of a series, for readers who prefer a table to a curve. */
function ValuesTable({
  points,
  unit,
  title,
}: {
  points: MeasurePoint[];
  unit: string;
  title: string;
}) {
  return (
    <details className="values">
      <summary>Voir les valeurs</summary>
      <table>
        <caption className="visually-hidden">{title}, meilleure valeur par jour</caption>
        <tbody>
          {[...points].reverse().map((point) => (
            <tr key={point.day.getTime()}>
              <th scope="row">{formatShortDay(point.day)}</th>
              <td>
                {formatNumber(point.value)}
                {unit}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

function MeasureCard({ measure, title, unit, color, empty }: MeasureCardProps) {
  const { sessions } = useData();
  const points = measureSeries(sessions, measure);

  if (points.length === 0) {
    return (
      <section className="card chart-card">
        <h2>{title}</h2>
        <p className="empty">{empty}</p>
      </section>
    );
  }

  const first = points[0]!;
  const last = points[points.length - 1]!;
  const delta = last.value - first.value;
  const improving = measure === 'flexionDeg' ? delta > 0 : delta < 0;

  return (
    <section className="card chart-card">
      <div className="chart-head">
        <h2>{title}</h2>
        <p className="chart-figure">
          {formatNumber(last.value)}
          <small>{unit}</small>
        </p>
      </div>
      <p className="chart-sub">
        {points.length > 1 && delta !== 0 ? (
          <>
            <span className={improving ? 'delta delta-good' : 'delta'}>
              {delta > 0 ? '+' : '−'}
              {formatNumber(Math.abs(delta))}
              {unit}
            </span>{' '}
            depuis le {formatShortDay(first.day)}
          </>
        ) : points.length > 1 ? (
          <>Stable depuis le {formatShortDay(first.day)}</>
        ) : (
          <>Première mesure le {formatShortDay(first.day)}. La courbe arrive avec la suivante.</>
        )}
      </p>
      <LineChart points={points} unit={unit} color={color} label={title} />
      <ValuesTable points={points} unit={unit} title={title} />
    </section>
  );
}

export function ProgressScreen({ now }: { now: Date }) {
  const { sessions } = useData();
  const activity = recentActivity(sessions, now, ACTIVITY_DAYS);
  const recentMinutes = activity.reduce((sum, day) => sum + day.minutes, 0);
  const streak = currentStreak(sessions, now);
  const best = longestStreak(sessions);

  return (
    <div className="screen">
      <header className="screen-header">
        <h1>Progrès</h1>
      </header>

      <section className="tiles">
        <div className="tile">
          <span className="tile-label">Série en cours</span>
          <span className="tile-value">
            {streak}
            <small>{streak > 1 ? ' jours' : ' jour'}</small>
          </span>
        </div>
        <div className="tile">
          <span className="tile-label">Meilleure série</span>
          <span className="tile-value">
            {best}
            <small>{best > 1 ? ' jours' : ' jour'}</small>
          </span>
        </div>
        <div className="tile">
          <span className="tile-label">Séances</span>
          <span className="tile-value">{sessions.length}</span>
        </div>
        <div className="tile">
          <span className="tile-label">Temps total</span>
          <span className="tile-value">{formatMinutes(totalMinutes(sessions))}</span>
        </div>
      </section>

      <MeasureCard
        measure="flexionDeg"
        title="Flexion"
        unit="°"
        color="var(--series-flexion)"
        empty="Note ta flexion en enregistrant une séance : ta courbe apparaîtra ici."
      />
      <MeasureCard
        measure="footHipCm"
        title="Distance pied–hanche"
        unit=" cm"
        color="var(--series-distance)"
        empty="Note la distance pied–hanche en enregistrant une séance : plus elle baisse, mieux ton genou plie."
      />

      <section className="card chart-card">
        <div className="chart-head">
          <h2>Activité</h2>
          <p className="chart-figure">{formatMinutes(recentMinutes)}</p>
        </div>
        <p className="chart-sub">Minutes d’exercice par jour, {ACTIVITY_DAYS} derniers jours</p>
        <ColumnChart days={activity} />
      </section>
    </div>
  );
}
