import { StyleSheet, View } from 'react-native';

import { useTheme } from '../theme';
import { Button } from './button';
import { Icon, type IconName } from './icon';
import { Text } from './text';

export type EmptyStateProps = {
  icon?: IconName;
  /** What is true now: "Nenhum concurso com esses filtros". */
  title: string;
  /** What to do next. */
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
};

/** Empty and error screens. They point to the next action, never just a mood. */
export function EmptyState({ icon = 'empty', title, message, actionLabel, onAction }: EmptyStateProps) {
  const theme = useTheme();
  return (
    <View style={[styles.base, { padding: theme.space.xxxl, gap: theme.space.md }]}>
      <Icon name={icon} size={44} color={theme.colors.textTertiary} />
      <Text variant="title3" align="center">
        {title}
      </Text>
      {message && (
        <Text variant="subheadline" color="textSecondary" align="center" style={styles.message}>
          {message}
        </Text>
      )}
      {actionLabel && onAction && (
        <Button title={actionLabel} variant="tonal" onPress={onAction} style={{ alignSelf: 'center', marginTop: theme.space.sm }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  message: { maxWidth: 320 },
});
