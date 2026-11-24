import { StyleSheet, View } from 'react-native';

import { useTheme } from '../theme';
import type { StatusTone } from '../tokens/colors';
import { Text } from './text';

export type StatusBadgeProps = {
  tone: StatusTone;
  label: string;
  size?: 'sm' | 'md';
};

/**
 * Registration status pill. Color is never the only signal: the label always says the status,
 * and the dot is decorative.
 */
export function StatusBadge({ tone, label, size = 'md' }: StatusBadgeProps) {
  const theme = useTheme();
  const c = theme.colors.status[tone];
  const isIOS = theme.platform === 'ios';
  const height = size === 'sm' ? 22 : 26;

  return (
    <View
      accessibilityRole="text"
      accessibilityLabel={label}
      style={[
        styles.base,
        {
          height,
          paddingHorizontal: size === 'sm' ? 8 : 10,
          borderRadius: isIOS ? theme.radius.full : theme.radius.sm,
          backgroundColor: c.bg,
        },
      ]}>
      <View style={[styles.dot, { backgroundColor: c.solid }]} />
      <Text variant={size === 'sm' ? 'caption' : 'footnote'} tint={c.fg} weight="semibold" tabular numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
