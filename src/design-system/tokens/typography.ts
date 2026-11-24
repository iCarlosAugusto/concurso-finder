import { Platform, type TextStyle } from 'react-native';

import type { PlatformStyle } from './colors';

/**
 * Typography tokens.
 *
 * Text uses each platform's system face (SF Pro on iOS, Roboto on Android) at the sizes
 * of the platform's own type ramp: iOS Dynamic Type "Large" defaults and the Material 3
 * type scale. Every variant name exists on both platforms so components stay portable.
 *
 * The one expressive face is `numeral`, used only for the countdown in the registration
 * window: SF Pro Rounded on iOS, Roboto Condensed on Android. Dates and numbers always
 * use tabular figures so countdowns don't jitter.
 */

export type TypeVariant =
  | 'largeTitle'
  | 'title1'
  | 'title2'
  | 'title3'
  | 'headline'
  | 'body'
  | 'callout'
  | 'subheadline'
  | 'footnote'
  | 'caption'
  | 'label'
  | 'numeral';

export type TypeStyle = Pick<
  TextStyle,
  'fontFamily' | 'fontSize' | 'lineHeight' | 'fontWeight' | 'letterSpacing' | 'fontVariant'
>;

const tabular: TextStyle['fontVariant'] = ['tabular-nums'];

/** Web passes fontFamily straight to CSS, so it needs a full fallback stack. */
const roundedFace =
  Platform.OS === 'web' ? 'ui-rounded, "SF Pro Rounded", system-ui, sans-serif' : 'ui-rounded';
const condensedFace =
  Platform.OS === 'web'
    ? '"Roboto Condensed", "Arial Narrow", system-ui, sans-serif'
    : 'sans-serif-condensed';

/** iOS Dynamic Type, default ("Large") content size. */
const ios: Record<TypeVariant, TypeStyle> = {
  largeTitle: { fontSize: 34, lineHeight: 41, fontWeight: '700', letterSpacing: 0.4 },
  title1: { fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: 0.38 },
  title2: { fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: -0.26 },
  title3: { fontSize: 20, lineHeight: 25, fontWeight: '600', letterSpacing: -0.45 },
  headline: { fontSize: 17, lineHeight: 22, fontWeight: '600', letterSpacing: -0.43 },
  body: { fontSize: 17, lineHeight: 22, fontWeight: '400', letterSpacing: -0.43 },
  callout: { fontSize: 16, lineHeight: 21, fontWeight: '400', letterSpacing: -0.31 },
  subheadline: { fontSize: 15, lineHeight: 20, fontWeight: '400', letterSpacing: -0.23 },
  footnote: { fontSize: 13, lineHeight: 18, fontWeight: '400', letterSpacing: -0.08 },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '400', letterSpacing: 0 },
  label: { fontSize: 13, lineHeight: 18, fontWeight: '600', letterSpacing: -0.08 },
  numeral: {
    fontFamily: roundedFace,
    fontSize: 44,
    lineHeight: 48,
    fontWeight: '700',
    letterSpacing: -0.5,
    fontVariant: tabular,
  },
};

/** Material 3 type scale. */
const android: Record<TypeVariant, TypeStyle> = {
  largeTitle: { fontSize: 32, lineHeight: 40, fontWeight: '400', letterSpacing: 0 },
  title1: { fontSize: 28, lineHeight: 36, fontWeight: '400', letterSpacing: 0 },
  title2: { fontSize: 22, lineHeight: 28, fontWeight: '400', letterSpacing: 0 },
  title3: { fontSize: 18, lineHeight: 24, fontWeight: '500', letterSpacing: 0 },
  headline: { fontSize: 16, lineHeight: 24, fontWeight: '500', letterSpacing: 0.15 },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400', letterSpacing: 0.5 },
  callout: { fontSize: 15, lineHeight: 22, fontWeight: '400', letterSpacing: 0.25 },
  subheadline: { fontSize: 14, lineHeight: 20, fontWeight: '400', letterSpacing: 0.25 },
  footnote: { fontSize: 12, lineHeight: 16, fontWeight: '400', letterSpacing: 0.4 },
  caption: { fontSize: 11, lineHeight: 16, fontWeight: '400', letterSpacing: 0.4 },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '500', letterSpacing: 0.1 },
  numeral: {
    fontFamily: condensedFace,
    fontSize: 44,
    lineHeight: 48,
    fontWeight: '700',
    letterSpacing: -0.5,
    fontVariant: tabular,
  },
};

export const typeScales: Record<PlatformStyle, Record<TypeVariant, TypeStyle>> = { ios, android };

export const tabularNums = tabular;
