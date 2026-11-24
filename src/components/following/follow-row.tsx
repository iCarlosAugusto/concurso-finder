import { StyleSheet, View } from 'react-native';

import { IconButton, Text, Touchable, useTheme, type Theme } from '@/design-system';
import { splitTitle } from '@/lib/concursos/format';
import type { FollowItem } from '@/lib/following/model';

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** Colors for a follow item's tone. `ink` marks "registered, waiting for the exam date". */
export function toneColors(theme: Theme, tone: FollowItem['tone']) {
  if (tone === 'ink') return { fg: theme.colors.ink, bg: theme.colors.inkContainer };
  const c = theme.colors.status[tone];
  return { fg: c.fg, bg: c.bg };
}

/** The date that matters, as a calendar tile. A question mark when the date is unknown. */
export function DateTile({ item }: { item: FollowItem }) {
  const theme = useTheme();
  const c = toneColors(theme, item.tone);
  const date = item.keyDate;
  return (
    <View style={[styles.tile, { backgroundColor: c.bg, borderRadius: theme.radius.md }]}>
      {date ? (
        <>
          <Text variant="title3" tint={c.fg} weight="bold" tabular style={styles.tileDay}>
            {date.getDate()}
          </Text>
          <Text variant="caption" tint={c.fg} weight="semibold">
            {MONTHS[date.getMonth()]}
          </Text>
        </>
      ) : (
        <Text variant="title3" tint={c.fg} weight="bold">
          ?
        </Text>
      )}
    </View>
  );
}

export type FollowRowProps = {
  item: FollowItem;
  onPress: () => void;
  onToggleAlert: () => void;
};

export function FollowRow({ item, onPress, onToggleAlert }: FollowRowProps) {
  const theme = useTheme();
  const { organ, notice } = splitTitle(item.record.concurso.title);
  const c = toneColors(theme, item.tone);
  const alertOn = item.record.alert;

  return (
    <Touchable
      onPress={onPress}
      pressedOpacity={1}
      accessibilityRole="button"
      accessibilityLabel={`${organ}. ${item.statusLine}`}
      style={(pressed) => theme.platform === 'ios' && pressed && { backgroundColor: theme.colors.fillStrong }}>
      <View style={[styles.row, { padding: theme.space.lg, gap: theme.space.md }]}>
        <DateTile item={item} />
        <View style={styles.texts}>
          <Text variant="headline" numberOfLines={2}>
            {organ}
          </Text>
          {notice && (
            <Text variant="subheadline" color="textSecondary" numberOfLines={1}>
              {notice}
            </Text>
          )}
          <Text
            variant="footnote"
            weight="semibold"
            tint={item.tone === 'closed' || item.tone === 'unknown' ? theme.colors.textSecondary : c.fg}>
            {item.statusLine}
          </Text>
        </View>
        <IconButton
          icon="bell"
          selectedIcon="bellActive"
          variant={alertOn ? 'filled' : 'tonal'}
          selected={alertOn}
          onPress={onToggleAlert}
          accessibilityLabel={alertOn ? 'Desligar avisos deste concurso' : 'Ligar avisos deste concurso'}
        />
      </View>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  texts: { flex: 1, gap: 2 },
  tile: { width: 52, height: 56, alignItems: 'center', justifyContent: 'center' },
  tileDay: { lineHeight: 24 },
});
