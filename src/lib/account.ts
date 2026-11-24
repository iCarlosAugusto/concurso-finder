import * as Linking from 'expo-linking';
import * as StoreReview from 'expo-store-review';
import * as WebBrowser from 'expo-web-browser';
import { Platform, Share } from 'react-native';

import { APP_INFO, APP_VERSION } from './app-info';

const storePage = () =>
  (Platform.OS === 'ios' ? APP_INFO.appStoreUrl : APP_INFO.playStoreUrl) ?? StoreReview.storeUrl() ?? null;

/** Which "Sobre" rows have what they need to work. */
export const accountLinks = {
  feedback: !!APP_INFO.supportEmail,
  privacy: !!APP_INFO.privacyPolicyUrl,
  /** In-app review works without a store link on iOS and Android; web needs the store page. */
  rate: Platform.OS !== 'web' || !!storePage(),
};

/** Opens the share sheet with an invitation to the app. */
export async function shareApp() {
  const link = APP_INFO.url ?? storePage();
  const message = `Estou usando o ${APP_INFO.name} para acompanhar concursos. Ele ${APP_INFO.tagline}.${link ? `\n${link}` : ''}`;
  if (Platform.OS === 'web') {
    const nav = globalThis.navigator as Navigator | undefined;
    if (nav?.share) await nav.share({ text: message }).catch(() => undefined);
    else await nav?.clipboard?.writeText(message);
    return;
  }
  await Share.share({ message }, { dialogTitle: 'Indicar o app' });
}

/** Opens the mail app with the device details already in the message. */
export async function sendFeedback() {
  if (!APP_INFO.supportEmail) return;
  const subject = `Sugestão ou problema no ${APP_INFO.name}`;
  const body = `\n\n\n---\nVersão ${APP_VERSION}, ${Platform.OS} ${String(Platform.Version ?? '')}`;
  await Linking.openURL(
    `mailto:${APP_INFO.supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  );
}

export async function openPrivacyPolicy() {
  if (APP_INFO.privacyPolicyUrl) await WebBrowser.openBrowserAsync(APP_INFO.privacyPolicyUrl);
}

/**
 * Shows the system review prompt when the OS allows it. The OS may silently skip the prompt
 * (it limits how often it appears), so a store page is the fallback.
 */
export async function rateApp() {
  if (Platform.OS !== 'web' && (await StoreReview.hasAction())) {
    await StoreReview.requestReview();
    return;
  }
  const page = storePage();
  if (page) await Linking.openURL(page);
}
