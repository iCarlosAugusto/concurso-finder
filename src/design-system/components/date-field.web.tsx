import { createElement } from 'react';

import { useTheme } from '../theme';
import type { DateFieldProps } from './date-field';

const pad = (n: number) => String(n).padStart(2, '0');
const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Web preview: the browser's own date input. */
export function DateField({ value, onChange, accessibilityLabel, minimumDate }: DateFieldProps) {
  const theme = useTheme();
  return createElement('input', {
    type: 'date',
    'aria-label': accessibilityLabel,
    value: value ? toISO(value) : '',
    min: minimumDate ? toISO(minimumDate) : undefined,
    onChange: (e: { target: { value: string } }) => {
      const [y, m, d] = e.target.value.split('-').map(Number);
      if (y && m && d) onChange(new Date(y, m - 1, d));
    },
    style: {
      font: 'inherit',
      fontSize: 15,
      color: theme.colors.ink,
      background: theme.colors.fill,
      border: 'none',
      borderRadius: theme.radius.sm,
      padding: '6px 10px',
      colorScheme: theme.scheme,
    },
  });
}

export type { DateFieldProps };
