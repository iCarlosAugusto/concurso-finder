import * as WebBrowser from 'expo-web-browser';
import { StyleSheet, View } from 'react-native';

import { BottomSheet, Button, Card, Icon, ListItem, ListSection, Text, useTheme } from '@/design-system';
import {
  BANCA_SOURCES,
  GAZETTE_SOURCES,
  GOV_SOURCES,
  GOVERNMENT_DISCLAIMER,
  type OfficialSource,
} from '@/lib/concursos/sources';

/**
 * Reusable grouped list of the government (.gov.br) portals, public municipal gazette
 * repositories and exam boards the data comes from, displaying full clickable URLs and the non-affiliation disclaimer.
 */
export function OfficialSourcesSections() {
  const theme = useTheme();
  const isIOS = theme.platform === 'ios';

  const renderSource = (source: OfficialSource) => (
    <ListItem
      key={source.url}
      icon="document"
      iconTint={source.kind === 'gov' ? '#007AFF' : '#8E8E93'}
      title={source.name}
      subtitle={`${source.url}\n${source.description}`}
      subtitleLines={3}
      accessibilityHint="Abre a fonte no navegador"
      trailing={<Icon name="outbound" size={isIOS ? 17 : 20} color={theme.colors.textTertiary} weight="semibold" />}
      onPress={() => void WebBrowser.openBrowserAsync(source.url)}
    />
  );

  return (
    <>
      <ListSection
        header="Fontes governamentais oficiais (.gov.br)"
        footer="Toque em qualquer fonte para abri-la no navegador. Cada concurso do app também mostra o link da publicação ou página de onde foi extraído.">
        {GOV_SOURCES.map(renderSource)}
      </ListSection>

      <ListSection header="Repositórios públicos de diários municipais">
        {GAZETTE_SOURCES.map(renderSource)}
      </ListSection>

      <ListSection header="Bancas organizadoras" footer={GOVERNMENT_DISCLAIMER}>
        {BANCA_SOURCES.map(renderSource)}
      </ListSection>
    </>
  );
}

/** Modal sheet reachable in one tap from the main list and detail screens. */
export function SourcesSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const theme = useTheme();

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Fontes oficiais e aviso"
      padded={false}
      detent="large"
      footer={<Button title="Fechar" variant="tonal" size="lg" block onPress={onClose} />}>
      <View style={{ gap: theme.space.xl }}>
        <View style={{ paddingHorizontal: theme.gutter }}>
          <Card style={[styles.notice, { backgroundColor: theme.colors.fill, gap: theme.space.md }]}>
            <Icon name="info" size={20} color={theme.colors.ink} weight="semibold" />
            <Text variant="subheadline" style={styles.flex}>
              {GOVERNMENT_DISCLAIMER}
            </Text>
          </Card>
        </View>

        <OfficialSourcesSections />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  notice: { flexDirection: 'row', alignItems: 'flex-start' },
  flex: { flex: 1 },
});
