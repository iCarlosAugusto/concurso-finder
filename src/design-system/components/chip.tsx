import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { haptics } from '../haptics';
import { useTheme } from '../theme';
import { Icon, type IconName } from './icon';
import { Text } from './text';
import { Touchable } from './touchable';

export type ChipProps = {
  label: string;
  onPress?: () => void;
  /** Filter chips are toggles. Leave undefined for action chips. */
  selected?: boolean;
  icon?: IconName;
  /** Shows a caret: the chip opens a picker (usually a bottom sheet). */
  menu?: boolean;
  /** Small count after the label, e.g. how many filters are on. */
  count?: number;
  /**
   * `pill`: the regular chip. `tile`: a fixed-size square for short codes in a grid (UFs).
   */
  variant?: 'pill' | 'tile';
  /**
   * The option needs the Premium plan. Shows a lock, mutes the label and still calls
   * `onPress` so the screen can explain how to unlock it.
   */
  locked?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Filter and action chip.
 * iOS: a capsule on a gray fill that turns ink when selected.
 * Android: Material 3 filter chip, 8dp corners, outlined, tonal with a check when selected.
 */
export function Chip({
  label,
  onPress,
  selected,
  icon,
  menu,
  count,
  variant = 'pill',
  locked,
  disabled,
  style,
}: ChipProps) {
  const theme = useTheme();
  const { colors } = theme;
  const isIOS = theme.platform === 'ios';
  const isOn = !!selected && !locked;
  const isTile = variant === 'tile';

  const bg = isOn ? (isIOS ? colors.ink : colors.inkContainer) : isIOS ? colors.fill : 'transparent';
  const fg = isOn
    ? isIOS
      ? colors.onInk
      : colors.onInkContainer
    : locked
      ? colors.textSecondary
      : isIOS
        ? colors.text
        : colors.textSecondary;
  const border = isIOS || isOn ? 'transparent' : colors.outline;

  const leading: IconName | undefined = locked
    ? 'lock'
    : !isIOS && isOn && !isTile
      ? 'check'
      : icon;
  const height = isTile ? 44 : 32;
  const hitSlop = Math.max(0, (theme.minTouch - height) / 2);

  return (
    <Touchable
      onPress={() => {
        if (locked) haptics.warning();
        else haptics.selection();
        onPress?.();
      }}
      disabled={disabled}
      hitSlop={{ top: hitSlop, bottom: hitSlop }}
      accessibilityRole={selected === undefined || locked ? 'button' : 'togglebutton'}
      accessibilityLabel={count ? `${label}, ${count} ativos` : label}
      accessibilityHint={locked ? 'Disponível no plano Premium' : undefined}
      accessibilityState={{ selected: locked ? undefined : selected, disabled }}
      style={[
        styles.base,
        {
          height,
          borderRadius: isTile ? theme.radius.md : isIOS ? theme.radius.full : theme.radius.sm,
          backgroundColor: bg,
          borderColor: border,
          borderWidth: border === 'transparent' ? 0 : 1,
          gap: 6,
        },
        isTile
          ? styles.tile
          : { paddingLeft: leading ? 10 : isIOS ? 14 : 16, paddingRight: menu ? 8 : isIOS ? 14 : 16 },
        disabled && { opacity: 0.38 },
        style,
      ]}>
      {leading && <Icon name={leading} size={locked ? 14 : 18} color={fg} weight="semibold" />}
      <Text
        variant={isIOS ? 'subheadline' : 'label'}
        tint={fg}
        weight={isTile || isOn ? 'semibold' : isIOS ? 'regular' : 'medium'}
        numberOfLines={1}>
        {label}
      </Text>
      {!!count && (
        <View style={[styles.count, { backgroundColor: isIOS && isOn ? colors.onInk : colors.ink }]}>
          <Text variant="caption" tint={isIOS && isOn ? colors.ink : colors.onInk} weight="bold" tabular>
            {count}
          </Text>
        </View>
      )}
      {menu && <Icon name="chevronDown" size={isIOS ? 12 : 18} color={fg} weight="bold" />}
    </Touchable>
  );
}

/** A horizontally scrolling row of chips that bleeds to the screen edges. */
export function ChipRow({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const theme = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={style}
      contentContainerStyle={{ paddingHorizontal: theme.gutter, gap: theme.space.sm, paddingVertical: 6 }}>
      {children}
    </ScrollView>
  );
}

/** Chips that wrap onto several lines, for filter panels. */
export function ChipGroup({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const theme = useTheme();
  return <View style={[styles.group, { gap: theme.space.sm }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', overflow: 'hidden' },
  tile: { width: 52, justifyContent: 'center', paddingHorizontal: 0 },
  group: { flexDirection: 'row', flexWrap: 'wrap' },
  count: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
