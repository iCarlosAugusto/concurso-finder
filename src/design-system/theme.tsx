import { createContext, use, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Platform, useColorScheme as useRNColorScheme } from 'react-native';

import { palettes, type ColorScheme, type ColorTokens, type PlatformStyle } from './tokens/colors';
import { layouts, motion, space, type LayoutTokens } from './tokens/layout';
import { typeScales, type TypeStyle, type TypeVariant } from './tokens/typography';

export type Theme = {
  /** Which platform's conventions components follow. */
  platform: PlatformStyle;
  scheme: ColorScheme;
  colors: ColorTokens;
  type: Record<TypeVariant, TypeStyle>;
  space: typeof space;
  motion: typeof motion;
} & LayoutTokens;

type ThemeController = {
  theme: Theme;
  /** Forces one platform's look. `null` follows the device. Used by the component catalog. */
  setPlatformOverride: (platform: PlatformStyle | null) => void;
  platformOverride: PlatformStyle | null;
};

/** Web follows Android because icons on web render from the Material Symbols set. */
export const devicePlatform: PlatformStyle = Platform.OS === 'ios' ? 'ios' : 'android';

export function buildTheme(platform: PlatformStyle, scheme: ColorScheme): Theme {
  return {
    platform,
    scheme,
    colors: palettes[platform][scheme],
    type: typeScales[platform],
    space,
    motion,
    ...layouts[platform],
  };
}

const ThemeContext = createContext<ThemeController | null>(null);

/**
 * Reads the OS color scheme. On web it starts as light and updates after hydration,
 * so the server-rendered HTML matches the first client render.
 */
const noopSubscribe = () => () => {};

export function useColorScheme(): ColorScheme {
  const scheme = useRNColorScheme();
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => Platform.OS !== 'web'
  );
  if (!hydrated) return 'light';
  return scheme === 'dark' ? 'dark' : 'light';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const scheme = useColorScheme();
  const [platformOverride, setPlatformOverride] = useState<PlatformStyle | null>(null);
  const theme = buildTheme(platformOverride ?? devicePlatform, scheme);

  return (
    <ThemeContext value={{ theme, platformOverride, setPlatformOverride }}>{children}</ThemeContext>
  );
}

export function useTheme(): Theme {
  const ctx = use(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>.');
  return ctx.theme;
}

export function useThemeController(): ThemeController {
  const ctx = use(ThemeContext);
  if (!ctx) throw new Error('useThemeController must be used inside <ThemeProvider>.');
  return ctx;
}
