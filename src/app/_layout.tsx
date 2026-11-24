import { DarkTheme, DefaultTheme, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ThemeProvider, useTheme } from '@/design-system';

function Tabs() {
  const theme = useTheme();
  const { colors } = theme;
  const base = theme.scheme === 'dark' ? DarkTheme : DefaultTheme;

  return (
    <NavigationThemeProvider
      value={{
        ...base,
        colors: {
          ...base.colors,
          primary: colors.ink,
          background: colors.background,
          card: colors.background,
          text: colors.text,
          border: colors.separator,
        },
      }}>
      <StatusBar style={theme.scheme === 'dark' ? 'light' : 'dark'} />
      <NativeTabs
        tintColor={colors.ink}
        backgroundColor={theme.platform === 'android' ? colors.surface : undefined}
        indicatorColor={colors.inkContainer}
        labelStyle={{ selected: { color: theme.platform === 'android' ? colors.text : colors.ink } }}>
        <NativeTabs.Trigger name="(concursos)">
          <NativeTabs.Trigger.Label>Concursos</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={{ default: 'doc.text', selected: 'doc.text.fill' }} md="description" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="(componentes)">
          <NativeTabs.Trigger.Label>Componentes</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={{ default: 'square.grid.2x2', selected: 'square.grid.2x2.fill' }} md="apps" />
        </NativeTabs.Trigger>
      </NativeTabs>
    </NavigationThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <Tabs />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
