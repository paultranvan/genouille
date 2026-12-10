import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { planReminders, planSignature, type PlannedReminder } from '../domain/reminders';
import type { AppData } from '../domain/types';

const CHANNEL_ID = 'reminders';
/** Id of the notification sent by the "test" button, outside the plan's range. */
const TEST_ID = 1;

export type ReminderPermission = 'granted' | 'denied' | 'prompt' | 'unsupported';

/** Reminders only exist in the installed app: a browser tab cannot wake up at noon. */
export const remindersSupported = (): boolean => Capacitor.isNativePlatform();

export async function reminderPermission(): Promise<ReminderPermission> {
  if (!remindersSupported()) return 'unsupported';
  const { display } = await LocalNotifications.checkPermissions();
  if (display === 'granted') return 'granted';
  return display === 'denied' ? 'denied' : 'prompt';
}

export async function requestReminderPermission(): Promise<ReminderPermission> {
  if (!remindersSupported()) return 'unsupported';
  const { display } = await LocalNotifications.requestPermissions();
  return display === 'granted' ? 'granted' : 'denied';
}

let channelReady = false;

async function ensureChannel(): Promise<void> {
  if (channelReady) return;
  await LocalNotifications.createChannel({
    id: CHANNEL_ID,
    name: 'Rappels culpabilisants',
    description: 'Genouille se manifeste quand aucune séance n’a été enregistrée.',
    importance: 4,
    vibration: true,
  });
  channelReady = true;
}

/**
 * Whether alarms may fire at the exact minute. When the system refuses, asking
 * the plugin for exact alarms would open a settings screen on every call, so
 * reminders are then scheduled as inexact: they still come, a little late.
 */
async function exactAlarmsAllowed(): Promise<boolean> {
  try {
    const { exact_alarm } = await LocalNotifications.checkExactNotificationSetting();
    return exact_alarm === 'granted';
  } catch {
    return false;
  }
}

async function schedule(reminders: PlannedReminder[]): Promise<void> {
  if (reminders.length === 0) return;
  const exact = await exactAlarmsAllowed();
  await LocalNotifications.schedule({
    notifications: reminders.map((reminder) => ({
      id: reminder.id,
      title: reminder.title,
      body: reminder.body,
      largeBody: reminder.body,
      channelId: CHANNEL_ID,
      autoCancel: true,
      isExactNotification: exact,
      // Fire even when the phone has been lying idle for hours (Doze).
      schedule: { at: reminder.at, allowWhileIdle: true },
    })),
  });
}

let lastSignature: string | null = null;
/** Syncs run one after the other: two interleaved cancel/schedule would lose reminders. */
let queue: Promise<void> = Promise.resolve();

async function sync(data: AppData, now: Date): Promise<void> {
  if ((await reminderPermission()) !== 'granted') return;

  const plan = planReminders({
    now,
    sessions: data.sessions,
    settings: data.settings.reminders,
    installedAt: new Date(data.installedAt),
  });
  // Same firing times as what is already scheduled: nothing to do.
  const signature = planSignature(plan);
  if (signature === lastSignature) return;

  await ensureChannel();
  await LocalNotifications.cancelAll();
  await schedule(plan);
  lastSignature = signature;
}

/**
 * Replaces every pending reminder with the plan computed from the current
 * data. Call it whenever sessions or settings change, and when the app comes
 * back to the foreground (the planning horizon slides with the days).
 */
export function syncReminders(data: AppData, now = new Date()): Promise<void> {
  if (!remindersSupported()) return Promise.resolve();
  const run = queue.then(() => sync(data, now));
  queue = run.catch(() => {});
  return run;
}

/** Takes the reminders already shown out of the notification shade. */
export async function clearDeliveredReminders(): Promise<void> {
  if (!remindersSupported()) return;
  await LocalNotifications.removeAllDeliveredNotifications();
}

/** Sends one sample reminder a few seconds from now, to check the setup. */
export async function sendTestReminder(
  reminder: Omit<PlannedReminder, 'id' | 'at'>,
): Promise<void> {
  if (!remindersSupported()) return;
  await ensureChannel();
  await schedule([{ ...reminder, id: TEST_ID, at: new Date(Date.now() + 5_000) }]);
}

/** Runs `handler` when the user opens the app by tapping a reminder. */
export function onReminderTap(handler: () => void): () => void {
  if (!remindersSupported()) return () => {};
  const listener = LocalNotifications.addListener('localNotificationActionPerformed', handler);
  return () => {
    void listener.then((handle) => handle.remove());
  };
}
