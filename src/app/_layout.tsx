import { DarkTheme, DefaultTheme, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import '@/lib/new-concursos/task'; // defines the background task at startup (global scope)

import { AnimatedSplashProvider, useSplashScreen } from '@/components/animated-splash';
import { NotificationRouter } from '@/components/notification-router';
import { PremiumSheetProvider } from '@/components/premium-sheet';
import { ThemeProvider, useTheme } from '@/design-system';
import { ConcursosProvider } from '@/lib/concursos/use-concursos';
import { FollowingProvider, useFollowing } from '@/lib/following/store';
import { AlertProfileProvider } from '@/lib/new-concursos/alert-profile';

// Keep the native splash visible until <AnimatedSplashProvider> renders its first frame.
void SplashScreen.preventAutoHideAsync().catch(() => undefined);

function Tabs() {
  const theme = useTheme();
  const { colors } = theme;
  const { follows } = useFollowing();
  const { splashActive } = useSplashScreen();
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
      <StatusBar style={splashActive || theme.scheme === 'dark' ? 'light' : 'dark'} />
      <NotificationRouter />
      <NativeTabs
        tintColor={colors.ink}
        backgroundColor={theme.platform === 'android' ? colors.surface : undefined}
        indicatorColor={colors.inkContainer}
        labelStyle={{ selected: { color: theme.platform === 'android' ? colors.text : colors.ink } }}>
        <NativeTabs.Trigger name="(concursos)">
          <NativeTabs.Trigger.Label>Concursos</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={{ default: 'doc.text', selected: 'doc.text.fill' }} md="description" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="(acompanhando)">
          <NativeTabs.Trigger.Label>Acompanhando</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={{ default: 'bookmark', selected: 'bookmark.fill' }} md="bookmark" />
          {follows.length > 0 && <NativeTabs.Trigger.Badge>{String(follows.length)}</NativeTabs.Trigger.Badge>}
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="(conta)">
          <NativeTabs.Trigger.Label>Conta</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            sf={{ default: 'person.crop.circle', selected: 'person.crop.circle.fill' }}
            md="account_circle"
          />
        </NativeTabs.Trigger>
        {/* Component catalog: development builds only. */}
        {/* <NativeTabs.Trigger name="(componentes)" hidden={!__DEV__}>
          <NativeTabs.Trigger.Label>Componentes</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={{ default: 'square.grid.2x2', selected: 'square.grid.2x2.fill' }} md="apps" />
        </NativeTabs.Trigger> */}
      </NativeTabs>
    </NavigationThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <ConcursosProvider>
          <FollowingProvider>
            <AlertProfileProvider>
              <PremiumSheetProvider>
                <AnimatedSplashProvider>
                  <Tabs />
                </AnimatedSplashProvider>
              </PremiumSheetProvider>
            </AlertProfileProvider>
          </FollowingProvider>
        </ConcursosProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
