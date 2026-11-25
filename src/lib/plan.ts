/**
 * Free vs. Premium limits. One place for the plan name and every limit, so screens
 * always describe the same rules.
 */
export const PLAN = {
  /** Unlocked for all users until in-app subscriptions are wired up. */
  isPremium: true as boolean,
  premiumName: 'Premium',
  /** How many concursos the free plan can follow. */
  freeFollowLimit: 5,
  /** How many days of "Vistos recentemente" the free plan keeps. */
  freeHistoryDays: 7,
} as const;

export const PREMIUM_BENEFITS = [
  { icon: 'bookmark', text: 'Acompanhe quantos concursos quiser' },
  { icon: 'filter', text: 'Filtre por área do cargo' },
  { icon: 'clock', text: 'Histórico completo de concursos vistos' },
] as const;
