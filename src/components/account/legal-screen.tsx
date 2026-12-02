import * as Linking from 'expo-linking';
import { Stack } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Fragment } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';

import { Card, Icon, Text, useTheme } from '@/design-system';
import { APP_INFO } from '@/lib/app-info';
import { fillLegalText, legalInfoComplete, type LegalBlock, type LegalDocument } from '@/lib/legal/documents';

const URL_PATTERN = /(https:\/\/[^\s),;]+)/g;

function renderWithLinks(raw: string) {
  const resolved = fillLegalText(raw);
  const parts = resolved.split(URL_PATTERN);
  if (parts.length === 1) return resolved;
  return parts.map((part, idx) =>
    part.startsWith('https://') ? (
      <Text
        key={idx}
        variant="body"
        color="ink"
        accessibilityRole="link"
        onPress={() => void WebBrowser.openBrowserAsync(part)}>
        {part}
      </Text>
    ) : (
      <Fragment key={idx}>{part}</Fragment>
    )
  );
}

/**
 * Renders a legal document (privacy policy, terms of use). The same screen is the public web
 * page at /privacidade and /termos, so it reads well on a wide browser window too.
 */
export function LegalScreen({ document }: { document: LegalDocument }) {
  const theme = useTheme();
  const isWeb = Platform.OS === 'web';
  const email = APP_INFO.supportEmail;

  const block = (b: LegalBlock, key: number) =>
    b.kind === 'p' ? (
      <Text key={key} variant="body" selectable>
        {renderWithLinks(b.text)}
      </Text>
    ) : (
      <View key={key} style={{ gap: theme.space.sm }}>
        {b.items.map((item) => (
          <View key={item} style={styles.bullet}>
            <Text variant="body" color="textSecondary" importantForAccessibility="no">
              •
            </Text>
            <Text variant="body" style={styles.flex} selectable>
              {renderWithLinks(item)}
            </Text>
          </View>
        ))}
      </View>
    );

  return (
    <>
      <Stack.Screen options={{ title: document.shortTitle }} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          paddingHorizontal: theme.gutter,
          paddingTop: theme.space.lg,
          paddingBottom: theme.space.huge,
        }}>
        <View style={[styles.column, { gap: theme.space.xxl }]}>
          {__DEV__ && !legalInfoComplete() && (
            <Card style={[styles.bullet, { backgroundColor: theme.colors.fill, gap: theme.space.md }]}>
              <Icon name="warning" size={20} color={theme.colors.textSecondary} />
              <Text variant="footnote" color="textSecondary" style={styles.flex}>
                Preencha o responsável, o CPF ou CNPJ, a data e o e-mail em src/lib/app-info.ts antes de publicar.
              </Text>
            </Card>
          )}

          <View style={{ gap: theme.space.xs }}>
            {isWeb && (
              <Text variant="title1" accessibilityRole="header">
                {document.title} — {APP_INFO.name}
              </Text>
            )}
            <Text variant="subheadline" color="textSecondary">
              Última atualização: {fillLegalText('{updatedAt}')}
            </Text>
          </View>

          {document.sections.map((section, i) => (
            <View key={section.heading ?? i} style={{ gap: theme.space.md }}>
              {section.heading && (
                <Text variant="title3" accessibilityRole="header">
                  {section.heading}
                </Text>
              )}
              {section.blocks.map(block)}
            </View>
          ))}

          <View style={{ gap: theme.space.md }}>
            <Text variant="title3" accessibilityRole="header">
              {document.contact.heading}
            </Text>
            <Text variant="body">
              {document.contact.label}{' '}
              {email ? (
                <Text
                  variant="body"
                  color="ink"
                  accessibilityRole="link"
                  onPress={() => void Linking.openURL(`mailto:${email}`)}>
                  {email}
                </Text>
              ) : (
                fillLegalText('{email}')
              )}
            </Text>
          </View>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  /** Keeps lines readable when the page opens in a desktop browser. */
  column: { width: '100%', maxWidth: 720, alignSelf: 'center' },
  bullet: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  flex: { flex: 1 },
});
