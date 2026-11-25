import Constants from 'expo-constants';

/**
 * How the app introduces itself and where its links point. Fill the `null` values before
 * publishing: rows that depend on a missing value are hidden in production builds and
 * flagged in development ones.
 */
export const APP_INFO = {
  name: 'Concursos Finder',
  tagline: 'avisa antes do prazo acabar',
  /** Store or landing page link, used in shared messages. */
  url: null as string | null,
  /** Where "Enviar sugestão ou problema" writes to. */
  supportEmail: null as string | null,
  /**
   * Who publishes the app, as named in the privacy policy and terms of use
   * (src/lib/legal/documents.ts). `updatedAt` is the publication date, e.g. "25 de novembro de 2026".
   */
  legal: {
    owner: null as string | null,
    document: null as string | null,
    updatedAt: null as string | null,
  },
  /** App Store / Play Store pages, used when the in-app review prompt is unavailable. */
  appStoreUrl: null as string | null,
  playStoreUrl: null as string | null,
};

/** "1.0.0" from app.json. */
export const APP_VERSION = Constants.expoConfig?.version ?? '';
