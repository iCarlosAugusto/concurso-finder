import * as Linking from 'expo-linking';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';

import {
  Button,
  Chip,
  ChipGroup,
  ListItem,
  ListSection,
  Text,
  Toggle,
  useTheme,
} from '@/design-system';
import { ALL_STATES } from '@/lib/concursos/filters';
import type { AlertPrefs } from '@/lib/following/model';
import { requestPermission } from '@/lib/following/reminders';
import { useFollowing } from '@/lib/following/store';
import { useAlertProfile } from '@/lib/new-concursos/alert-profile';
import { checkNewConcursos, forgetNewestMatch, type CheckResult } from '@/lib/new-concursos/check';
import { describeStates } from '@/lib/new-concursos/profile';
import { backgroundAvailable, backgroundSupported, runBackgroundCheckNow } from '@/lib/new-concursos/task';

/** Alertas: new concursos by state, plus the deadline reminders for followed concursos. */
export function AlertsScreen() {
  const theme = useTheme();
  const { profile, update } = useAlertProfile();
  const following = useFollowing();
  const [bgAvailable, setBgAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    backgroundAvailable().then((ok) => !cancelled && setBgAvailable(ok));
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleState = (uf: string) =>
    update({
      ...profile,
      states: profile.states.includes(uf) ? profile.states.filter((s) => s !== uf) : [...profile.states, uf].sort(),
    });

  const prefRow = (key: keyof AlertPrefs, title: string) => (
    <ListItem
      title={title}
      trailing={
        <Toggle
          value={following.alertPrefs[key]}
          onValueChange={(v) => following.setAlertPrefs({ ...following.alertPrefs, [key]: v })}
          accessibilityLabel={title}
        />
      }
    />
  );

  const permissionDenied = following.permission === 'denied';

  return (
    <>
      <Stack.Screen options={{ title: 'Alertas', headerLargeTitle: false }} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingTop: theme.space.sm, paddingBottom: theme.space.huge, gap: theme.space.xxl }}>
        {(permissionDenied || !backgroundSupported || bgAvailable === false) && (
          <ListSection
            footer={
              !backgroundSupported
                ? 'Os alertas chegam pelo app no iPhone e no Android.'
                : 'Sem isso, o app não consegue avisar enquanto está fechado.'
            }>
            {permissionDenied && (
              <ListItem
                icon="warning"
                iconTint="#FF9500"
                title="Notificações desligadas"
                subtitle="Ative nos ajustes do aparelho"
                navigates
                onPress={() => void Linking.openSettings()}
              />
            )}
            {backgroundSupported && bgAvailable === false && (
              <ListItem
                icon="warning"
                iconTint="#FF9500"
                title="Atualização em segundo plano desligada"
                subtitle="Ative nos ajustes ou saia do modo de economia de bateria"
                navigates
                onPress={() => void Linking.openSettings()}
              />
            )}
            {!backgroundSupported && <ListItem icon="info" iconTint="#8E8E93" title="Alertas indisponíveis no navegador" />}
          </ListSection>
        )}

        <ListSection
          header="Novos concursos"
          footer="O app confere a lista quando você o abre e em segundo plano, nos horários que o sistema permite, e avisa quando sai um concurso com inscrições abertas ou ainda por abrir. Não encerre o app na lista de recentes, para ele continuar conferindo.">
          <ListItem
            icon="bellActive"
            iconTint="#FF3B30"
            title="Avisar sobre novos concursos"
            trailing={
              <Toggle
                value={profile.enabled}
                onValueChange={(enabled) => update({ ...profile, enabled })}
                accessibilityLabel="Avisar sobre novos concursos"
              />
            }
          />
        </ListSection>

        {profile.enabled && (
          <View style={{ paddingHorizontal: theme.gutter, gap: theme.space.md }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Text variant={theme.platform === 'ios' ? 'headline' : 'label'} color={theme.platform === 'ios' ? 'text' : 'ink'} accessibilityRole="header">
                Estados
              </Text>
              <Text variant="subheadline" color="ink" weight="semibold">
                {describeStates(profile.states)}
              </Text>
            </View>
            <ChipGroup>
              {ALL_STATES.map((uf) => (
                <Chip key={uf} variant="tile" label={uf} selected={profile.states.includes(uf)} onPress={() => toggleState(uf)} />
              ))}
            </ChipGroup>
            <Text variant="footnote" color="textSecondary">
              Sem estado marcado, você recebe avisos do país inteiro. Concursos nacionais avisam em qualquer estado.
            </Text>
          </View>
        )}

        <ListSection header="Prazos dos concursos acompanhados" footer="Os avisos de prazo chegam às 9h.">
          {prefRow('opening', 'Quando as inscrições abrirem')}
          {prefRow('threeDaysLeft', '3 dias antes de encerrar')}
          {prefRow('lastDay', 'No último dia')}
          {prefRow('exam', '7 dias e 1 dia antes da prova')}
        </ListSection>

        {__DEV__ && profile.enabled && <DevTools />}
      </ScrollView>
    </>
  );
}

/** Development only: run the check on demand and fake a new concurso. */
function DevTools() {
  const theme = useTheme();
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<string | null>(null);

  const run = async (label: string, fn: () => Promise<string>) => {
    setBusy(true);
    try {
      setLog(`${label}: ${await fn()}`);
    } catch (e) {
      setLog(`${label}: erro (${e instanceof Error ? e.message : String(e)})`);
    } finally {
      setBusy(false);
    }
  };

  const describe = (r: CheckResult) =>
    r.status === 'disabled'
      ? 'alertas desligados'
      : r.status === 'seeded'
        ? `primeira verificação, ${r.total} concursos marcados como vistos`
        : `${r.fresh} novos no feed, ${r.matches.length} no seu perfil${r.notified ? ', notificação enviada' : r.matches.length ? ', sem notificação (sem permissão ou no navegador)' : ''}`;

  return (
    <View style={{ paddingHorizontal: theme.gutter, gap: theme.space.sm }}>
      <Text variant="headline" accessibilityRole="header">
        Testes (só em desenvolvimento)
      </Text>
      <Button
        title="Simular concurso novo"
        variant="tonal"
        block
        loading={busy}
        onPress={() =>
          void run('Simular', async () => {
            await requestPermission();
            const target = await forgetNewestMatch();
            if (!target) return 'nenhum concurso aberto no seu perfil';
            return describe(await checkNewConcursos());
          })
        }
      />
      <Button
        title="Verificar agora"
        variant="outlined"
        block
        disabled={busy}
        onPress={() => void run('Verificar', async () => describe(await checkNewConcursos()))}
      />
      {backgroundSupported && (
        <Button
          title="Rodar a tarefa em segundo plano"
          variant="outlined"
          block
          disabled={busy}
          onPress={() =>
            void run('Tarefa', async () => ((await runBackgroundCheckNow()) ? 'disparada pelo sistema' : 'o sistema não disparou'))
          }
        />
      )}
      {log && (
        <Text variant="footnote" color="textSecondary">
          {log}
        </Text>
      )}
    </View>
  );
}
