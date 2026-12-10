import type { Mood } from '../domain/mood';

interface FrogProps {
  mood: Mood;
  /** Rendered width in pixels; the height follows. */
  size?: number;
}

const SKIN = 'var(--frog)';
const SKIN_DARK = 'var(--frog-dark)';
const BELLY = 'var(--frog-belly)';
const INK = '#17301f';

function Eye({ cx, mood }: { cx: number; mood: Mood }) {
  const side = cx < 100 ? -1 : 1;
  if (mood === 'party') {
    // Eyes squeezed shut with joy.
    return (
      <g>
        <circle cx={cx} cy={56} r={25} fill={SKIN} />
        <circle cx={cx} cy={56} r={17} fill="#fff" />
        <path
          d={`M ${cx - 9} 59 Q ${cx} 47 ${cx + 9} 59`}
          fill="none"
          stroke={INK}
          strokeWidth={4.5}
          strokeLinecap="round"
        />
      </g>
    );
  }
  const pupil =
    mood === 'sulking'
      ? { x: cx - 5, y: 62 }
      : mood === 'waiting'
        ? { x: cx + 3, y: 53 }
        : { x: cx, y: 57 };
  return (
    <g>
      <circle cx={cx} cy={56} r={25} fill={SKIN} />
      <g className="frog-blink" style={{ transformOrigin: `${cx}px 56px` }}>
        <circle cx={cx} cy={56} r={17} fill="#fff" />
        <circle cx={pupil.x} cy={pupil.y} r={8.5} fill={INK} />
        <circle cx={pupil.x + 3} cy={pupil.y - 3} r={2.8} fill="#fff" />
      </g>
      {mood === 'sulking' && (
        // Heavy eyelids, slanted towards the nose: the look of reproach.
        <path
          d={`M ${cx - 19} ${side < 0 ? 46 : 58} L ${cx + 19} ${side < 0 ? 58 : 46} L ${cx + 19} 36 L ${cx - 19} 36 Z`}
          fill={SKIN_DARK}
          clipPath={`circle(17px at ${cx}px 56px)`}
        />
      )}
      {mood === 'waiting' && side > 0 && (
        <path
          d={`M ${cx - 12} 27 Q ${cx} 21 ${cx + 13} 28`}
          fill="none"
          stroke={SKIN_DARK}
          strokeWidth={4}
          strokeLinecap="round"
        />
      )}
    </g>
  );
}

function Mouth({ mood }: { mood: Mood }) {
  if (mood === 'party') {
    return (
      <g>
        <path
          d="M 66 92 Q 100 132 134 92 Z"
          fill="#6d1d2a"
          stroke={INK}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <path d="M 84 110 Q 100 122 116 110 Q 100 102 84 110 Z" fill="#ff7d93" />
      </g>
    );
  }
  const d =
    mood === 'happy'
      ? 'M 68 96 Q 100 120 132 96'
      : mood === 'waiting'
        ? 'M 76 102 Q 100 108 126 100'
        : 'M 74 108 Q 100 92 126 108';
  return <path d={d} fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />;
}

/** Genouille, the frog who keeps an eye on the knee. Decorative: the text next to it carries the meaning. */
export function Frog({ mood, size = 140 }: FrogProps) {
  const party = mood === 'party';
  return (
    <svg
      className={`frog frog-${mood}`}
      viewBox="0 0 200 172"
      width={size}
      height={(size * 172) / 200}
      aria-hidden="true"
    >
      <ellipse cx={100} cy={163} rx={64} ry={7} fill="var(--frog-shadow)" />
      <g className="frog-body">
        {/* Hind legs, folded: a frog knows how to bend a knee. */}
        <ellipse cx={40} cy={130} rx={27} ry={19} transform="rotate(-24 40 130)" fill={SKIN_DARK} />
        <ellipse
          cx={160}
          cy={130}
          rx={27}
          ry={19}
          transform="rotate(24 160 130)"
          fill={SKIN_DARK}
        />
        <ellipse cx={100} cy={116} rx={60} ry={44} fill={SKIN} />
        <ellipse cx={100} cy={128} rx={38} ry={28} fill={BELLY} />

        {party ? (
          <g stroke={SKIN_DARK} strokeWidth={11} strokeLinecap="round" fill="none">
            <path d="M 50 104 Q 26 84 22 56" />
            <path d="M 150 104 Q 174 84 178 56" />
          </g>
        ) : (
          <g fill={SKIN_DARK}>
            <ellipse cx={72} cy={154} rx={17} ry={8} />
            <ellipse cx={128} cy={154} rx={17} ry={8} />
          </g>
        )}

        <ellipse cx={100} cy={86} rx={60} ry={40} fill={SKIN} />
        <Eye cx={66} mood={mood} />
        <Eye cx={134} mood={mood} />
        <circle cx={93} cy={82} r={2} fill={SKIN_DARK} />
        <circle cx={107} cy={82} r={2} fill={SKIN_DARK} />
        {mood !== 'sulking' && (
          <g fill="#ff9fb0" opacity={0.9}>
            <circle cx={52} cy={96} r={7} />
            <circle cx={148} cy={96} r={7} />
          </g>
        )}
        <Mouth mood={mood} />

        {party && (
          <g transform="rotate(-14 100 30)">
            <path d="M 100 -8 L 122 34 L 78 34 Z" fill="var(--accent)" />
            <path
              d="M 91 10 L 109 10 M 85 22 L 115 22"
              stroke="#fff"
              strokeWidth={4}
              opacity={0.85}
            />
            <circle cx={100} cy={-9} r={6} fill="#ffd166" />
          </g>
        )}
      </g>
    </svg>
  );
}
