import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';

import { useConcursos } from '@/lib/concursos/use-concursos';
import { remindersSupported } from '@/lib/following/reminders';

/**
 * Opens the right screen when the user taps a notification, including one that launched
 * the app. Deadline reminders and single new concursos carry `concursoId`; a batch of
 * new concursos opens the list.
 */
function NativeNotificationRouter() {
  const response = Notifications.useLastNotificationResponse();
  const { refresh } = useConcursos();

  useEffect(() => {
    if (!response) return;
    if (response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    const data = response.notification.request.content.data as { concursoId?: string; screen?: string };

    // The app may have been in memory since before this concurso was published.
    void refresh();
    if (data.concursoId) {
      router.push({ pathname: '/(concursos)/concurso/[id]', params: { id: data.concursoId } });
    } else if (data.screen === 'concursos') {
      router.navigate('/');
    }
    Notifications.clearLastNotificationResponse();
  }, [response, refresh]);

  return null;
}

/** Web has no notification responses (the hook throws there), so it renders nothing. */
export const NotificationRouter = remindersSupported ? NativeNotificationRouter : () => null;
