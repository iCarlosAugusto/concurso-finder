import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

import { useTheme } from '../theme';
import { Touchable } from './touchable';

export type CardProps = ViewProps & {
  onPress?: () => void;
  accessibilityLabel?: string;
  /** Inner padding. Defaults to the platform card padding. */
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * A container for one item (one concurso).
 * iOS: a white rounded rectangle on the grouped background, no shadow.
 * Android: a Material 3 filled card on a tonal surface.
 */
export function Card({ onPress, accessibilityLabel, padded = true, style, children, ...rest }: CardProps) {
  const theme = useTheme();
  const shape: ViewStyle = {
    borderRadius: theme.radius.card,
    // Android uses a filled card (surfaceContainerHighest) so it reads on tonal surfaces and sheets.
    backgroundColor: theme.platform === 'android' ? theme.colors.surfaceRaised : theme.colors.surface,
    padding: padded ? theme.space.lg : 0,
    gap: theme.space.md,
  };

  if (onPress) {
    return (
      <Touchable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        pressedOpacity={0.75}
        style={[styles.clip, shape, style]}>
        {children}
      </Touchable>
    );
  }

  return (
    <View style={[styles.clip, shape, style]} {...rest}>
      {children}
    </View>
  );
}

export function Divider({ inset = 0, style }: { inset?: number; style?: StyleProp<ViewStyle> }) {
  const theme = useTheme();
  return (
    <View
      style={[
        {
          height: StyleSheet.hairlineWidth,
          marginLeft: inset,
          backgroundColor: theme.colors.separator,
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
});
