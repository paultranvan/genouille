import { useId, useRef, useState, type PointerEvent } from 'react';
import { formatShortDay } from '../../domain/dates';
import type { MeasurePoint } from '../../domain/stats';
import { formatNumber } from '../../domain/text';

interface LineChartProps {
  points: MeasurePoint[];
  /** Unit appended to values: "°", " cm". */
  unit: string;
  /** CSS colour of the series. */
  color: string;
  /** What is plotted, for screen readers. */
  label: string;
}

const WIDTH = 340;
const HEIGHT = 170;
const PAD = { top: 14, right: 46, bottom: 24, left: 34 };

/** A few round values covering [min, max]. */
function niceTicks(min: number, max: number): number[] {
  const span = Math.max(max - min, 1);
  const rough = span / 3;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((m) => m * magnitude).find((s) => s >= rough) ?? rough;
  const first = Math.floor(min / step) * step;
  const ticks: number[] = [];
  for (let tick = first; tick < max + step; tick += step) ticks.push(Number(tick.toFixed(6)));
  return ticks;
}

/**
 * One measure over time. Days are placed on a true time scale, so a week
 * without a measure shows as a gap in the dots rather than vanishing.
 */
export function LineChart({ points, unit, color, label }: LineChartProps) {
  const [active, setActive] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const gradientId = useId();

  const values = points.map((point) => point.value);
  const ticks = niceTicks(Math.min(...values), Math.max(...values));
  const yMin = ticks[0]!;
  const yMax = ticks[ticks.length - 1]!;
  const tMin = points[0]!.day.getTime();
  const tMax = points[points.length - 1]!.day.getTime();
  const plotWidth = WIDTH - PAD.left - PAD.right;
  const plotHeight = HEIGHT - PAD.top - PAD.bottom;

  const x = (point: MeasurePoint) =>
    tMax === tMin
      ? PAD.left + plotWidth / 2
      : PAD.left + ((point.day.getTime() - tMin) / (tMax - tMin)) * plotWidth;
  const y = (value: number) => PAD.top + (1 - (value - yMin) / (yMax - yMin || 1)) * plotHeight;

  const coords = points.map((point) => ({ x: x(point), y: y(point.value) }));
  const line = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const baseline = PAD.top + plotHeight;
  const area = `${line} L ${coords[coords.length - 1]!.x.toFixed(1)} ${baseline} L ${coords[0]!.x.toFixed(1)} ${baseline} Z`;

  const last = points.length - 1;
  const shown = active ?? last;

  /** The finger aims at a date: snap to the nearest measured day. */
  const track = (event: PointerEvent<SVGSVGElement>) => {
    const box = svgRef.current?.getBoundingClientRect();
    if (!box) return;
    const pointerX = ((event.clientX - box.left) / box.width) * WIDTH;
    let nearest = 0;
    coords.forEach((c, i) => {
      if (Math.abs(c.x - pointerX) < Math.abs(coords[nearest]!.x - pointerX)) nearest = i;
    });
    setActive(nearest);
  };

  const first = points[0]!;
  const final = points[last]!;
  const summary =
    `${label} : ${points.length} mesures, de ${formatNumber(first.value)}${unit} le ${formatShortDay(first.day)} ` +
    `à ${formatNumber(final.value)}${unit} le ${formatShortDay(final.day)}`;

  // Keep the readout inside the plot when the active point is near an edge.
  const tipX = Math.min(Math.max(coords[shown]!.x, PAD.left + 34), WIDTH - 40);
  const tipAbove = coords[shown]!.y > PAD.top + 34;

  return (
    <svg
      ref={svgRef}
      className="chart"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={summary}
      onPointerDown={track}
      onPointerMove={track}
      onPointerLeave={() => setActive(null)}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.16} />
          <stop offset="100%" stopColor={color} stopOpacity={0.02} />
        </linearGradient>
      </defs>

      {ticks.map((tick) => (
        <g key={tick}>
          <line
            className="chart-grid"
            x1={PAD.left}
            x2={WIDTH - PAD.right}
            y1={y(tick)}
            y2={y(tick)}
          />
          <text
            className="chart-tick"
            x={PAD.left - 8}
            y={y(tick)}
            textAnchor="end"
            dominantBaseline="middle"
          >
            {formatNumber(tick)}
          </text>
        </g>
      ))}
      <text
        className="chart-tick"
        x={coords[0]!.x}
        y={HEIGHT - 6}
        textAnchor={points.length > 1 ? 'start' : 'middle'}
      >
        {formatShortDay(first.day)}
      </text>
      {points.length > 1 && (
        <text className="chart-tick" x={coords[last]!.x} y={HEIGHT - 6} textAnchor="end">
          {formatShortDay(final.day)}
        </text>
      )}

      {points.length > 1 && <path d={area} fill={`url(#${gradientId})`} />}
      {points.length > 1 && (
        <path
          d={line}
          fill="none"
          stroke={color}
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}
      {/* Each measured day is a small dot: gaps between measures stay visible. */}
      {points.length <= 40 &&
        coords.map((c, i) =>
          i === shown ? null : <circle key={i} cx={c.x} cy={c.y} r={2.5} fill={color} />,
        )}

      {active !== null && (
        <line
          className="chart-crosshair"
          x1={coords[shown]!.x}
          x2={coords[shown]!.x}
          y1={PAD.top}
          y2={baseline}
        />
      )}
      <circle
        className="chart-marker"
        cx={coords[shown]!.x}
        cy={coords[shown]!.y}
        r={5}
        fill={color}
      />

      {active === null ? (
        // At rest, only the latest value is labelled.
        <text
          className="chart-value"
          x={coords[last]!.x + 10}
          y={coords[last]!.y}
          dominantBaseline="middle"
        >
          {formatNumber(final.value)}
          {unit}
        </text>
      ) : (
        <g
          transform={`translate(${tipX} ${tipAbove ? coords[shown]!.y - 14 : coords[shown]!.y + 30})`}
        >
          <text className="chart-tip" textAnchor="middle">
            <tspan className="chart-tip-value">
              {formatNumber(points[shown]!.value)}
              {unit}
            </tspan>
            <tspan className="chart-tip-label" dx={6}>
              {formatShortDay(points[shown]!.day)}
            </tspan>
          </text>
        </g>
      )}
    </svg>
  );
}
