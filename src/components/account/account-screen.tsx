import { Stack, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { ScrollView, StyleSheet, View } from 'react-native';

import { usePremiumSheet } from '@/components/premium-sheet';
import {
  Button,
  Card,
  Icon,
  ListItem,
  ListSection,
  Text,
  useTheme,
  type IconName,
} from '@/design-system';
import { accountLinks, rateApp, sendFeedback, shareApp } from '@/lib/account';
import { APP_VERSION } from '@/lib/app-info';
import { GOVERNMENT_DISCLAIMER, OFFICIAL_SOURCES } from '@/lib/concursos/sources';
import { useAlertProfile } from '@/lib/new-concursos/alert-profile';
import { describeStates } from '@/lib/new-concursos/profile';
import { PLAN } from '@/lib/plan';

/** The Conta tab: Premium, links about the app, data sources and version. */
export function AccountScreen() {
  const theme = useTheme();
  const isIOS = theme.platform === 'ios';
  const showPremium = usePremiumSheet();
  const router = useRouter();
  const { profile } = useAlertProfile();

  /** Outbound rows: hidden in production when their link is missing, flagged in development. */
  const linkRow = (available: boolean, row: { title: string; icon: IconName; tint: string; trailing: IconName; onPress: () => void }) => {
    if (!available && !__DEV__) return null;
    return (
      <ListItem
        key={row.title}
        icon={row.icon}
        iconTint={row.tint}
        title={row.title}
        subtitle={available ? undefined : 'Falta configurar em src/lib/app-info.ts'}
        trailing={<Icon name={row.trailing} size={isIOS ? 17 : 20} color={theme.colors.textTertiary} weight="semibold" />}
        onPress={available ? row.onPress : undefined}
      />
    );
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Conta' }} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingTop: theme.space.sm, paddingBottom: theme.space.huge, gap: theme.space.xxl }}>
        {!PLAN.isPremium && (
          <View style={{ paddingHorizontal: theme.gutter }}>
            <Card style={{ backgroundColor: theme.colors.inkContainer, gap: theme.space.md, padding: theme.space.xl }}>
              <View style={styles.row}>
                <Icon name="sparkle" size={18} color={theme.colors.onInkContainer} weight="semibold" />
                <Text variant="headline" tint={theme.colors.onInkContainer}>
                  {PLAN.premiumName}
                </Text>
              </View>
              <Text variant="subheadline" tint={theme.colors.onInkContainer}>
                Alertas ilimitados, acompanhamento sem limite e histórico completo.
              </Text>
              <Button title={`Ver o ${PLAN.premiumName}`} onPress={() => showPremium('info')} />
            </Card>
          </View>
        )}

        <ListSection header="Preferências">
          <ListItem
            icon="bell"
            iconTint="#FF3B30"
            title="Alertas"
            value={profile.enabled ? describeStates(profile.states) : 'Prazos'}
            navigates
            onPress={() => router.push('/alertas')}
          />
        </ListSection>

        <ListSection header="Sobre">
          {[
            linkRow(true, {
              title: 'Indicar o app a um amigo',
              icon: 'invite',
              tint: '#34C759',
              trailing: 'share',
              onPress: () => void shareApp(),
            }),
            linkRow(accountLinks.feedback, {
              title: 'Enviar sugestão ou problema',
              icon: 'feedback',
              tint: '#007AFF',
              trailing: 'outbound',
              onPress: () => void sendFeedback(),
            }),
            linkRow(accountLinks.rate, {
              title: 'Avaliar o app',
              icon: 'star',
              tint: '#FF9500',
              trailing: 'outbound',
              onPress: () => void rateApp(),
            }),
          ].filter(Boolean)}
        </ListSection>

        <ListSection header="Fontes oficiais" footer={GOVERNMENT_DISCLAIMER}>
          {OFFICIAL_SOURCES.map((source) => (
            <ListItem
              key={source.url}
              icon="document"
              iconTint="#8E8E93"
              title={source.name}
              subtitle={source.description}
              accessibilityHint="Abre a fonte oficial no navegador"
              trailing={<Icon name="outbound" size={isIOS ? 17 : 20} color={theme.colors.textTertiary} weight="semibold" />}
              onPress={() => void WebBrowser.openBrowserAsync(source.url)}
            />
          ))}
        </ListSection>

        <ListSection header="Legal">
          <ListItem
            icon="privacy"
            iconTint="#8E8E93"
            title="Política de privacidade"
            navigates
            onPress={() => router.push('/privacidade')}
          />
          <ListItem
            icon="terms"
            iconTint="#8E8E93"
            title="Termos de uso"
            navigates
            onPress={() => router.push('/termos')}
          />
        </ListSection>

        <View style={{ paddingHorizontal: theme.gutter, gap: theme.space.lg }}>
          <Text variant="footnote" color="textTertiary" align="center" tabular>
            Versão {APP_VERSION}
          </Text>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
