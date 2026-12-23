import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { splitTitle } from '@/lib/concursos/format';
import type { Concurso } from '@/lib/concursos/types';
import { CONCURSOS_URL } from '@/lib/concursos/use-concursos';
import { ensureChannel, getPermission, remindersSupported } from '@/lib/following/reminders';

import { describeStates, loadProfile, matchesProfile } from './profile';

/**
 * Detects concursos published since the last check and notifies the ones that match the
 * alert profile. Runs from the background task, when the app is opened (iOS may go days
 * without running the task), and from the Alertas screen when testing.
 * Everything it needs lives in AsyncStorage: there is no React tree in the background.
 */

const SEEN_KEY = 'new-concursos:seen';
const LAST_CHECK_KEY = 'new-concursos:last-check';
const CHANNEL_ID = 'novos-concursos';
/** Opening the app repeatedly should not download the feed every time. */
const FOREGROUND_INTERVAL_MS = 60 * 60 * 1000;

export type CheckResult =
  | { status: 'disabled' }
  | { status: 'seeded'; total: number }
  | { status: 'checked'; fresh: number; matches: Concurso[]; notified: boolean };

async function fetchFeed(): Promise<Concurso[]> {
  const response = await fetch(CONCURSOS_URL);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (await response.json()) as Concurso[];
}

async function loadSeen(): Promise<Set<string> | null> {
  const raw = await AsyncStorage.getItem(SEEN_KEY);
  return raw ? new Set(JSON.parse(raw) as string[]) : null;
}

async function saveSeen(ids: Iterable<string>) {
  await AsyncStorage.setItem(SEEN_KEY, JSON.stringify([...ids]));
}

/**
 * Marks the current feed as already seen. Called when alerts are turned on, so the first
 * check only reports what is published from then on.
 */
export async function seedSeen(feed?: Concurso[]) {
  const items = feed ?? (await fetchFeed());
  await saveSeen(items.map((c) => c.id));
  return items.length;
}

/**
 * Starts over from the current feed. The old list is dropped first: if the download fails,
 * the next check seeds it, instead of reporting everything published while alerts were off.
 */
export async function restartSeen() {
  await AsyncStorage.removeItem(SEEN_KEY);
  await seedSeen();
}

let running: Promise<CheckResult> | null = null;

/** One check at a time: two overlapping ones would notify the same concurso twice. */
export function checkNewConcursos(): Promise<CheckResult> {
  running ??= runCheck().finally(() => {
    running = null;
  });
  return running;
}

/** Catches up when the app is opened, at most once an hour. */
export async function checkOnForeground() {
  const last = Number(await AsyncStorage.getItem(LAST_CHECK_KEY));
  const elapsed = Date.now() - last;
  if (elapsed >= 0 && elapsed < FOREGROUND_INTERVAL_MS) return;
  await checkNewConcursos();
}

async function runCheck(): Promise<CheckResult> {
  const profile = await loadProfile();
  if (!profile.enabled) return { status: 'disabled' };

  const feed = await fetchFeed();
  await AsyncStorage.setItem(LAST_CHECK_KEY, String(Date.now()));
  const seen = await loadSeen();
  if (!seen) return { status: 'seeded', total: await seedSeen(feed) };

  const fresh = feed.filter((c) => !seen.has(c.id));
  const matches = fresh.filter((c) => matchesProfile(c, profile));
  let notified = false;
  if (matches.length && remindersSupported && (await getPermission()) === 'granted') {
    await ensureChannel(CHANNEL_ID, 'Novos concursos');
    await Notifications.scheduleNotificationAsync({
      content: buildContent(matches, profile.states),
      trigger: Platform.OS === 'android' ? { channelId: CHANNEL_ID } : null,
    });
    notified = true;
  }
  // Only after notifying, so a failure is retried on the next check. Ids that left the feed
  // are kept too, so an item that comes back is not news again.
  await saveSeen(new Set([...seen, ...feed.map((c) => c.id)]));
  return { status: 'checked', fresh: fresh.length, matches, notified };
}

/** One notification per check, however many concursos came in. */
function buildContent(matches: Concurso[], states: string[]): Notifications.NotificationContentInput {
  const where = states.length === 1 ? ` em ${states[0]}` : '';
  const first = splitTitle(matches[0].title).organ;
  if (matches.length === 1) {
    return {
      title: `Novo concurso${where}`,
      body: matches[0].title.replace(' - ', ', '),
      data: { concursoId: matches[0].id },
    };
  }
  return {
    title: `${matches.length} concursos novos${states.length ? ` (${describeStates(states)})` : ''}`,
    body: `${first} e mais ${matches.length - 1}`,
    data: { screen: 'concursos' },
  };
}

/** Development helper: forgets the newest matching concurso so the next check reports it. */
export async function forgetNewestMatch(): Promise<Concurso | null> {
  const [feed, seen, profile] = await Promise.all([fetchFeed(), loadSeen(), loadProfile()]);
  const target = feed.find((c) => matchesProfile(c, { ...profile, enabled: true }));
  if (!target) return null;
  const next = seen ?? new Set(feed.map((c) => c.id));
  next.delete(target.id);
  await saveSeen(next);
  return target;
}
