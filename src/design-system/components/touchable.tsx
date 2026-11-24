import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '../theme';

export type TouchableProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle> | ((pressed: boolean) => StyleProp<ViewStyle>);
  /** Ripple color on Android. Defaults to the theme ripple. */
  rippleColor?: string;
  /** Ripple escapes the bounds (icon buttons). */
  borderless?: boolean;
  /** iOS pressed opacity. Use 1 when the component draws its own pressed state. */
  pressedOpacity?: number;
};

/**
 * Platform press feedback.
 * Android: a ripple clipped to the shape. iOS: the control dims while held.
 */
export function Touchable({
  style,
  rippleColor,
  borderless,
  pressedOpacity = 0.6,
  disabled,
  ...rest
}: TouchableProps) {
  const theme = useTheme();
  const isAndroid = theme.platform === 'android';

  return (
    <Pressable
      disabled={disabled}
      android_ripple={
        isAndroid && !disabled
          ? { color: rippleColor ?? theme.colors.ripple, borderless, foreground: true }
          : undefined
      }
      style={({ pressed }) => [
        typeof style === 'function' ? style(pressed) : style,
        !isAndroid && pressed && { opacity: pressedOpacity },
      ]}
      {...rest}
    />
  );
}
