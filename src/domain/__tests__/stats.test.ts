import { describe, expect, it } from 'vitest';
import { createInitialData, readData, toCsv } from '../data';
import { bestMeasure, currentStreak, longestStreak, measureSeries, recentActivity } from '../stats';
import { NBSP, typeset, withDe } from '../text';
import type { Session } from '../types';

const local = (d: number, h = 10) => new Date(2026, 11, d, h);
const session = (at: Date, extra: Partial<Session> = {}): Session => ({
  id: `${at.getTime()}-${Math.random()}`,
  at: at.toISOString(),
  exerciseId: 'flexion',
  minutes: 10,
  ...extra,
});

describe('streaks', () => {
  const sessions = [1, 2, 3, 6, 7, 8, 9].map((day) => session(local(day)));

  it('counts consecutive days up to today', () => {
    expect(currentStreak(sessions, local(9, 20))).toBe(4);
  });

  it('keeps yesterday’s streak alive until today is over', () => {
    expect(currentStreak(sessions, local(10, 8))).toBe(4);
  });

  it('drops to zero after a full day without a session', () => {
    expect(currentStreak(sessions, local(11, 8))).toBe(0);
  });

  it('finds the longest run', () => {
    expect(longestStreak(sessions)).toBe(4);
    expect(longestStreak([])).toBe(0);
  });

  it('counts a day once, however many sessions it has', () => {
    expect(currentStreak([session(local(9, 8)), session(local(9, 18))], local(9, 20))).toBe(1);
  });
});

describe('measures', () => {
  const sessions = [
    session(local(1), { flexionDeg: 80, footHipCm: 40 }),
    session(local(1, 18), { flexionDeg: 85 }),
    session(local(3), { flexionDeg: 83, footHipCm: 36 }),
    session(local(4)),
  ];

  it('takes the highest flexion and the shortest distance as the best', () => {
    expect(bestMeasure(sessions, 'flexionDeg')).toBe(85);
    expect(bestMeasure(sessions, 'footHipCm')).toBe(36);
    expect(bestMeasure([], 'flexionDeg')).toBeUndefined();
  });

  it('keeps one point per day, the best of that day', () => {
    expect(measureSeries(sessions, 'flexionDeg').map((point) => point.value)).toEqual([85, 83]);
    expect(measureSeries(sessions, 'footHipCm').map((point) => point.value)).toEqual([40, 36]);
  });

  it('sums the minutes of each recent day', () => {
    const activity = recentActivity(sessions, local(4, 20), 4);
    expect(activity.map((day) => day.minutes)).toEqual([20, 0, 10, 10]);
  });
});

describe('stored data', () => {
  const now = local(10);

  it('survives a round trip through JSON', () => {
    const data = createInitialData(now);
    data.sessions.push(session(local(9), { flexionDeg: 92.5, note: 'raide ce matin' }));
    expect(readData(JSON.parse(JSON.stringify(data)), now)).toEqual(data);
  });

  it('refuses what is not Genouille data', () => {
    expect(readData(null, now)).toBeNull();
    expect(readData({ sessions: [] }, now)).toBeNull();
    expect(readData({ version: 2, sessions: [] }, now)).toBeNull();
    expect(readData('{"version":1}', now)).toBeNull();
  });

  it('drops malformed sessions and keeps the valid ones', () => {
    const good = session(local(9));
    const data = readData(
      {
        version: 1,
        sessions: [good, { id: 'x' }, { ...good, minutes: -3 }, { ...good, at: 'not a date' }],
      },
      now,
    );
    expect(data?.sessions).toEqual([good]);
    expect(data?.exercises.length).toBeGreaterThan(0);
    expect(data?.settings.reminders.slots.map((slot) => slot.time)).toEqual(['12:00', '20:00']);
  });

  it('exports a spreadsheet-friendly CSV', () => {
    const data = createInitialData(now);
    data.sessions.push(
      session(new Date(2026, 11, 9, 8, 5), { flexionDeg: 92.5, note: 'aïe; mais "bien"' }),
    );
    const [header, row] = toCsv(data).trim().split('\n');
    expect(header).toBe('Date;Heure;Exercice;Durée (min);Flexion (°);Pied-hanche (cm);Note');
    expect(row).toBe('2026-12-09;08:05;Flexion;10;92,5;;"aïe; mais ""bien"""');
  });
});

describe('text', () => {
  it('elides "de" before a vowel', () => {
    expect(withDe('Flexion')).toBe('de flexion');
    expect(withDe('Étirements')).toBe('d’étirements');
    expect(withDe('Extension')).toBe('d’extension');
  });

  it('binds French punctuation to the word before it', () => {
    expect(typeset('Bravo ! Il dit : « oui » ?')).toBe(
      `Bravo${NBSP}! Il dit${NBSP}: «${NBSP}oui${NBSP}»${NBSP}?`,
    );
  });
});
