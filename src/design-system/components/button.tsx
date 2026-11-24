import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { haptics } from '../haptics';
import { useTheme, type Theme } from '../theme';
import { Icon, type IconName } from './icon';
import { Text } from './text';
import { Touchable } from './touchable';

export type ButtonVariant = 'filled' | 'tonal' | 'outlined' | 'plain';
export type ButtonSize = 'sm' | 'md' | 'lg';

export type ButtonProps = {
  /** Say exactly what happens: "Acompanhar concurso", not "OK". */
  title: string;
  onPress?: () => void;
  /**
   * - `filled`: the one primary action on a screen or sheet.
   * - `tonal`: secondary actions that still deserve weight.
   * - `outlined`: alternatives next to a primary action. On iOS it renders as a gray
   *   bordered button, the native equivalent.
   * - `plain`: low-emphasis and inline actions.
   */
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  /** Puts the icon after the label (for "Abrir edital ↗"-style links). */
  iconPosition?: 'leading' | 'trailing';
  destructive?: boolean;
  loading?: boolean;
  disabled?: boolean;
  /** Stretches to the container width. */
  block?: boolean;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
};

function getColors(theme: Theme, variant: ButtonVariant, destructive: boolean) {
  const { colors, platform } = theme;
  const accent = destructive ? colors.danger : colors.ink;
  const onAccent = destructive ? colors.onDanger : colors.onInk;

  switch (variant) {
    case 'filled':
      return { bg: accent, fg: onAccent, border: 'transparent' };
    case 'tonal':
      return destructive
        ? { bg: colors.status.lastDay.bg, fg: colors.status.lastDay.fg, border: 'transparent' }
        : { bg: colors.inkContainer, fg: colors.onInkContainer, border: 'transparent' };
    case 'outlined':
      return platform === 'ios'
        ? { bg: colors.fill, fg: accent, border: 'transparent' }
        : { bg: 'transparent', fg: accent, border: colors.outline };
    case 'plain':
      return { bg: 'transparent', fg: accent, border: 'transparent' };
  }
}

export function Button({
  title,
  onPress,
  variant = 'filled',
  size = 'md',
  icon,
  iconPosition = 'leading',
  destructive = false,
  loading = false,
  disabled = false,
  block = false,
  accessibilityHint,
  style,
}: ButtonProps) {
  const theme = useTheme();
  const c = getColors(theme, variant, destructive);
  const height = theme.control[size];
  const isIOS = theme.platform === 'ios';
  const inactive = disabled || loading;

  const labelVariant = size === 'sm' ? (isIOS ? 'subheadline' : 'label') : isIOS ? 'headline' : 'label';
  const iconSize = size === 'sm' ? 16 : 18;
  const paddingHorizontal = size === 'sm' ? 12 : size === 'md' ? 20 : 24;
  const hitSlop = Math.max(0, (theme.minTouch - height) / 2);

  const iconNode = icon ? <Icon name={icon} size={iconSize} color={c.fg} weight="semibold" /> : null;

  return (
    <Touchable
      onPress={() => {
        if (variant === 'filled') haptics.impact();
        onPress?.();
      }}
      disabled={inactive}
      hitSlop={hitSlop}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      pressedOpacity={variant === 'plain' ? 0.4 : 0.7}
      style={[
        styles.base,
        {
          height,
          minWidth: height,
          paddingHorizontal: variant === 'plain' && isIOS ? theme.space.xs : paddingHorizontal,
          borderRadius: theme.radius.full,
          backgroundColor: c.bg,
          borderColor: c.border,
          borderWidth: c.border === 'transparent' ? 0 : 1,
          alignSelf: block ? 'stretch' : 'flex-start',
          gap: theme.space.sm,
        },
        inactive && !loading && { opacity: isIOS ? 0.35 : 0.38 },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator size="small" color={c.fg} />
      ) : (
        <View style={styles.row}>
          {iconPosition === 'leading' && iconNode}
          <Text variant={labelVariant} tint={c.fg} weight={isIOS ? 'semibold' : 'medium'} numberOfLines={1}>
            {title}
          </Text>
          {iconPosition === 'trailing' && iconNode}
        </View>
      )}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
