import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/**
 * Haptic feedback, mapped to platform conventions.
 * - `selection`: a value changed (chip toggled, segment picked).
 * - `impact`: a primary action fired or a sheet snapped.
 * - `success` / `warning`: the result of an action the user waited on.
 */
const enabled = Platform.OS === 'ios' || Platform.OS === 'android';

export const haptics = {
  selection() {
    if (enabled) void Haptics.selectionAsync();
  },
  impact() {
    if (enabled) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  },
  success() {
    if (enabled) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  },
  warning() {
    if (enabled) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  },
};
