import { Stack, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, View } from 'react-native';

import {
  Button,
  Card,
  DateField,
  EmptyState,
  Icon,
  IconButton,
  ListItem,
  ListSection,
  StatusBadge,
  Text,
  Toggle,
  haptics,
  useTheme,
} from '@/design-system';
import { addToCalendar } from '@/lib/concursos/calendar';
import { calendarEventsFor } from '@/lib/concursos/calendar-events';
import {
  areaLabel,
  educationLabel,
  formatLongDate,
  formatPlace,
  formatSalary,
  formatVacancies,
  kindLabel,
  parseISODate,
  splitTitle,
} from '@/lib/concursos/format';
import { shareConcurso } from '@/lib/concursos/share';
import {
  GOVERNMENT_DISCLAIMER,
  actionLabelFor,
  normalizeSourceUrl,
  officialSourceOf,
} from '@/lib/concursos/sources';
import { getRegistrationWindow } from '@/lib/concursos/status';
import type { Concurso } from '@/lib/concursos/types';
import { formatWeekdayDate, toISODate } from '@/lib/following/model';
import { useFollowing } from '@/lib/following/store';

import { DeadlineTrack } from './deadline-track';
import { SourcesSheet } from './sources-sheet';
import { useConcurso, useToggleFollow } from './use-concurso-actions';

/** Detail screen of one concurso, pushed on the stack of the current tab. */
export function ConcursoDetailScreen({ id }: { id: string | undefined }) {
  const theme = useTheme();
  const router = useRouter();
  const { concurso, loading } = useConcurso(id);

  if (!concurso) {
    return (
      <>
        <Stack.Screen options={{ title: '', headerLargeTitle: false }} />
        {loading ? (
          <ActivityIndicator style={{ marginTop: theme.space.huge }} color={theme.colors.ink} />
        ) : (
          <EmptyState
            icon="warning"
            title="Concurso não encontrado"
            message="Ele pode ter saído da lista de concursos publicados."
            actionLabel="Voltar"
            onAction={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          />
        )}
      </>
    );
  }

  return <ConcursoDetail concurso={concurso} />;
}

function ConcursoDetail({ concurso }: { concurso: Concurso }) {
  const theme = useTheme();
  const isIOS = theme.platform === 'ios';
  const following = useFollowing();
  const toggleFollow = useToggleFollow();
  const record = following.get(concurso.id);
  const [sourcesOpen, setSourcesOpen] = useState(false);

  const window = getRegistrationWindow(concurso);
  const { organ, notice } = splitTitle(concurso.title);
  const salary = formatSalary(concurso.salary);
  const vacancies = formatVacancies(concurso.vacancies);
  const education = (concurso.education ?? []).map((e) => educationLabel[e]).join(', ');
  const areas = (concurso.areas ?? []).map((a) => areaLabel[a]).join(', ');
  const calendarEvents = calendarEventsFor(concurso, record);
  const source = officialSourceOf(concurso);
  const primaryUrl = normalizeSourceUrl(concurso.url);
  const primaryActionLabel = actionLabelFor(concurso);

  return (
    <>
      <Stack.Screen
        options={{
          title: kindLabel[concurso.kind],
          headerLargeTitle: false,
          headerRight: () => (
            <IconButton
              icon="share"
              color={theme.colors.ink}
              accessibilityLabel="Compartilhar concurso"
              onPress={() => void shareConcurso(concurso)}
            />
          ),
        }}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingTop: theme.space.sm, paddingBottom: theme.space.huge, gap: theme.space.xxl }}>
        <View style={{ paddingHorizontal: theme.gutter, gap: theme.space.lg }}>
          <View style={{ gap: theme.space.xs }}>
            <Text variant="title1" accessibilityRole="header">
              {organ}
            </Text>
            <Text variant="callout" color="textSecondary">
              {[notice, formatPlace(concurso)].filter(Boolean).join(', ')}
            </Text>
          </View>

          <Card style={{ gap: theme.space.md }}>
            <StatusBadge tone={window.tone} label={window.label} />
            <DeadlineTrack window={window} variant="full" />
          </Card>

          <View style={{ gap: theme.space.sm }}>
            <Button
              title={primaryActionLabel}
              icon="external"
              iconPosition="trailing"
              size="lg"
              block
              onPress={() => void WebBrowser.openBrowserAsync(primaryUrl)}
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
          </View>
        </View>

        <ListSection
          header="Fonte da publicação e links oficiais"
          footer={`Publicado em ${formatLongDate(new Date(`${concurso.published}T12:00:00`))}. Informações extraídas automaticamente de publicação pública; confira sempre o edital original.\n\n${GOVERNMENT_DISCLAIMER}`}>
          <ListItem
            icon="document"
            iconTint={source.isGovDomain ? '#007AFF' : '#8E8E93'}
            title={source.name}
            subtitle={source.url}
            subtitleLines={2}
            accessibilityHint="Abre a publicação original no navegador"
            trailing={<Icon name="outbound" size={isIOS ? 17 : 20} color={theme.colors.textTertiary} weight="semibold" />}
            onPress={() => void WebBrowser.openBrowserAsync(source.url)}
          />
          {source.url !== primaryUrl && (
            <ListItem
              icon="external"
              iconTint="#8E8E93"
              title={primaryActionLabel}
              subtitle={primaryUrl}
              subtitleLines={2}
              accessibilityHint="Abre a página externa no navegador"
              trailing={<Icon name="outbound" size={isIOS ? 17 : 20} color={theme.colors.textTertiary} weight="semibold" />}
              onPress={() => void WebBrowser.openBrowserAsync(primaryUrl)}
            />
          )}
          <ListItem
            icon="info"
            iconTint="#007AFF"
            title="Fontes governamentais oficiais (.gov.br)"
            subtitle="https://www.in.gov.br/leiturajornal • https://inlabs.in.gov.br"
            subtitleLines={2}
            navigates
            accessibilityHint="Mostra todas as fontes oficiais utilizadas pelo aplicativo"
            onPress={() => setSourcesOpen(true)}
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
              ? record.examDate
                ? 'Você recebe um aviso 7 dias e 1 dia antes da prova, às 9h.'
                : 'Informe a data da prova para receber um aviso 7 dias e 1 dia antes.'
              : !window.starts && !window.ends
                ? 'A publicação não trouxe as datas de inscrição, então não há como avisar sobre o prazo. Confira no edital.'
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

        {calendarEvents.length > 0 && (
          <ListSection
            header="Calendário"
            footer="Abre o calendário do aparelho com o evento preenchido e um lembrete na véspera, às 9h.">
            {calendarEvents.map((event) => (
              <ListItem
                key={event.kind}
                icon="calendarAdd"
                iconTint="#FF3B30"
                title={event.label}
                subtitle={formatWeekdayDate(event.date)}
                accessibilityHint="Adiciona ao calendário do aparelho"
                trailing={<Icon name="add" size={isIOS ? 20 : 24} color={theme.colors.ink} weight="semibold" />}
                onPress={() =>
                  void addToCalendar(event).then((r) => {
                    if (r === 'saved') haptics.success();
                  })
                }
              />
            ))}
          </ListSection>
        )}
      </ScrollView>

      <SourcesSheet visible={sourcesOpen} onClose={() => setSourcesOpen(false)} />
    </>
  );
}
