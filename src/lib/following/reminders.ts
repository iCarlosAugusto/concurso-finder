import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { splitTitle, parseISODate } from '@/lib/concursos/format';

import type { AlertPrefs, FollowRecord } from './model';

/** Local reminders only. Web has no scheduled notifications, so it is a no-op there. */
export const remindersSupported = Platform.OS === 'ios' || Platform.OS === 'android';

const CHANNEL_ID = 'prazos';
const REMINDER_HOUR = 9;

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
async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Prazos de concursos',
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

type Reminder = { date: Date; title: string; body: string };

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
      list.push(week && { date: week, title: 'Prova em 7 dias', body: organ });
      list.push(eve && { date: eve, title: 'Sua prova é amanhã', body: organ });
    }
  } else {
    const opens = at(c.registrationStarts);
    const threeLeft = at(c.registrationEnds, -3);
    const lastDay = at(c.registrationEnds);
    if (prefs.opening && opens) list.push({ date: opens, title: 'Inscrições abertas', body: organ });
    if (prefs.threeDaysLeft && threeLeft)
      list.push({ date: threeLeft, title: 'Faltam 3 dias para se inscrever', body: organ });
    if (prefs.lastDay && lastDay)
      list.push({ date: lastDay, title: 'Último dia de inscrição', body: organ });
  }

  const now = Date.now();
  return list.filter((r): r is Reminder => !!r && r.date.getTime() > now);
}

/**
 * Replaces every scheduled reminder with the ones the current state asks for.
 * The app owns all of its local notifications, so a full reset keeps them exact.
 */
export async function syncReminders(records: FollowRecord[], prefs: AlertPrefs) {
  if (!remindersSupported) return;
  if ((await getPermission()) !== 'granted') return;
  await ensureChannel();

  await Notifications.cancelAllScheduledNotificationsAsync();
  const reminders = records.filter((r) => r.alert).flatMap((r) => remindersFor(r, prefs));

  await Promise.all(
    reminders.map((r) =>
      Notifications.scheduleNotificationAsync({
        content: { title: r.title, body: r.body },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: r.date,
          channelId: CHANNEL_ID,
        },
      })
    )
  );
}
