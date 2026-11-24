/**
 * Color tokens.
 *
 * The brand color is "tinta de carimbo": the violet stamp-pad ink used on Brazilian
 * public documents. It is the only saturated hue in the chrome. Every other saturated
 * color in the app carries meaning (the registration status of a concurso).
 *
 * Neutrals follow each platform's own system palette so screens feel native:
 * - iOS: UIKit system grouped backgrounds, labels and separators.
 * - Android: Material 3 tonal surfaces generated from the same violet seed.
 */

export type ColorScheme = 'light' | 'dark';
export type PlatformStyle = 'ios' | 'android';

export type StatusTone = 'open' | 'closing' | 'lastDay' | 'upcoming' | 'closed' | 'unknown';

export type StatusColors = {
  /** Text and icon color for the status. */
  fg: string;
  /** Soft background behind a status pill or track. */
  bg: string;
  /** Solid color for track fills and dots. */
  solid: string;
};

export type ColorTokens = {
  /** Screen background. */
  background: string;
  /** Cards, grouped list containers, sheets. */
  surface: string;
  /** A surface placed on top of `surface` (sheet headers, pressed rows). */
  surfaceRaised: string;
  /** Input fields, unselected chips, segmented control tracks. */
  fill: string;
  /** Pressed state for `fill`. */
  fillStrong: string;

  text: string;
  textSecondary: string;
  textTertiary: string;
  /** Hairlines between rows. */
  separator: string;
  /** Borders on outlined controls (Android outlined buttons and chips). */
  outline: string;

  /** Brand ink. Primary actions, selected states, links. */
  ink: string;
  onInk: string;
  /** Low-emphasis brand container (tonal buttons, selected chips on Android). */
  inkContainer: string;
  onInkContainer: string;

  danger: string;
  onDanger: string;

  /** Backdrop behind sheets and dialogs. */
  scrim: string;
  /** Ripple color on Android. */
  ripple: string;

  status: Record<StatusTone, StatusColors>;
};

const statusLight: Record<StatusTone, StatusColors> = {
  open: { fg: '#17693F', bg: '#DDF3E6', solid: '#1F8A53' },
  closing: { fg: '#8A4B00', bg: '#FCEBD3', solid: '#D27A0A' },
  lastDay: { fg: '#B3261E', bg: '#FBE1DE', solid: '#D93A2F' },
  upcoming: { fg: '#4A2FA0', bg: '#ECE7FB', solid: '#6A4FD0' },
  closed: { fg: '#5E5B66', bg: '#ECEBEF', solid: '#9C99A5' },
  unknown: { fg: '#5E5B66', bg: '#ECEBEF', solid: '#9C99A5' },
};

const statusDark: Record<StatusTone, StatusColors> = {
  open: { fg: '#7FE0AA', bg: '#123B27', solid: '#3FBF7A' },
  closing: { fg: '#FFC07A', bg: '#432A0B', solid: '#F0A040' },
  lastDay: { fg: '#FFA197', bg: '#4A1713', solid: '#F2675C' },
  upcoming: { fg: '#C9BCFF', bg: '#2D2361', solid: '#9C85FF' },
  closed: { fg: '#ADA9B6', bg: '#2A2830', solid: '#77737F' },
  unknown: { fg: '#ADA9B6', bg: '#2A2830', solid: '#77737F' },
};

const brandLight = {
  ink: '#4A2FA0',
  onInk: '#FFFFFF',
  inkContainer: '#E9E3FF',
  onInkContainer: '#25125F',
  danger: '#C62828',
  onDanger: '#FFFFFF',
};

const brandDark = {
  ink: '#BBA9FF',
  onInk: '#21115A',
  inkContainer: '#3A2B80',
  onInkContainer: '#E9E3FF',
  danger: '#FF8A80',
  onDanger: '#5C0B05',
};

/** iOS: UIKit system colors (grouped style). */
const ios: Record<ColorScheme, ColorTokens> = {
  light: {
    background: '#F2F2F7',
    surface: '#FFFFFF',
    surfaceRaised: '#F7F7FA',
    fill: 'rgba(118,118,128,0.12)',
    fillStrong: 'rgba(118,118,128,0.24)',
    text: '#000000',
    textSecondary: 'rgba(60,60,67,0.6)',
    textTertiary: 'rgba(60,60,67,0.3)',
    separator: 'rgba(60,60,67,0.29)',
    outline: 'rgba(60,60,67,0.29)',
    ...brandLight,
    scrim: 'rgba(0,0,0,0.3)',
    ripple: 'rgba(0,0,0,0.08)',
    status: statusLight,
  },
  dark: {
    background: '#000000',
    surface: '#1C1C1E',
    surfaceRaised: '#2C2C2E',
    fill: 'rgba(118,118,128,0.24)',
    fillStrong: 'rgba(118,118,128,0.36)',
    text: '#FFFFFF',
    textSecondary: 'rgba(235,235,245,0.6)',
    textTertiary: 'rgba(235,235,245,0.3)',
    separator: 'rgba(84,84,88,0.65)',
    outline: 'rgba(84,84,88,0.65)',
    ...brandDark,
    scrim: 'rgba(0,0,0,0.5)',
    ripple: 'rgba(255,255,255,0.12)',
    status: statusDark,
  },
};

/** Android: Material 3 tonal palette from the violet seed. */
const android: Record<ColorScheme, ColorTokens> = {
  light: {
    background: '#FDF7FF',
    surface: '#F7F2FA',
    surfaceRaised: '#ECE6F0',
    fill: '#ECE6F0',
    fillStrong: '#E6E0E9',
    text: '#1D1B20',
    textSecondary: '#49454F',
    textTertiary: '#7A757F',
    separator: '#CAC4D0',
    outline: '#79747E',
    ...brandLight,
    inkContainer: '#E8DEF8',
    onInkContainer: '#1D192B',
    scrim: 'rgba(0,0,0,0.32)',
    ripple: 'rgba(74,47,160,0.12)',
    status: statusLight,
  },
  dark: {
    background: '#141218',
    surface: '#1D1B20',
    surfaceRaised: '#2B2930',
    fill: '#2B2930',
    fillStrong: '#36343B',
    text: '#E6E0E9',
    textSecondary: '#CAC4D0',
    textTertiary: '#948F99',
    separator: '#49454F',
    outline: '#948F99',
    ...brandDark,
    inkContainer: '#4A4458',
    onInkContainer: '#E8DEF8',
    scrim: 'rgba(0,0,0,0.32)',
    ripple: 'rgba(187,169,255,0.16)',
    status: statusDark,
  },
};

export const palettes: Record<PlatformStyle, Record<ColorScheme, ColorTokens>> = { ios, android };
