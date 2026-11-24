import AsyncStorage from '@react-native-async-storage/async-storage';

import { getRegistrationWindow } from '@/lib/concursos/status';
import type { Concurso } from '@/lib/concursos/types';

/** What counts as a relevant new concurso. Kept in AsyncStorage so the background task can read it. */
export type AlertProfile = {
  enabled: boolean;
  /** UFs. Empty means the whole country. */
  states: string[];
};

export const DEFAULT_PROFILE: AlertProfile = { enabled: false, states: [] };

const PROFILE_KEY = 'new-concursos:profile';

export async function loadProfile(): Promise<AlertProfile> {
  try {
    const raw = await AsyncStorage.getItem(PROFILE_KEY);
    return raw ? { ...DEFAULT_PROFILE, ...(JSON.parse(raw) as Partial<AlertProfile>) } : DEFAULT_PROFILE;
  } catch {
    return DEFAULT_PROFILE;
  }
}

export async function saveProfile(profile: AlertProfile) {
  await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

/**
 * A new concurso matters when its registration hasn't closed and it is in one of the chosen
 * states. National concursos (no single UF) match any state.
 */
export function matchesProfile(concurso: Concurso, profile: AlertProfile, today = new Date()) {
  if (getRegistrationWindow(concurso, today).tone === 'closed') return false;
  if (!profile.states.length) return true;
  return !concurso.state || concurso.state === 'BR' || profile.states.includes(concurso.state);
}

/** "GO", "GO, MG e SP", "Todo o país" */
export function describeStates(states: string[]) {
  if (!states.length) return 'Todo o país';
  if (states.length === 1) return states[0];
  if (states.length <= 3) return `${states.slice(0, -1).join(', ')} e ${states[states.length - 1]}`;
  return `${states.length} estados`;
}
