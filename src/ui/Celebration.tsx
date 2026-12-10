import { useEffect, useRef } from 'react';
import type { Celebration as CelebrationContent } from '../domain/celebrate';
import { buzzSuccess } from '../native/haptics';
import { Frog } from './Frog';

interface CelebrationProps {
  celebration: CelebrationContent;
  onClose: () => void;
}

const COLORS = ['#35b46a', '#ff8a3d', '#ffd166', '#4aa3f0', '#ff6f91', '#b388ff'];

interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  color: string;
  round: boolean;
}

/** Throws confetti from both bottom corners; `big` throws more of it. */
function useConfetti(big: boolean) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.scale(ratio, ratio);

    const pieces: Piece[] = [];
    const burst = (count: number) => {
      for (let i = 0; i < count; i += 1) {
        const fromLeft = i % 2 === 0;
        const direction = (fromLeft ? -55 : -125) + (Math.random() - 0.5) * 50;
        const speed = height * (0.012 + Math.random() * 0.014);
        pieces.push({
          x: fromLeft ? -10 : width + 10,
          y: height * 0.75,
          vx: Math.cos((direction * Math.PI) / 180) * speed,
          vy: Math.sin((direction * Math.PI) / 180) * speed,
          size: 6 + Math.random() * 7,
          angle: Math.random() * Math.PI,
          spin: (Math.random() - 0.5) * 0.4,
          color: COLORS[Math.floor(Math.random() * COLORS.length)]!,
          round: Math.random() < 0.3,
        });
      }
    };
    burst(big ? 150 : 90);
    const second = big ? window.setTimeout(() => burst(110), 650) : undefined;

    let frame = 0;
    let previous = performance.now();
    const draw = (time: number) => {
      // Advance by elapsed time, in 60 Hz frames, so the party lasts as long
      // on a slow phone as on a 120 Hz screen.
      const step = Math.min((time - previous) / (1000 / 60), 4);
      previous = time;
      context.clearRect(0, 0, width, height);
      for (const piece of pieces) {
        piece.vy += height * 0.00042 * step;
        piece.vx *= 0.992 ** step;
        piece.x += piece.vx * step;
        piece.y += piece.vy * step;
        piece.angle += piece.spin * step;
        context.save();
        context.translate(piece.x, piece.y);
        context.rotate(piece.angle);
        context.fillStyle = piece.color;
        if (piece.round) {
          context.beginPath();
          context.arc(0, 0, piece.size / 2, 0, Math.PI * 2);
          context.fill();
        } else {
          // Squashing the height makes the paper look like it tumbles.
          context.fillRect(
            -piece.size / 2,
            -piece.size / 4,
            piece.size,
            (piece.size / 2) * Math.cos(piece.angle * 2),
          );
        }
        context.restore();
      }
      if (pieces.some((piece) => piece.y < height + 20)) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(second);
    };
  }, [big]);

  return ref;
}

/** The reward for a logged session: Genouille, a line never heard before, confetti. */
export function Celebration({ celebration, onClose }: CelebrationProps) {
  const canvas = useConfetti(celebration.big);
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    buzzSuccess();
    // Move the focus into the dialog, without ringing a button nobody asked for.
    card.current?.focus();
  }, []);

  return (
    <div
      className="celebration"
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebration-title"
      onClick={onClose}
    >
      <div
        ref={card}
        className="celebration-card"
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
      >
        <Frog mood="party" size={150} />
        <h2 id="celebration-title">{celebration.headline}</h2>
        <p className="celebration-message">{celebration.message}</p>
        {celebration.badges.length > 0 && (
          <ul className="badges">
            {celebration.badges.map((badge) => (
              <li key={badge.text}>
                <span aria-hidden="true">{badge.emoji}</span> {badge.text}
              </li>
            ))}
          </ul>
        )}
        <button type="button" className="button button-primary button-wide" onClick={onClose}>
          Coâ !
        </button>
      </div>
      {/* After the card: confetti falls in front of it. */}
      <canvas ref={canvas} className="confetti" aria-hidden="true" />
    </div>
  );
}
