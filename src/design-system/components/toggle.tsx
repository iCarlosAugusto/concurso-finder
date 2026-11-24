import { Platform, Switch } from 'react-native';

import { haptics } from '../haptics';
import { useTheme } from '../theme';

export type ToggleProps = {
  value: boolean;
  onValueChange: (value: boolean) => void;
  accessibilityLabel: string;
  disabled?: boolean;
};

/**
 * The native switch. iOS keeps the system green, as users expect in settings;
 * Android tints it with the brand ink, following Material 3.
 */
export function Toggle({ value, onValueChange, accessibilityLabel, disabled }: ToggleProps) {
  const theme = useTheme();
  const isAndroid = theme.platform === 'android';

  return (
    <Switch
      value={value}
      disabled={disabled}
      accessibilityLabel={accessibilityLabel}
      onValueChange={(next) => {
        haptics.selection();
        onValueChange(next);
      }}
      trackColor={
        isAndroid
          ? { false: theme.colors.fillStrong, true: theme.colors.ink }
          : Platform.OS === 'web'
            ? { false: theme.colors.fillStrong, true: '#34C759' }
            : undefined
      }
      thumbColor={isAndroid ? (value ? theme.colors.onInk : theme.colors.outline) : undefined}
      // react-native-web: color of the thumb when on.
      {...(Platform.OS === 'web' ? { activeThumbColor: '#FFFFFF' } : null)}
    />
  );
}
