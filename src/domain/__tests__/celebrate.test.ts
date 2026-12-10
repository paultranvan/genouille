import { describe, expect, it } from 'vitest';
import { celebrate } from '../celebrate';
import { DEFAULT_EXERCISES } from '../exercises';
import { GENERIC, HEADLINES } from '../lines';
import { NBSP } from '../text';
import type { Session } from '../types';

const local = (d: number, h = 10, min = 0) => new Date(2026, 11, d, h, min);
let counter = 0;
const session = (at: Date, extra: Partial<Session> = {}): Session => ({
  id: `s${(counter += 1)}`,
  at: at.toISOString(),
  exerciseId: 'custom',
  minutes: 10,
  ...extra,
});
/** rng that always answers "last choice": contextual lines never win the draw. */
const high = () => 0.999;

const run = (sessions: Session[], usedLines: string[] = [], rng: () => number = high) =>
  celebrate({
    session: sessions[sessions.length - 1]!,
    sessions,
    exercises: DEFAULT_EXERCISES,
    usedLines,
    rng,
  });

describe('celebrate', () => {
  it('welcomes the very first session', () => {
    const { celebration } = run([session(local(10))]);
    expect(celebration.message).toMatch(/Première séance|Le plus dur/);
    expect(celebration.big).toBe(true);
  });

  it('announces a flexion record with the gain', () => {
    const { celebration } = run([
      session(local(8), { flexionDeg: 90 }),
      session(local(9), { flexionDeg: 88 }),
      session(local(10), { flexionDeg: 95 }),
    ]);
    expect(celebration.message).toContain('95°');
    expect(celebration.big).toBe(true);
    expect(celebration.badges.map((badge) => badge.text).join(' ')).toMatch(
      /Record de flexion.*95°.*\+5°/,
    );
  });

  it('treats a shorter foot-to-hip distance as a record', () => {
    const better = run([
      session(local(9), { footHipCm: 30 }),
      session(local(10), { footHipCm: 27.5 }),
    ]);
    expect(better.celebration.message).toContain('27,5 cm');
    expect(better.celebration.big).toBe(true);

    const worse = run([
      session(local(9), { footHipCm: 30 }),
      session(local(10), { footHipCm: 32 }),
    ]);
    expect(worse.celebration.big).toBe(false);
    expect(worse.celebration.badges.map((badge) => badge.text)).toContain(
      `Pied–hanche${NBSP}: 32 cm`,
    );
  });

  it('marks streak milestones on the first session of the day only', () => {
    const days = [session(local(8)), session(local(9)), session(local(10))];
    expect(run(days).celebration.message).toMatch(/\b3\b/);
    expect(run(days).celebration.big).toBe(true);
    const again = [...days, session(local(10, 18))];
    expect(run(again).celebration.big).toBe(false);
    expect(run(again).celebration.badges[0]!.text).toBe('3 jours d’affilée');
  });

  it('greets a comeback after a break', () => {
    const { celebration } = run([session(local(2)), session(local(3)), session(local(10))]);
    expect(celebration.message).toMatch(/7 jours/);
  });

  it('fills every placeholder', () => {
    const sessions: Session[] = [];
    let used: string[] = [];
    for (let i = 0; i < 300; i += 1) {
      const at = new Date(2026, 0, 1 + Math.floor(i / 2), 6 + (i % 2) * 16);
      sessions.push(
        session(at, {
          exerciseId: DEFAULT_EXERCISES[i % DEFAULT_EXERCISES.length]!.id,
          minutes: 3 + (i % 40),
          flexionDeg: i % 3 === 0 ? 60 + i / 4 : undefined,
          footHipCm: i % 5 === 0 ? 60 - i / 10 : undefined,
        }),
      );
      const result = run(sessions, used, Math.random);
      used = result.usedLines;
      const { headline, message, badges } = result.celebration;
      expect(headline + message + badges.map((badge) => badge.text).join()).not.toMatch(/[{}]/);
      expect(message).not.toMatch(/undefined|NaN/);
    }
  });

  it('goes through a whole bank before saying the same thing twice', () => {
    // Plain sessions on consecutive days: after the first one, only generic
    // lines apply (rng "high" keeps contextual lines out), except milestones.
    const sessions: Session[] = [session(new Date(2025, 0, 1, 10))];
    const first = run(sessions);
    let used = first.usedLines;
    const messages: string[] = [];
    const headlines: string[] = [first.celebration.headline];
    for (let i = 1; messages.length < GENERIC.length; i += 1) {
      // Every other day: no streak milestone, no comeback.
      sessions.push(session(new Date(2025, 0, 1 + i * 2, 10)));
      const result = run(sessions, used);
      used = result.usedLines;
      headlines.push(result.celebration.headline);
      // Count milestones speak from their own bank.
      if (!result.celebration.big) messages.push(result.celebration.message);
    }
    expect(new Set(messages).size).toBe(GENERIC.length);
    expect(new Set(headlines.slice(0, HEADLINES.length)).size).toBe(HEADLINES.length);
  });

  it('starts a bank over without repeating the last line', () => {
    const sessions: Session[] = [session(new Date(2025, 0, 1, 10))];
    let used = run(sessions).usedLines;
    let previous = '';
    for (let i = 1; i < 400; i += 1) {
      sessions.push(session(new Date(2025, 0, 1 + i * 2, 10)));
      const result = run(sessions, used, Math.random);
      used = result.usedLines;
      expect(result.celebration.headline).not.toBe(previous);
      previous = result.celebration.headline;
    }
  });
});
