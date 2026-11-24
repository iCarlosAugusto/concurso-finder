import * as Linking from 'expo-linking';
import { ScrollView, StyleSheet, View } from 'react-native';

import { DeadlineTrack } from '@/components/concurso/deadline-track';
import {
  BottomSheet,
  Button,
  Card,
  Icon,
  ListItem,
  ListSection,
  Text,
  Toggle,
  useTheme,
} from '@/design-system';
import { splitTitle } from '@/lib/concursos/format';
import { getRegistrationWindow } from '@/lib/concursos/status';
import type { Concurso } from '@/lib/concursos/types';
import type { AlertPrefs, FollowItem, ViewRecord } from '@/lib/following/model';
import type { PermissionState } from '@/lib/following/reminders';
import { PLAN } from '@/lib/plan';

import { toneColors } from './follow-row';

/** The single closest deadline, tinted with its status color. */
export function NextDeadlineCard({ item, onOpen }: { item: FollowItem; onOpen: () => void }) {
  const theme = useTheme();
  const c = toneColors(theme, item.tone);
  const { organ } = splitTitle(item.record.concurso.title);
  const showTrack = !item.record.registered && item.window.ends;

  return (
    <Card style={{ backgroundColor: c.bg, gap: theme.space.md, padding: theme.space.xl }}>
      <View style={styles.eyebrow}>
        <Icon name="clock" size={16} color={c.fg} weight="semibold" />
        <Text variant="footnote" tint={c.fg} weight="semibold">
          Próximo prazo
        </Text>
      </View>
      <View style={{ gap: theme.space.xxs }}>
        <Text variant="title2" numberOfLines={3}>
          {organ}
        </Text>
        <Text variant="subheadline" tint={c.fg} weight="semibold">
          {item.statusLine}
          {item.dateLine ? (
            <Text variant="subheadline" color="textSecondary">
              {`. ${item.dateLine}`}
            </Text>
          ) : null}
        </Text>
      </View>
      {showTrack && <DeadlineTrack window={item.window} />}
      <Button title="Ver detalhes" onPress={onOpen} />
    </Card>
  );
}

/** Free plan usage. Turns amber when the follow limit is reached. */
export function PlanCard({ used, onLearnMore }: { used: number; onLearnMore: () => void }) {
  const theme = useTheme();
  const limit = PLAN.freeFollowLimit;
  const full = used >= limit;
  const fill = full ? theme.colors.status.closing.solid : theme.colors.ink;

  return (
    <Card style={{ gap: theme.space.md }}>
      <View style={styles.between}>
        <Text variant="headline">Plano grátis</Text>
        <Text variant="subheadline" color="textSecondary" tabular>
          {Math.min(used, limit)} de {limit}
        </Text>
      </View>
      <View
        accessibilityRole="progressbar"
        accessibilityLabel={`${used} de ${limit} concursos acompanhados`}
        style={[styles.bar, { backgroundColor: theme.colors.fill }]}>
        <View style={[styles.barFill, { width: `${Math.min(used / limit, 1) * 100}%`, backgroundColor: fill }]} />
      </View>
      <View style={styles.between}>
        <Text variant="subheadline" color="textSecondary" style={styles.flex}>
          {full
            ? `Você chegou ao limite. No ${PLAN.premiumName} você acompanha quantos quiser.`
            : `No ${PLAN.premiumName} você acompanha quantos quiser.`}
        </Text>
        <Button title="Saiba mais" variant="plain" size="sm" onPress={onLearnMore} />
      </View>
    </Card>
  );
}

/** Horizontal strip of concursos opened recently. */
export function RecentlyViewed({
  items,
  onOpen,
}: {
  items: ViewRecord[];
  onOpen: (concurso: Concurso) => void;
}) {
  const theme = useTheme();
  return (
    <View style={{ gap: theme.space.md }}>
      <Text
        variant="title3"
        accessibilityRole="header"
        style={{ paddingHorizontal: theme.gutter }}>
        Vistos recentemente
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: theme.gutter, gap: theme.space.md }}>
        {items.map(({ concurso }) => {
          const w = getRegistrationWindow(concurso);
          const { organ, notice } = splitTitle(concurso.title);
          return (
            <Card
              key={concurso.id}
              onPress={() => onOpen(concurso)}
              accessibilityLabel={`${organ}. ${w.label}`}
              style={[styles.recent, { gap: theme.space.xs }]}>
              <Text variant="footnote" weight="semibold" tint={theme.colors.status[w.tone].fg}>
                {w.label}
              </Text>
              <Text variant="headline" numberOfLines={2}>
                {organ}
              </Text>
              {notice && (
                <Text variant="subheadline" color="textSecondary" numberOfLines={1}>
                  {notice}
                </Text>
              )}
            </Card>
          );
        })}
      </ScrollView>
      {!PLAN.isPremium && (
        <Text variant="footnote" color="textSecondary" style={{ paddingHorizontal: theme.gutter }}>
          No plano grátis, o histórico guarda os últimos {PLAN.freeHistoryDays} dias.
        </Text>
      )}
    </View>
  );
}

export type AlertsSheetProps = {
  visible: boolean;
  onClose: () => void;
  prefs: AlertPrefs;
  onChange: (prefs: AlertPrefs) => void;
  permission: PermissionState;
};

/** Which reminders the app sends, for every concurso with alerts on. */
export function AlertsSheet({ visible, onClose, prefs, onChange, permission }: AlertsSheetProps) {
  const row = (key: keyof AlertPrefs, title: string) => (
    <ListItem
      title={title}
      trailing={
        <Toggle value={prefs[key]} onValueChange={(v) => onChange({ ...prefs, [key]: v })} accessibilityLabel={title} />
      }
    />
  );

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Avisos" subtitle="Valem para os concursos com o sino ligado" padded={false}>
      {permission === 'denied' && (
        <ListSection footer="Sem permissão, o app não consegue enviar os avisos.">
          <ListItem
            icon="warning"
            iconTint="#FF9500"
            title="Notificações desligadas"
            subtitle="Ative nos ajustes do aparelho"
            navigates
            onPress={() => void Linking.openSettings()}
          />
        </ListSection>
      )}
      {permission === 'unsupported' && (
        <ListSection footer="Os avisos chegam pelo app no iPhone e no Android.">
          <ListItem icon="info" iconTint="#8E8E93" title="Avisos indisponíveis no navegador" />
        </ListSection>
      )}
      <ListSection header="Inscrições" footer="Os avisos chegam às 9h.">
        {row('opening', 'Quando as inscrições abrirem')}
        {row('threeDaysLeft', '3 dias antes de encerrar')}
        {row('lastDay', 'No último dia')}
      </ListSection>
      <ListSection header="Provas" footer="Para concursos em que você marcou que se inscreveu.">
        {row('exam', '7 dias e 1 dia antes da prova')}
      </ListSection>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  eyebrow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  flex: { flex: 1 },
  bar: { height: 6, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3 },
  recent: { width: 240 },
});
