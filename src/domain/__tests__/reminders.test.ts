import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../data';
import { dayKey } from '../dates';
import { NAG_FOLLOW_UP, NAG_LONG, NAG_MIDDAY, NAG_TWO_DAYS } from '../lines';
import { planReminders, planSignature } from '../reminders';
import { NBSP } from '../text';
import type { ReminderSettings, Session } from '../types';

const settings: ReminderSettings = DEFAULT_SETTINGS.reminders;
const local = (y: number, m: number, d: number, h = 0, min = 0) => new Date(y, m - 1, d, h, min);
const session = (at: Date, id = String(at.getTime())): Session => ({
  id,
  at: at.toISOString(),
  exerciseId: 'flexion',
  minutes: 10,
});
/** A deterministic rng: reproducible plans. */
const fixedRng = () => 0.42;

const plan = (now: Date, sessions: Session[], overrides: Partial<ReminderSettings> = {}) =>
  planReminders({
    now,
    sessions,
    settings: { ...settings, ...overrides },
    installedAt: local(2026, 12, 1),
    horizonDays: 3,
    rng: fixedRng,
  });

const hours = (reminders: { at: Date }[]) =>
  reminders.map(({ at }) => `${dayKey(at)} ${at.getHours()}h`);

describe('planReminders', () => {
  it('plans noon and 8 pm for every day when nothing was logged', () => {
    const reminders = plan(local(2026, 12, 10, 9), []);
    expect(hours(reminders)).toEqual([
      '2026-12-10 12h',
      '2026-12-10 20h',
      '2026-12-11 12h',
      '2026-12-11 20h',
      '2026-12-12 12h',
      '2026-12-12 20h',
    ]);
  });

  it('stays silent for the rest of the day once a session is logged', () => {
    const reminders = plan(local(2026, 12, 10, 9, 30), [session(local(2026, 12, 10, 9))]);
    expect(hours(reminders)).toEqual([
      '2026-12-11 12h',
      '2026-12-11 20h',
      '2026-12-12 12h',
      '2026-12-12 20h',
    ]);
  });

  it('never plans a reminder in the past', () => {
    const reminders = plan(local(2026, 12, 10, 12, 0), []);
    expect(hours(reminders)[0]).toBe('2026-12-10 20h');
  });

  it('still nags in the evening after an idle morning', () => {
    const reminders = plan(local(2026, 12, 10, 14), []);
    expect(hours(reminders)[0]).toBe('2026-12-10 20h');
  });

  it('in strict mode, wants a session since the previous reminder', () => {
    const morning = [session(local(2026, 12, 10, 9))];
    const reminders = plan(local(2026, 12, 10, 9, 30), morning, { strict: true });
    expect(hours(reminders)[0]).toBe('2026-12-10 20h');
    expect(NAG_FOLLOW_UP.map((nag) => nag.title)).toContain(reminders[0]!.title);

    const afternoon = [...morning, session(local(2026, 12, 10, 15))];
    expect(hours(plan(local(2026, 12, 10, 15, 30), afternoon, { strict: true }))[0]).toBe(
      '2026-12-11 12h',
    );
  });

  it('plans nothing when reminders or every slot are disabled', () => {
    const now = local(2026, 12, 10, 9);
    expect(plan(now, [], { enabled: false })).toEqual([]);
    expect(
      plan(now, [], { slots: settings.slots.map((slot) => ({ ...slot, enabled: false })) }),
    ).toEqual([]);
  });

  it('follows the configured times, whatever their order', () => {
    const reminders = plan(local(2026, 12, 10, 6), [], {
      slots: [
        { time: '18:30', enabled: true },
        { time: '07:15', enabled: true },
      ],
    });
    expect(reminders.slice(0, 2).map(({ at }) => `${at.getHours()}:${at.getMinutes()}`)).toEqual([
      '7:15',
      '18:30',
    ]);
  });

  it('hardens the tone as the days without a session add up', () => {
    const reminders = planReminders({
      now: local(2026, 12, 10, 9),
      sessions: [session(local(2026, 12, 9, 18))],
      settings,
      installedAt: local(2026, 12, 1),
      horizonDays: 12,
      rng: fixedRng,
    });
    const titlesOf = (bank: readonly { title: string }[]) =>
      bank.map((nag) => nag.title.replace('{heure}', '12 h'));

    // Last session yesterday: the ordinary midday nag.
    expect(titlesOf(NAG_MIDDAY)).toContain(reminders[0]!.title.replaceAll(NBSP, ' '));
    // The day after: "nothing yesterday either".
    expect(NAG_TWO_DAYS.map((nag) => nag.title.replace(' ?', `${NBSP}?`))).toContain(
      reminders[2]!.title,
    );
    // Ten days later, the long-absence bank, with the day count filled in.
    const last = reminders[reminders.length - 1]!;
    const filled = NAG_LONG.map((nag) => nag.body.replace(/\{n\}/g, '12'));
    expect(filled).toContain(last.body.replaceAll(NBSP, ' '));
  });

  it('leaves no placeholder unfilled', () => {
    const reminders = planReminders({
      now: local(2026, 12, 10, 9),
      sessions: [],
      settings,
      installedAt: local(2026, 12, 1),
      horizonDays: 40,
    });
    expect(reminders).toHaveLength(80);
    for (const reminder of reminders) {
      expect(reminder.title + reminder.body).not.toMatch(/[{}]/);
    }
  });

  it('gives every reminder its own id', () => {
    const reminders = plan(local(2026, 12, 10, 9), []);
    expect(new Set(reminders.map((reminder) => reminder.id)).size).toBe(reminders.length);
  });

  it('does not repeat a message while the bank has others left', () => {
    const reminders = planReminders({
      now: local(2026, 12, 10, 9),
      sessions: [],
      settings: { ...settings, slots: [{ time: '12:00', enabled: true }] },
      installedAt: local(2026, 12, 10),
      horizonDays: 1,
    });
    expect(reminders).toHaveLength(1);
    const bodies = new Set<string>();
    for (let i = 0; i < 50; i += 1) {
      const [first] = planReminders({
        now: local(2026, 12, 10, 9),
        sessions: [],
        settings,
        installedAt: local(2026, 12, 10),
        horizonDays: 1,
      });
      bodies.add(first!.body);
    }
    expect(bodies.size).toBeGreaterThan(3);
  });

  it('has a signature that only depends on the firing times', () => {
    const now = local(2026, 12, 10, 9);
    const a = planReminders({ now, sessions: [], settings, installedAt: now, horizonDays: 5 });
    const b = planReminders({ now, sessions: [], settings, installedAt: now, horizonDays: 5 });
    expect(planSignature(a)).toBe(planSignature(b));
    const c = planReminders({
      now,
      sessions: [session(local(2026, 12, 10, 8))],
      settings,
      installedAt: now,
      horizonDays: 5,
    });
    expect(planSignature(c)).not.toBe(planSignature(a));
  });
});
