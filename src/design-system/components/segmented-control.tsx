import { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, withSpring } from 'react-native-reanimated';

import { haptics } from '../haptics';
import { useTheme } from '../theme';
import { Icon } from './icon';
import { Text } from './text';
import { Touchable } from './touchable';

export type SegmentedControlProps<T extends string> = {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
};

/**
 * Switches between 2–4 views of the same content.
 * iOS: UISegmentedControl: a gray track with a sliding raised thumb.
 * Android: Material 3 segmented buttons: outlined, the selected one tonal with a check.
 */
export function SegmentedControl<T extends string>(props: SegmentedControlProps<T>) {
  const theme = useTheme();
  return theme.platform === 'ios' ? <IOSSegmented {...props} /> : <AndroidSegmented {...props} />;
}

function IOSSegmented<T extends string>({ options, value, onChange, accessibilityLabel }: SegmentedControlProps<T>) {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const [width, setWidth] = useState(0);
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  const segment = width / options.length;

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: reduceMotion
          ? index * segment
          : withSpring(index * segment, { damping: 30, stiffness: 400 }),
      },
    ],
  }));

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width - 4)}
      style={[styles.iosTrack, { backgroundColor: theme.colors.fill, borderRadius: theme.radius.full }]}>
      {width > 0 && (
        <Animated.View
          style={[
            styles.iosThumb,
            {
              width: segment,
              borderRadius: theme.radius.full,
              backgroundColor: theme.scheme === 'dark' ? '#636366' : '#FFFFFF',
            },
            thumbStyle,
          ]}
        />
      )}
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Touchable
            key={o.value}
            pressedOpacity={selected ? 1 : 0.5}
            onPress={() => {
              if (!selected) {
                haptics.selection();
                onChange(o.value);
              }
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            style={styles.segment}>
            <Text variant="footnote" weight={selected ? 'semibold' : 'medium'} numberOfLines={1}>
              {o.label}
            </Text>
          </Touchable>
        );
      })}
    </View>
  );
}

function AndroidSegmented<T extends string>({ options, value, onChange, accessibilityLabel }: SegmentedControlProps<T>) {
  const theme = useTheme();
  const { colors } = theme;
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={[styles.mdRow, { borderColor: colors.outline, borderRadius: theme.radius.full }]}>
      {options.map((o, i) => {
        const selected = o.value === value;
        return (
          <Touchable
            key={o.value}
            onPress={() => {
              if (!selected) {
                haptics.selection();
                onChange(o.value);
              }
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            style={[
              styles.mdSegment,
              {
                backgroundColor: selected ? colors.inkContainer : 'transparent',
                borderLeftWidth: i === 0 ? 0 : 1,
                borderColor: colors.outline,
              },
            ]}>
            {selected && <Icon name="check" size={18} color={colors.onInkContainer} />}
            <Text variant="label" tint={selected ? colors.onInkContainer : colors.text} numberOfLines={1}>
              {o.label}
            </Text>
          </Touchable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  iosTrack: { flexDirection: 'row', height: 36, padding: 2 },
  iosThumb: {
    position: 'absolute',
    top: 2,
    bottom: 2,
    left: 2,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  segment: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  mdRow: { flexDirection: 'row', height: 40, borderWidth: 1, overflow: 'hidden' },
  mdSegment: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
});
