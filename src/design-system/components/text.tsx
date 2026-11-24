import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { useTheme } from '../theme';
import type { ColorTokens } from '../tokens/colors';
import type { TypeVariant } from '../tokens/typography';

type TextColor = Extract<
  keyof ColorTokens,
  'text' | 'textSecondary' | 'textTertiary' | 'ink' | 'onInk' | 'onInkContainer' | 'danger'
>;

export type TextProps = RNTextProps & {
  variant?: TypeVariant;
  color?: TextColor;
  /** Overrides `color` with any literal value (status colors, for example). */
  tint?: string;
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
  align?: 'left' | 'center' | 'right';
  /** Use tabular figures for dates, counts and money. */
  tabular?: boolean;
};

const weights = { regular: '400', medium: '500', semibold: '600', bold: '700' } as const;

/**
 * Text that follows the platform type ramp. Scales with the OS font size setting;
 * large display styles cap growth so layouts don't break.
 */
export function Text({
  variant = 'body',
  color = 'text',
  tint,
  weight,
  align,
  tabular,
  style,
  maxFontSizeMultiplier,
  ...rest
}: TextProps) {
  const theme = useTheme();
  const base = theme.type[variant];
  const isDisplay = variant === 'largeTitle' || variant === 'title1' || variant === 'numeral';

  return (
    <RNText
      maxFontSizeMultiplier={maxFontSizeMultiplier ?? (isDisplay ? 1.4 : 2)}
      style={[
        base,
        { color: tint ?? theme.colors[color] },
        weight && { fontWeight: weights[weight] },
        align && { textAlign: align },
        tabular && { fontVariant: ['tabular-nums'] },
        style,
      ]}
      {...rest}
    />
  );
}
