import * as WebBrowser from 'expo-web-browser';
import { View } from 'react-native';

import {
  BottomSheet,
  Button,
  Card,
  ListItem,
  ListSection,
  StatusBadge,
  Text,
  Toggle,
  haptics,
  useTheme,
} from '@/design-system';
import {
  areaLabel,
  educationLabel,
  formatLongDate,
  formatPlace,
  formatSalary,
  formatVacancies,
  kindLabel,
  linkKindLabel,
  splitTitle,
} from '@/lib/concursos/format';
import { getRegistrationWindow } from '@/lib/concursos/status';
import type { Concurso } from '@/lib/concursos/types';

import { DeadlineTrack } from './deadline-track';

export type ConcursoSheetProps = {
  /** Keep the last concurso set after closing so the exit animation shows its content. */
  concurso: Concurso | null;
  visible: boolean;
  onClose: () => void;
  following: boolean;
  onToggleFollow: () => void;
  notify: boolean;
  onToggleNotify: (value: boolean) => void;
};

/** Detail of one concurso, shown in a bottom sheet over the list. */
export function ConcursoSheet({
  concurso,
  visible,
  onClose,
  following,
  onToggleFollow,
  notify,
  onToggleNotify,
}: ConcursoSheetProps) {
  const theme = useTheme();
  const isIOS = theme.platform === 'ios';

  if (!concurso) return null;

  const window = getRegistrationWindow(concurso);
  const { organ, notice } = splitTitle(concurso.title);
  const salary = formatSalary(concurso.salary);
  const vacancies = formatVacancies(concurso.vacancies);
  const education = (concurso.education ?? []).map((e) => educationLabel[e]).join(', ');
  const areas = (concurso.areas ?? []).map((a) => areaLabel[a]).join(', ');

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={organ}
      subtitle={notice ?? kindLabel[concurso.kind]}
      detent="large"
      padded={false}
      footer={
        <>
          <Button
            title={linkKindLabel[concurso.linkKind]}
            icon="external"
            iconPosition="trailing"
            size="lg"
            block
            onPress={() => void WebBrowser.openBrowserAsync(concurso.url)}
          />
          <Button
            title={following ? 'Acompanhando' : 'Acompanhar concurso'}
            icon={following ? 'bookmarkFilled' : 'bookmark'}
            variant={following ? 'tonal' : 'outlined'}
            size="lg"
            block
            onPress={() => {
              haptics.success();
              onToggleFollow();
            }}
          />
        </>
      }>
      <View style={{ paddingHorizontal: theme.gutter }}>
        <Card style={{ gap: theme.space.md }}>
          <StatusBadge tone={window.tone} label={window.label} />
          <DeadlineTrack window={window} variant="full" />
        </Card>
      </View>

      <ListSection header="Sobre o concurso">
        <ListItem icon="work" iconTint="#5856D6" title="Tipo" value={kindLabel[concurso.kind]} />
        <ListItem icon="location" iconTint="#FF9500" title="Local" value={formatPlace(concurso)} />
        {vacancies && <ListItem icon="vacancies" iconTint="#34C759" title="Vagas" value={vacancies} />}
        {salary && <ListItem icon="salary" iconTint="#30B0C7" title="Remuneração" subtitle={salary} />}
        {education && <ListItem icon="education" iconTint="#007AFF" title="Escolaridade" subtitle={education} />}
        {areas && <ListItem icon="info" iconTint="#AF52DE" title="Áreas" subtitle={areas} />}
        {concurso.banca && <ListItem icon="document" iconTint="#8E8E93" title="Banca" value={concurso.banca} />}
      </ListSection>

      <ListSection
        header="Notificações"
        footer="Você recebe um aviso quando as inscrições abrirem e 3 dias antes de encerrarem.">
        <ListItem
          icon="bell"
          iconTint="#FF3B30"
          title="Avisar sobre prazos"
          trailing={<Toggle value={notify} onValueChange={onToggleNotify} accessibilityLabel="Avisar sobre prazos" />}
        />
      </ListSection>

      <View style={{ paddingHorizontal: isIOS ? theme.gutter + theme.space.lg : theme.gutter, gap: theme.space.xs }}>
        <Text variant="footnote" color="textSecondary">
          Publicado em {formatLongDate(new Date(`${concurso.published}T12:00:00`))}
          {concurso.gazetteName ? ` no ${concurso.gazetteName}` : ''}.
        </Text>
        <Text variant="footnote" color="textSecondary">
          Informações extraídas automaticamente. Confira sempre o edital oficial.
        </Text>
      </View>
    </BottomSheet>
  );
}
