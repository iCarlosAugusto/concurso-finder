import * as BackgroundTask from 'expo-background-task';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';

import { checkNewConcursos } from './check';

export const NEW_CONCURSOS_TASK = 'check-new-concursos';

/**
 * The feed is rebuilt once a day (06:00 in Brasília), so a check every 6 hours is enough.
 * It is a minimum: iOS decides the real time from battery, network and how often the app is used.
 */
const INTERVAL_MINUTES = 6 * 60;

export const backgroundSupported = Platform.OS === 'ios' || Platform.OS === 'android';

// Must run in the global scope of a module imported at startup (see app/_layout.tsx):
// when the OS wakes the app in the background, no React component is mounted.
TaskManager.defineTask(NEW_CONCURSOS_TASK, async () => {
  try {
    await checkNewConcursos();
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch {
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

export async function registerBackgroundCheck() {
  if (!backgroundSupported) return;
  if (await TaskManager.isTaskRegisteredAsync(NEW_CONCURSOS_TASK)) return;
  await BackgroundTask.registerTaskAsync(NEW_CONCURSOS_TASK, { minimumInterval: INTERVAL_MINUTES });
}

export async function unregisterBackgroundCheck() {
  if (!backgroundSupported) return;
  if (await TaskManager.isTaskRegisteredAsync(NEW_CONCURSOS_TASK)) {
    await BackgroundTask.unregisterTaskAsync(NEW_CONCURSOS_TASK);
  }
}

/** Whether the OS lets the app run in the background (Low Power Mode or settings can block it). */
export async function backgroundAvailable(): Promise<boolean> {
  if (!backgroundSupported) return false;
  return (await BackgroundTask.getStatusAsync()) === BackgroundTask.BackgroundTaskStatus.Available;
}

/** Development only: asks the OS to run the registered task now. */
export async function runBackgroundCheckNow() {
  if (!backgroundSupported) return false;
  return BackgroundTask.triggerTaskWorkerForTestingAsync();
}
