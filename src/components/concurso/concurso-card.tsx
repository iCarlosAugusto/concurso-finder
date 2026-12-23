import { StyleSheet, View } from 'react-native';

import { Card, Icon, IconButton, StatusBadge, Text, useTheme, type IconName } from '@/design-system';
import {
  formatPlace,
  formatSalary,
  formatVacancies,
  kindLabel,
  splitTitle,
} from '@/lib/concursos/format';
import { officialSourceOf } from '@/lib/concursos/sources';
import { getRegistrationWindow } from '@/lib/concursos/status';
import type { Concurso } from '@/lib/concursos/types';

import { DeadlineTrack } from './deadline-track';

export type ConcursoCardProps = {
  concurso: Concurso;
  following: boolean;
  onToggleFollow: () => void;
  onPress: () => void;
  today?: Date;
};

/**
 * One concurso in a list. Reading order: status, organ, notice, facts, registration window, source.
 * The follow button is the only secondary action on the card.
 */
export function ConcursoCard({ concurso, following, onToggleFollow, onPress, today }: ConcursoCardProps) {
  const theme = useTheme();
  const window = getRegistrationWindow(concurso, today);
  const { organ, notice } = splitTitle(concurso.title);
  const salary = formatSalary(concurso.salary);
  const vacancies = formatVacancies(concurso.vacancies);
  const source = officialSourceOf(concurso);

  return (
    <Card onPress={onPress} accessibilityLabel={`${organ}. ${notice ?? ''}. ${window.label}. Fonte: ${source.name}`}>
      <View style={styles.top}>
        <StatusBadge tone={window.tone} label={window.label} size="sm" />
        <IconButton
          icon="bookmark"
          selectedIcon="bookmarkFilled"
          selected={following}
          onPress={onToggleFollow}
          accessibilityLabel={following ? 'Deixar de acompanhar' : 'Acompanhar concurso'}
          style={styles.follow}
        />
      </View>

      <View style={{ gap: theme.space.xxs }}>
        <Text variant="headline" numberOfLines={2}>
          {organ}
        </Text>
        <Text variant="subheadline" color="textSecondary" numberOfLines={1}>
          {notice ?? kindLabel[concurso.kind]}
        </Text>
      </View>

      <View style={[styles.facts, { gap: theme.space.md }]}>
        <Fact icon="location" text={formatPlace(concurso)} />
        {vacancies && <Fact icon="vacancies" text={vacancies} />}
        {salary && <Fact icon="salary" text={salary} />}
      </View>

      <DeadlineTrack window={window} />

      <Text variant="caption" color="textSecondary" numberOfLines={1}>
        Fonte: {source.host}
      </Text>
    </Card>
  );
}

function Fact({ icon, text }: { icon: IconName; text: string }) {
  const theme = useTheme();
  return (
    <View style={styles.fact}>
      <Icon name={icon} size={theme.platform === 'ios' ? 13 : 16} color={theme.colors.textSecondary} />
      <Text variant="footnote" color="textSecondary" tabular numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  follow: { marginRight: -8, marginVertical: -8 },
  facts: { flexDirection: 'row', flexWrap: 'wrap' },
  fact: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 },
});
