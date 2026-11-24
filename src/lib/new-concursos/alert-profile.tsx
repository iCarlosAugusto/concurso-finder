import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { requestPermission } from '@/lib/following/reminders';

import { seedSeen } from './check';
import { DEFAULT_PROFILE, loadProfile, saveProfile, type AlertProfile } from './profile';
import { registerBackgroundCheck, unregisterBackgroundCheck } from './task';

type AlertProfileContext = {
  ready: boolean;
  profile: AlertProfile;
  /** Saves the profile and turns the background check on or off to match. */
  update: (profile: AlertProfile) => void;
};

const Context = createContext<AlertProfileContext | null>(null);

export function AlertProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<AlertProfile>(DEFAULT_PROFILE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadProfile().then((p) => {
      if (cancelled) return;
      setProfile(p);
      setReady(true);
      // Registered tasks persist, but re-registering is cheap and repairs a cleared registration.
      if (p.enabled) void registerBackgroundCheck();
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const update = (next: AlertProfile) => {
    const turningOn = next.enabled && !profile.enabled;
    setProfile(next);
    void (async () => {
      await saveProfile(next);
      if (turningOn) {
        // From now on: what is already published is not news.
        await seedSeen().catch(() => undefined);
        await requestPermission();
        await registerBackgroundCheck();
      } else if (!next.enabled) {
        await unregisterBackgroundCheck();
      }
    })();
  };

  return <Context value={{ ready, profile, update }}>{children}</Context>;
}

export function useAlertProfile() {
  const ctx = use(Context);
  if (!ctx) throw new Error('useAlertProfile must be used inside <AlertProfileProvider>.');
  return ctx;
}
