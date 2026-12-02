import { Stack, router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { SourcesSheet } from '@/components/concurso/sources-sheet';
import { useOpenConcurso } from '@/components/concurso/use-concurso-actions';
import { FollowRow } from '@/components/following/follow-row';
import {
  AlertsSheet,
  NextDeadlineCard,
  PlanCard,
  RecentlyViewed,
} from '@/components/following/following-cards';
import { usePremiumSheet } from '@/components/premium-sheet';
import { EmptyState, IconButton, ListSection, SegmentedControl, Text, Touchable, useTheme } from '@/design-system';
import { GOVERNMENT_DISCLAIMER } from '@/lib/concursos/sources';
import { groupFollows, type FollowItem } from '@/lib/following/model';
import { useFollowing, useRecentlyViewed } from '@/lib/following/store';
import { PLAN } from '@/lib/plan';

type Tab = 'active' | 'ended';

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

export default function AcompanhandoScreen() {
  const theme = useTheme();
  const following = useFollowing();
  const openConcurso = useOpenConcurso();
  const showPremium = usePremiumSheet();
  const recent = useRecentlyViewed();
  const [tab, setTab] = useState<Tab>('active');
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [sourcesOpen, setSourcesOpen] = useState(false);

  const today = new Date();
  const groups = groupFollows(following.follows, today);
  const alertCount = following.follows.filter((f) => f.alert).length;
  const total = following.follows.length;

  const section = (title: string, items: FollowItem[]) =>
    items.length > 0 && (
      <ListSection header={title}>
        {items.map((item) => (
          <FollowRow
            key={item.record.concurso.id}
            item={item}
            onPress={() => openConcurso(item.record.concurso)}
            onToggleAlert={() => following.setAlert(item.record.concurso.id, !item.record.alert)}
          />
        ))}
      </ListSection>
    );

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Acompanhando',
          headerRight: () => (
            <IconButton
              icon={alertCount > 0 ? 'bellActive' : 'bell'}
              color={theme.colors.ink}
              accessibilityLabel="Configurar avisos"
              onPress={() => setAlertsOpen(true)}
            />
          ),
        }}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingBottom: theme.space.huge, gap: theme.space.xxl }}>
        <Text variant="subheadline" color="textSecondary" tabular style={{ paddingHorizontal: theme.gutter }}>
          {total === 0
            ? 'Nenhum concurso acompanhado'
            : `${plural(total, 'concurso', 'concursos')} e ${plural(alertCount, 'alerta ligado', 'alertas ligados')}`}
        </Text>

        {total === 0 ? (
          <EmptyState
            icon="bookmark"
            title="Acompanhe seus concursos"
            message="Toque no marcador de um concurso para ver seus prazos aqui e receber avisos."
            actionLabel="Ver concursos"
            onAction={() => router.navigate('/')}
          />
        ) : (
          <>
            {groups.next && (
              <View style={{ paddingHorizontal: theme.gutter }}>
                <NextDeadlineCard item={groups.next} onOpen={() => openConcurso(groups.next!.record.concurso)} />
              </View>
            )}

            <View style={{ paddingHorizontal: theme.gutter }}>
              <SegmentedControl
                accessibilityLabel="Mostrar concursos"
                options={[
                  { value: 'active', label: `Ativos (${groups.active.length})` },
                  { value: 'ended', label: `Encerrados (${groups.ended.length})` },
                ]}
                value={tab}
                onChange={setTab}
              />
            </View>

            {tab === 'active' ? (
              groups.active.length > 0 ? (
                <View style={{ gap: theme.space.xxl }}>
                  {section('Encerram esta semana', groups.thisWeek)}
                  {section('Próximas provas', groups.exams)}
                  {section('Mais adiante', groups.later)}
                </View>
              ) : (
                <EmptyState
                  icon="calendar"
                  title="Nenhum prazo em aberto"
                  message="Os concursos que você acompanha já encerraram. Veja a lista para acompanhar outros."
                  actionLabel="Ver concursos"
                  onAction={() => router.navigate('/')}
                />
              )
            ) : groups.ended.length > 0 ? (
              section('Encerrados', groups.ended)
            ) : (
              <EmptyState
                icon="empty"
                title="Nada encerrado por aqui"
                message="Concursos com inscrições encerradas ou prova realizada aparecem aqui."
              />
            )}
          </>
        )}

        {!PLAN.isPremium && (
          <View style={{ paddingHorizontal: theme.gutter }}>
            <PlanCard used={total} onLearnMore={() => showPremium('info')} />
          </View>
        )}

        {recent.length > 0 && <RecentlyViewed items={recent} onOpen={openConcurso} />}

        {(total > 0 || recent.length > 0) && (
          <Touchable
            onPress={() => setSourcesOpen(true)}
            accessibilityRole="button"
            style={{ paddingHorizontal: theme.gutter }}>
            <Text variant="footnote" color="textTertiary" align="center">
              {GOVERNMENT_DISCLAIMER}{' '}
              <Text variant="footnote" color="ink">
                Ver fontes oficiais (.gov.br)
              </Text>
            </Text>
          </Touchable>
        )}
      </ScrollView>

      <AlertsSheet
        visible={alertsOpen}
        onClose={() => setAlertsOpen(false)}
        prefs={following.alertPrefs}
        onChange={following.setAlertPrefs}
        permission={following.permission}
      />

      <SourcesSheet visible={sourcesOpen} onClose={() => setSourcesOpen(false)} />
    </>
  );
}
