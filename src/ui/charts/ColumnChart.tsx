import { useState } from 'react';
import { formatMinutes, formatShortDay } from '../../domain/dates';
import type { DayActivity } from '../../domain/stats';

interface ColumnChartProps {
  days: DayActivity[];
}

const WIDTH = 340;
const HEIGHT = 150;
const PAD = { top: 22, right: 4, bottom: 22, left: 4 };
const MAX_BAR = 16;
const weekday = new Intl.DateTimeFormat('fr-FR', { weekday: 'narrow' });

/** Path of a column with a rounded top and a square foot on the baseline. */
function column(x: number, top: number, width: number, bottom: number): string {
  const radius = Math.min(4, width / 2, bottom - top);
  return (
    `M ${x} ${bottom} L ${x} ${top + radius} Q ${x} ${top} ${x + radius} ${top} ` +
    `L ${x + width - radius} ${top} Q ${x + width} ${top} ${x + width} ${top + radius} L ${x + width} ${bottom} Z`
  );
}

/** Minutes of exercise per day. Tap a day to read its value. */
export function ColumnChart({ days }: ColumnChartProps) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(...days.map((day) => day.minutes), 1);
  const slot = (WIDTH - PAD.left - PAD.right) / days.length;
  const barWidth = Math.min(MAX_BAR, slot - 6);
  const baseline = HEIGHT - PAD.bottom;
  const plotHeight = baseline - PAD.top;
  const today = days.length - 1;
  const shown = active ?? today;

  const total = days.reduce((sum, day) => sum + day.minutes, 0);
  const activeDays = days.filter((day) => day.minutes > 0).length;
  const summary = `${formatMinutes(total)} d’exercice sur les ${days.length} derniers jours, répartis sur ${activeDays} jours.`;

  return (
    <svg className="chart" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={summary}>
      <line
        className="chart-grid"
        x1={PAD.left}
        x2={WIDTH - PAD.right}
        y1={baseline}
        y2={baseline}
      />
      {days.map((day, i) => {
        const center = PAD.left + slot * i + slot / 2;
        const height = day.minutes === 0 ? 0 : Math.max(4, (day.minutes / max) * plotHeight);
        const isShown = i === shown;
        return (
          <g key={day.day.getTime()} onPointerDown={() => setActive(i === active ? null : i)}>
            {/* The whole slot is the touch target, not just the painted bar. */}
            <rect x={center - slot / 2} y={0} width={slot} height={HEIGHT} fill="transparent" />
            {day.minutes === 0 ? (
              <circle className="chart-empty" cx={center} cy={baseline - 5} r={2} />
            ) : (
              <path
                d={column(center - barWidth / 2, baseline - height, barWidth, baseline)}
                className={isShown ? 'chart-bar chart-bar-active' : 'chart-bar'}
              />
            )}
            {isShown && (
              // Centred on its column even at the edges: the card's padding leaves room.
              <text
                className="chart-tip chart-tip-value"
                x={center}
                y={Math.max(12, baseline - height - 7)}
                textAnchor="middle"
              >
                {day.minutes === 0 ? '0 min' : formatMinutes(day.minutes)}
              </text>
            )}
            <text
              className={isShown ? 'chart-tick chart-tick-active' : 'chart-tick'}
              x={center}
              y={HEIGHT - 6}
              textAnchor="middle"
            >
              {weekday.format(day.day).toUpperCase()}
            </text>
          </g>
        );
      })}
      {active !== null && (
        <text className="chart-tick" x={WIDTH - PAD.right} y={10} textAnchor="end">
          {formatShortDay(days[shown]!.day)}
        </text>
      )}
    </svg>
  );
}
