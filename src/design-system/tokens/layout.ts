import type { PlatformStyle } from './colors';

/** 4-point spacing grid. Use these names, never raw numbers, for padding, margin and gap. */
export const space = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

export type SpaceToken = keyof typeof space;

export type RadiusTokens = {
  /** Small marks: status dots, track caps. */
  xs: number;
  /** Chips on Android, small inputs. */
  sm: number;
  /** Text fields, segmented control. */
  md: number;
  /** Cards and grouped list containers. */
  card: number;
  /** Top corners of bottom sheets. */
  sheet: number;
  /** Capsules: buttons, iOS chips, badges. */
  full: number;
};

export type LayoutTokens = {
  radius: RadiusTokens;
  /** Horizontal screen padding. */
  gutter: number;
  /** Smallest tappable size (44pt HIG / 48dp Material). */
  minTouch: number;
  /** Row heights for list items. */
  rowHeight: { single: number; double: number };
  /** Control heights. */
  control: { sm: number; md: number; lg: number };
  /** Max width for content on tablets and web. */
  maxContentWidth: number;
};

export const layouts: Record<PlatformStyle, LayoutTokens> = {
  ios: {
    radius: { xs: 2, sm: 8, md: 10, card: 20, sheet: 32, full: 999 },
    gutter: 16,
    minTouch: 44,
    rowHeight: { single: 44, double: 60 },
    control: { sm: 32, md: 44, lg: 50 },
    maxContentWidth: 720,
  },
  android: {
    radius: { xs: 2, sm: 8, md: 12, card: 16, sheet: 28, full: 999 },
    gutter: 16,
    minTouch: 48,
    rowHeight: { single: 56, double: 72 },
    control: { sm: 32, md: 40, lg: 56 },
    maxContentWidth: 720,
  },
};

/**
 * Motion tokens.
 * iOS moves with critically damped springs; Android uses Material 3 easing curves.
 * Every animated component must respect the OS "reduce motion" setting.
 */
export const motion = {
  duration: { short: 150, medium: 250, long: 400 },
  /** Material 3 "emphasized decelerate" and "emphasized accelerate" curves. */
  easing: {
    enter: [0.05, 0.7, 0.1, 1] as const,
    exit: [0.3, 0, 0.8, 0.15] as const,
    standard: [0.2, 0, 0, 1] as const,
  },
  spring: { damping: 32, stiffness: 320, mass: 1 },
} as const;
