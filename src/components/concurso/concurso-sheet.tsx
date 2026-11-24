import * as WebBrowser from 'expo-web-browser';
import { createContext, use, useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { usePremiumSheet } from '@/components/premium-sheet';
import {
  BottomSheet,
  Button,
  Card,
  DateField,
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
  parseISODate,
  splitTitle,
} from '@/lib/concursos/format';
import { getRegistrationWindow } from '@/lib/concursos/status';
import type { Concurso } from '@/lib/concursos/types';
import { confirm } from '@/lib/confirm';
import { toISODate } from '@/lib/following/model';
import { useFollowing } from '@/lib/following/store';

import { DeadlineTrack } from './deadline-track';

const Context = createContext<((concurso: Concurso) => void) | null>(null);

/** Opens the detail sheet of a concurso from any screen and records it as viewed. */
export function useOpenConcurso() {
  const open = use(Context);
  if (!open) throw new Error('useOpenConcurso must be used inside <ConcursoDetailProvider>.');
  return open;
}

export function ConcursoDetailProvider({ children }: { children: ReactNode }) {
  const { markViewed } = useFollowing();
  // Keep the last concurso after closing so the exit animation still shows its content.
  const [concurso, setConcurso] = useState<Concurso | null>(null);
  const [visible, setVisible] = useState(false);

  const open = (c: Concurso) => {
    setConcurso(c);
    setVisible(true);
    markViewed(c);
  };

  return (
    <Context value={open}>
      {children}
      {concurso && <ConcursoSheet concurso={concurso} visible={visible} onClose={() => setVisible(false)} />}
    </Context>
  );
}

/** Follows a concurso, or explains the free plan limit. Returns whether it is followed. */
export function useToggleFollow() {
  const following = useFollowing();
  const showPremium = usePremiumSheet();

  return async (concurso: Concurso) => {
    const record = following.get(concurso.id);
    if (!record) {
      if (following.follow(concurso) === 'limit') {
        haptics.warning();
        showPremium('followLimit');
        return false;
      }
      haptics.success();
      return true;
    }
    if (record.registered) {
      const ok = await confirm(
        'Deixar de acompanhar?',
        'Você vai perder a data da prova e os avisos deste concurso.',
        'Deixar de acompanhar'
      );
      if (!ok) return true;
    }
    following.unfollow(concurso.id);
    return false;
  };
}

type ConcursoSheetProps = {
  concurso: Concurso;
  visible: boolean;
  onClose: () => void;
};

function ConcursoSheet({ concurso, visible, onClose }: ConcursoSheetProps) {
  const theme = useTheme();
  const isIOS = theme.platform === 'ios';
  const following = useFollowing();
  const toggleFollow = useToggleFollow();
  const record = following.get(concurso.id);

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
            title={record ? 'Acompanhando' : 'Acompanhar concurso'}
            icon={record ? 'bookmarkFilled' : 'bookmark'}
            variant={record ? 'tonal' : 'outlined'}
            accessibilityHint={record ? 'Toque para deixar de acompanhar' : undefined}
            size="lg"
            block
            onPress={() => void toggleFollow(concurso)}
          />
        </>
      }>
      <View style={{ paddingHorizontal: theme.gutter }}>
        <Card style={{ gap: theme.space.md }}>
          <StatusBadge tone={window.tone} label={window.label} />
          <DeadlineTrack window={window} variant="full" />
        </Card>
      </View>

      {record && (
        <ListSection
          header="Minha inscrição"
          footer={
            record.registered
              ? 'Com a data da prova, os avisos passam a lembrar da prova.'
              : 'Marque quando se inscrever para acompanhar a data da prova.'
          }>
          <ListItem
            icon="check"
            iconTint="#34C759"
            title="Já me inscrevi"
            trailing={
              <Toggle
                value={record.registered}
                onValueChange={(v) => following.setRegistered(concurso.id, v)}
                accessibilityLabel="Já me inscrevi"
              />
            }
          />
          {record.registered && (
            <ListItem
              icon="calendar"
              iconTint="#FF9500"
              title="Data da prova"
              trailing={
                <DateField
                  value={parseISODate(record.examDate)}
                  onChange={(d) => following.setExamDate(concurso.id, toISODate(d))}
                  placeholder="Informar"
                  accessibilityLabel="Data da prova"
                />
              }
            />
          )}
        </ListSection>
      )}

      <ListSection
        header="Avisos"
        footer={
          record?.registered
            ? 'Você recebe um aviso 7 dias e 1 dia antes da prova.'
            : 'Você recebe um aviso quando as inscrições abrirem, 3 dias antes de encerrarem e no último dia.'
        }>
        <ListItem
          icon="bell"
          iconTint="#FF3B30"
          title="Avisar sobre prazos"
          trailing={
            <Toggle
              value={!!record?.alert}
              onValueChange={(v) => {
                if (record) following.setAlert(concurso.id, v);
                else if (v) void toggleFollow(concurso);
              }}
              accessibilityLabel="Avisar sobre prazos"
            />
          }
        />
      </ListSection>

      <ListSection header="Sobre o concurso">
        <ListItem icon="work" iconTint="#5856D6" title="Tipo" value={kindLabel[concurso.kind]} />
        <ListItem icon="location" iconTint="#FF9500" title="Local" value={formatPlace(concurso)} />
        {vacancies && <ListItem icon="vacancies" iconTint="#34C759" title="Vagas" value={vacancies} />}
        {salary && <ListItem icon="salary" iconTint="#30B0C7" title="Remuneração" subtitle={salary} />}
        {education && <ListItem icon="education" iconTint="#007AFF" title="Escolaridade" subtitle={education} />}
        {areas && <ListItem icon="info" iconTint="#AF52DE" title="Áreas" subtitle={areas} />}
        {concurso.banca && <ListItem icon="document" iconTint="#8E8E93" title="Banca" value={concurso.banca} />}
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
