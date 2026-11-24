import { Stack } from 'expo-router';

import { useTheme } from '@/design-system';

/**
 * A native stack with platform headers.
 * iOS: large title that collapses on scroll, on the grouped background.
 * Android: Material top app bar, flat on the surface.
 */
export function ScreenStack() {
  const theme = useTheme();
  const isIOS = theme.platform === 'ios';
  return (
    <Stack
      screenOptions={{
        headerLargeTitle: isIOS,
        headerLargeTitleShadowVisible: false,
        headerShadowVisible: false,
        headerTintColor: theme.colors.ink,
        headerStyle: { backgroundColor: theme.colors.background },
        headerTitleStyle: { color: theme.colors.text },
        headerLargeTitleStyle: { color: theme.colors.text },
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    />
  );
}
