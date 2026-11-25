import { SymbolView, type AndroidSymbol, type SFSymbol } from 'expo-symbols';
import type { ColorValue } from 'react-native';

import { useTheme } from '../theme';

/**
 * Semantic icon names, mapped to SF Symbols on iOS and Material Symbols on Android/web.
 * Add icons here instead of passing platform names around the app.
 */
export const icons = {
  search: { ios: 'magnifyingglass', android: 'search' },
  filter: { ios: 'line.3.horizontal.decrease', android: 'tune' },
  close: { ios: 'xmark', android: 'close' },
  check: { ios: 'checkmark', android: 'check' },
  chevronRight: { ios: 'chevron.right', android: 'chevron_right' },
  chevronDown: { ios: 'chevron.down', android: 'arrow_drop_down' },
  clear: { ios: 'xmark.circle.fill', android: 'close' },
  bookmark: { ios: 'bookmark', android: 'bookmark_add' },
  bookmarkFilled: { ios: 'bookmark.fill', android: 'bookmark' },
  bell: { ios: 'bell', android: 'notifications' },
  bellActive: { ios: 'bell.badge.fill', android: 'notifications_active' },
  calendar: { ios: 'calendar', android: 'calendar_month' },
  clock: { ios: 'clock', android: 'schedule' },
  hourglass: { ios: 'hourglass', android: 'hourglass_bottom' },
  location: { ios: 'mappin.and.ellipse', android: 'location_on' },
  education: { ios: 'graduationcap', android: 'school' },
  salary: { ios: 'banknote', android: 'payments' },
  vacancies: { ios: 'person.2', android: 'groups' },
  document: { ios: 'doc.text', android: 'description' },
  external: { ios: 'arrow.up.right.square', android: 'open_in_new' },
  info: { ios: 'info.circle', android: 'info' },
  warning: { ios: 'exclamationmark.triangle', android: 'error' },
  empty: { ios: 'tray', android: 'inbox' },
  work: { ios: 'briefcase', android: 'work' },
  home: { ios: 'house', android: 'home' },
  catalog: { ios: 'square.grid.2x2', android: 'apps' },
  palette: { ios: 'paintpalette', android: 'palette' },
  add: { ios: 'plus', android: 'add' },
  lock: { ios: 'lock.fill', android: 'lock' },
  sparkle: { ios: 'sparkles', android: 'auto_awesome' },
  sort: { ios: 'arrow.up.arrow.down', android: 'swap_vert' },
  share: { ios: 'square.and.arrow.up', android: 'share' },
  calendarAdd: { ios: 'calendar.badge.plus', android: 'calendar_add_on' },
  account: { ios: 'person.crop.circle', android: 'account_circle' },
  invite: { ios: 'person.2', android: 'group' },
  feedback: { ios: 'bubble.left', android: 'chat_bubble' },
  privacy: { ios: 'hand.raised', android: 'back_hand' },
  terms: { ios: 'doc.plaintext', android: 'gavel' },
  star: { ios: 'star', android: 'star' },
  outbound: { ios: 'arrow.up.right', android: 'arrow_outward' },
} as const satisfies Record<string, { ios: SFSymbol; android: AndroidSymbol }>;

export type IconName = keyof typeof icons;

export type IconProps = {
  name: IconName;
  size?: number;
  color?: ColorValue;
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
  /** Icons are decorative by default. Give a label only when the icon stands alone. */
  accessibilityLabel?: string;
};

export function Icon({ name, size = 22, color, weight, accessibilityLabel }: IconProps) {
  const theme = useTheme();
  const glyph = icons[name];
  return (
    <SymbolView
      name={{
        ios: glyph.ios,
        android: glyph.android,
        web: glyph.android,
      }}
      size={size}
      tintColor={color ?? theme.colors.text}
      weight={weight}
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      importantForAccessibility={accessibilityLabel ? 'yes' : 'no-hide-descendants'}
    />
  );
}
