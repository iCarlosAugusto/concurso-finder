import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { splitTitle, parseISODate } from '@/lib/concursos/format';

import type { AlertPrefs, FollowRecord } from './model';

/** Local reminders only. Web has no scheduled notifications, so it is a no-op there. */
export const remindersSupported = Platform.OS === 'ios' || Platform.OS === 'android';

const CHANNEL_ID = 'prazos';
const REMINDER_HOUR = 9;
/** iOS keeps at most 64 pending local notifications per app and drops the rest. */
const MAX_SCHEDULED = 60;

if (remindersSupported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/** Android needs the channel before scheduling. Creating it again is a no-op. */
export async function ensureChannel(id = CHANNEL_ID, name = 'Prazos de concursos') {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(id, {
    name,
    importance: AndroidImportance.DEFAULT,
  });
}

export type PermissionState = 'granted' | 'denied' | 'undetermined' | 'unsupported';

export async function getPermission(): Promise<PermissionState> {
  if (!remindersSupported) return 'unsupported';
  const { status } = await Notifications.getPermissionsAsync();
  return status === 'granted' ? 'granted' : status === 'denied' ? 'denied' : 'undetermined';
}

/** Asks once. Returns the resulting state without asking again after a denial. */
export async function requestPermission(): Promise<PermissionState> {
  if (!remindersSupported) return 'unsupported';
  const current = await getPermission();
  if (current !== 'undetermined') return current;
  await ensureChannel();
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted' ? 'granted' : 'denied';
}

type ReminderKind = 'opening' | 'threeDaysLeft' | 'lastDay' | 'examWeek' | 'examEve';

type Reminder = { kind: ReminderKind; date: Date; title: string; body: string; concursoId: string };

function at(dateISO: string | null, offsetDays = 0) {
  const d = parseISODate(dateISO);
  if (!d) return null;
  d.setDate(d.getDate() + offsetDays);
  d.setHours(REMINDER_HOUR, 0, 0, 0);
  return d;
}

export function remindersFor(record: FollowRecord, prefs: AlertPrefs): Reminder[] {
  const { organ } = splitTitle(record.concurso.title);
  const c = record.concurso;
  const list: (Reminder | null)[] = [];

  if (record.registered) {
    if (prefs.exam && record.examDate) {
      const week = at(record.examDate, -7);
      const eve = at(record.examDate, -1);
      list.push(week && { kind: 'examWeek', date: week, title: 'Prova em 7 dias', body: organ, concursoId: c.id });
      list.push(eve && { kind: 'examEve', date: eve, title: 'Sua prova é amanhã', body: organ, concursoId: c.id });
    }
  } else {
    const opens = at(c.registrationStarts);
    const threeLeft = at(c.registrationEnds, -3);
    const lastDay = at(c.registrationEnds);
    if (prefs.opening && opens)
      list.push({ kind: 'opening', date: opens, title: 'Inscrições abertas', body: organ, concursoId: c.id });
    // In a window shorter than 3 days this would fire before registration even opens.
    if (prefs.threeDaysLeft && threeLeft && !(opens && threeLeft < opens))
      list.push({
        kind: 'threeDaysLeft',
        date: threeLeft,
        title: 'Faltam 3 dias para se inscrever',
        body: organ,
        concursoId: c.id,
      });
    if (prefs.lastDay && lastDay)
      list.push({ kind: 'lastDay', date: lastDay, title: 'Último dia de inscrição', body: organ, concursoId: c.id });
  }

  const now = Date.now();
  return list.filter((r): r is Reminder => !!r && r.date.getTime() > now);
}

/** What should be pending now: alerts on, soonest first, within the iOS limit. */
export function pendingReminders(records: FollowRecord[], prefs: AlertPrefs): Reminder[] {
  return records
    .filter((r) => r.alert)
    .flatMap((r) => remindersFor(r, prefs))
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, MAX_SCHEDULED);
}

let syncQueue: Promise<void> = Promise.resolve();
let latestSync = 0;

/**
 * Replaces every scheduled reminder with the ones the current state asks for.
 * The app owns all of its local notifications, so a full reset keeps them exact.
 * Runs one at a time: overlapping resets would schedule the same reminder twice or bring
 * back one that was just turned off. Only the newest state is applied.
 */
export function syncReminders(records: FollowRecord[], prefs: AlertPrefs): Promise<void> {
  if (!remindersSupported) return Promise.resolve();
  const id = ++latestSync;
  syncQueue = syncQueue
    .then(() => (id === latestSync ? applyReminders(records, prefs) : undefined))
    .catch((e) => console.warn('Could not sync reminders', e));
  return syncQueue;
}

async function applyReminders(records: FollowRecord[], prefs: AlertPrefs) {
  if ((await getPermission()) !== 'granted') return;
  await ensureChannel();

  await Notifications.cancelAllScheduledNotificationsAsync();
  // Settled one by one, so a single failure does not take the other reminders with it.
  await Promise.allSettled(
    pendingReminders(records, prefs).map((r) =>
      Notifications.scheduleNotificationAsync({
        // A fixed identifier: scheduling the same reminder again replaces it.
        identifier: `prazo:${r.concursoId}:${r.kind}`,
        // `concursoId` lets a tap open the concurso (see NotificationRouter).
        content: { title: r.title, body: r.body, data: { concursoId: r.concursoId } },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: r.date,
          channelId: CHANNEL_ID,
        },
      })
    )
  );
}
