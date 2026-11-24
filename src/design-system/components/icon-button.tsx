import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { haptics } from '../haptics';
import { useTheme } from '../theme';
import { Icon, type IconName } from './icon';
import { Touchable } from './touchable';

export type IconButtonProps = {
  icon: IconName;
  /** Required: icon buttons have no visible text. */
  accessibilityLabel: string;
  onPress?: () => void;
  /** `standard` is a bare glyph; `tonal` sits on a soft circle (sheet close buttons). */
  variant?: 'standard' | 'tonal' | 'filled';
  /** Toggle buttons (bookmark, notifications) report their state to screen readers. */
  selected?: boolean;
  selectedIcon?: IconName;
  size?: 'sm' | 'md';
  color?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  variant = 'standard',
  selected,
  selectedIcon,
  size = 'md',
  color,
  disabled,
  style,
}: IconButtonProps) {
  const theme = useTheme();
  const isIOS = theme.platform === 'ios';
  const box = size === 'sm' ? (isIOS ? 30 : 32) : isIOS ? 36 : 40;
  const glyph = size === 'sm' ? (isIOS ? 14 : 18) : isIOS ? 18 : 24;
  const hitSlop = Math.max(0, (theme.minTouch - box) / 2);

  const bg =
    variant === 'filled'
      ? theme.colors.ink
      : variant === 'tonal'
        ? theme.colors.fill
        : 'transparent';
  const fg =
    color ??
    (variant === 'filled'
      ? theme.colors.onInk
      : selected
        ? theme.colors.ink
        : variant === 'tonal'
          ? theme.colors.textSecondary
          : theme.colors.text);

  return (
    <Touchable
      onPress={() => {
        if (selected !== undefined) haptics.selection();
        onPress?.();
      }}
      disabled={disabled}
      hitSlop={hitSlop}
      borderless={variant === 'standard'}
      accessibilityRole={selected !== undefined ? 'togglebutton' : 'button'}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled, selected }}
      style={[
        styles.base,
        { width: box, height: box, borderRadius: box / 2, backgroundColor: bg },
        disabled && { opacity: 0.38 },
        style,
      ]}>
      <Icon
        name={selected && selectedIcon ? selectedIcon : icon}
        size={glyph}
        color={fg}
        weight={isIOS && variant === 'tonal' ? 'bold' : 'medium'}
      />
    </Touchable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
});
