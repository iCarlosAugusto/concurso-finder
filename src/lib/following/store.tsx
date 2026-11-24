import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import type { Concurso } from '@/lib/concursos/types';
import { PLAN } from '@/lib/plan';

import {
  DEFAULT_ALERT_PREFS,
  type AlertPrefs,
  type FollowRecord,
  type ViewRecord,
} from './model';
import { getPermission, requestPermission, syncReminders, type PermissionState } from './reminders';

const STORAGE_KEY = 'following:v1';
const MAX_VIEWED = 30;

type PersistedState = {
  follows: Record<string, FollowRecord>;
  viewed: ViewRecord[];
  alertPrefs: AlertPrefs;
};

const EMPTY: PersistedState = { follows: {}, viewed: [], alertPrefs: DEFAULT_ALERT_PREFS };

export type FollowResult = 'followed' | 'limit';

type FollowingContext = {
  ready: boolean;
  follows: FollowRecord[];
  viewed: ViewRecord[];
  alertPrefs: AlertPrefs;
  permission: PermissionState;
  isFollowing: (id: string) => boolean;
  get: (id: string) => FollowRecord | undefined;
  /** Free plan: refuses past the limit so the screen can explain the upgrade. */
  follow: (concurso: Concurso) => FollowResult;
  unfollow: (id: string) => void;
  setAlert: (id: string, on: boolean) => void;
  setRegistered: (id: string, registered: boolean) => void;
  setExamDate: (id: string, isoDate: string | null) => void;
  markViewed: (concurso: Concurso) => void;
  setAlertPrefs: (prefs: AlertPrefs) => void;
  limitReached: boolean;
};

const Context = createContext<FollowingContext | null>(null);

/**
 * Followed concursos, their alerts and registration details, plus recently viewed ones.
 * Saved on the device and mirrored into scheduled local reminders.
 */
export function FollowingProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(EMPTY);
  const [ready, setReady] = useState(false);
  const [permission, setPermission] = useState<PermissionState>('undetermined');

  // Load once from the device.
  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (cancelled) return;
        if (raw) {
          const saved = JSON.parse(raw) as Partial<PersistedState>;
          setState({ ...EMPTY, ...saved, alertPrefs: { ...DEFAULT_ALERT_PREFS, ...saved.alertPrefs } });
        }
        setReady(true);
      })
      .catch(() => !cancelled && setReady(true));
    getPermission().then((p) => !cancelled && setPermission(p));
    return () => {
      cancelled = true;
    };
  }, []);

  // Save and reschedule after every change.
  useEffect(() => {
    if (!ready) return;
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    void syncReminders(Object.values(state.follows), state.alertPrefs);
  }, [state, ready, permission]);

  const update = (fn: (s: PersistedState) => PersistedState) => setState(fn);
  const patch = (id: string, change: Partial<FollowRecord>) =>
    update((s) => {
      const current = s.follows[id];
      if (!current) return s;
      return { ...s, follows: { ...s.follows, [id]: { ...current, ...change } } };
    });

  const askPermission = () => {
    void requestPermission().then(setPermission);
  };

  const follows = Object.values(state.follows);
  const limitReached = !PLAN.isPremium && follows.length >= PLAN.freeFollowLimit;

  const value: FollowingContext = {
    ready,
    follows,
    viewed: state.viewed,
    alertPrefs: state.alertPrefs,
    permission,
    limitReached,
    isFollowing: (id) => id in state.follows,
    get: (id) => state.follows[id],
    follow: (concurso) => {
      if (state.follows[concurso.id]) return 'followed';
      if (limitReached) return 'limit';
      update((s) => ({
        ...s,
        follows: {
          ...s.follows,
          [concurso.id]: {
            concurso,
            followedAt: new Date().toISOString(),
            alert: true,
            registered: false,
            examDate: null,
          },
        },
      }));
      askPermission();
      return 'followed';
    },
    unfollow: (id) =>
      update((s) => {
        const { [id]: _removed, ...rest } = s.follows;
        return { ...s, follows: rest };
      }),
    setAlert: (id, on) => {
      patch(id, { alert: on });
      if (on) askPermission();
    },
    setRegistered: (id, registered) => patch(id, registered ? { registered } : { registered, examDate: null }),
    setExamDate: (id, examDate) => patch(id, { examDate }),
    markViewed: (concurso) =>
      update((s) => ({
        ...s,
        viewed: [
          { concurso, viewedAt: new Date().toISOString() },
          ...s.viewed.filter((v) => v.concurso.id !== concurso.id),
        ].slice(0, MAX_VIEWED),
      })),
    setAlertPrefs: (alertPrefs) => update((s) => ({ ...s, alertPrefs })),
  };

  return <Context value={value}>{children}</Context>;
}

export function useFollowing() {
  const ctx = use(Context);
  if (!ctx) throw new Error('useFollowing must be used inside <FollowingProvider>.');
  return ctx;
}

/** Recently viewed, trimmed to the free plan's history window. */
export function useRecentlyViewed(today: Date = new Date()) {
  const { viewed } = useFollowing();
  if (PLAN.isPremium) return viewed;
  const cutoff = today.getTime() - PLAN.freeHistoryDays * 24 * 60 * 60 * 1000;
  return viewed.filter((v) => new Date(v.viewedAt).getTime() >= cutoff);
}
