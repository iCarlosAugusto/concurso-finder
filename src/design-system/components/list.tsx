import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '../theme';
import { Divider } from './surface';
import { Icon, type IconName } from './icon';
import { Text } from './text';
import { Touchable } from './touchable';

export type ListSectionProps = {
  header?: string;
  footer?: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/**
 * A group of rows.
 * iOS: inset grouped table: rows in a rounded container, separators between them,
 * header and footer in footnote type outside the container.
 * Android: Material list: rows on the screen surface, header in ink as a section label.
 */
export function ListSection({ header, footer, children, style }: ListSectionProps) {
  const theme = useTheme();
  const isIOS = theme.platform === 'ios';
  const rows = Children.toArray(children).filter(isValidElement);
  const separatorInset = theme.space.lg + (rowsHaveIcons(rows) ? 30 + theme.space.md : 0);

  return (
    <View style={[{ gap: isIOS ? 6 : 0 }, style]}>
      {header && (
        <Text
          variant={isIOS ? 'footnote' : 'label'}
          color={isIOS ? 'textSecondary' : 'ink'}
          accessibilityRole="header"
          style={{
            paddingHorizontal: isIOS ? theme.gutter + theme.space.lg : theme.gutter,
            paddingTop: isIOS ? 0 : theme.space.lg,
            paddingBottom: isIOS ? 0 : theme.space.sm,
          }}>
          {header}
        </Text>
      )}
      <View
        style={
          isIOS
            ? {
                marginHorizontal: theme.gutter,
                borderRadius: theme.radius.card,
                backgroundColor: theme.colors.surface,
                overflow: 'hidden',
              }
            : undefined
        }>
        {rows.map((row, i) => (
          <Fragment key={row.key ?? i}>
            {isIOS && i > 0 && <Divider inset={separatorInset} />}
            {row}
          </Fragment>
        ))}
      </View>
      {footer && (
        <Text
          variant="footnote"
          color="textSecondary"
          style={{
            paddingHorizontal: isIOS ? theme.gutter + theme.space.lg : theme.gutter,
            paddingTop: isIOS ? 0 : theme.space.xs,
          }}>
          {footer}
        </Text>
      )}
    </View>
  );
}

function rowsHaveIcons(rows: ReturnType<typeof Children.toArray>) {
  return rows.some((r) => isValidElement<ListItemProps>(r) && !!r.props.icon);
}

export type ListItemProps = {
  title: string;
  subtitle?: string;
  subtitleLines?: number;
  /** Right-aligned value text ("MG", "3 selecionados"). */
  value?: string;
  icon?: IconName;
  /** iOS settings-style colored tile behind the icon. */
  iconTint?: string;
  /** Custom trailing content (a switch, a badge). Replaces the chevron. */
  trailing?: ReactNode;
  /** Shows a checkmark: the row is a selected option in a list of choices. */
  checked?: boolean;
  onPress?: () => void;
  /** Adds a disclosure chevron on iOS (navigation rows). */
  navigates?: boolean;
  destructive?: boolean;
  accessibilityHint?: string;
};

export function ListItem({
  title,
  subtitle,
  subtitleLines = 2,
  value,
  icon,
  iconTint,
  trailing,
  checked,
  onPress,
  navigates,
  destructive,
  accessibilityHint,
}: ListItemProps) {
  const theme = useTheme();
  const { colors } = theme;
  const isIOS = theme.platform === 'ios';
  const minHeight = subtitle ? theme.rowHeight.double : theme.rowHeight.single;

  const iconNode = icon ? (
    isIOS ? (
      <View style={[styles.iosTile, { backgroundColor: iconTint ?? colors.ink }]}>
        <Icon name={icon} size={17} color="#FFFFFF" weight="semibold" />
      </View>
    ) : (
      <Icon name={icon} size={24} color={colors.textSecondary} />
    )
  ) : null;

  const content = (
    <View
      style={[
        styles.row,
        {
          minHeight,
          paddingHorizontal: theme.space.lg,
          paddingVertical: isIOS ? theme.space.sm + 3 : theme.space.sm,
          gap: isIOS ? theme.space.md : theme.space.lg,
        },
      ]}>
      {iconNode}
      <View style={styles.texts}>
        <Text variant="body" tint={destructive ? colors.danger : undefined} numberOfLines={2}>
          {title}
        </Text>
        {subtitle && (
          <Text variant="subheadline" color="textSecondary" numberOfLines={subtitleLines}>
            {subtitle}
          </Text>
        )}
      </View>
      {value && (
        <Text variant={isIOS ? 'body' : 'subheadline'} color="textSecondary" numberOfLines={1} tabular>
          {value}
        </Text>
      )}
      {trailing}
      {checked && <Icon name="check" size={isIOS ? 17 : 24} color={colors.ink} weight="semibold" />}
      {isIOS && navigates && !trailing && (
        <Icon name="chevronRight" size={13} color={colors.textTertiary} weight="semibold" />
      )}
    </View>
  );

  if (!onPress) return content;

  return (
    <Touchable
      onPress={onPress}
      pressedOpacity={1}
      accessibilityRole={checked !== undefined ? 'radio' : 'button'}
      accessibilityState={checked !== undefined ? { checked } : undefined}
      accessibilityHint={accessibilityHint}
      style={(pressed) => isIOS && pressed && { backgroundColor: colors.fillStrong }}>
      {content}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  texts: { flex: 1, gap: 2 },
  iosTile: { width: 30, height: 30, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
});
