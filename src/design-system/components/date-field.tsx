import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';

import { useTheme } from '../theme';
import { Button } from './button';

export type DateFieldProps = {
  value: Date | null;
  onChange: (date: Date) => void;
  /** Shown when there is no date yet: "Informar data". */
  placeholder: string;
  accessibilityLabel: string;
  minimumDate?: Date;
};

/**
 * Date picker that sits at the end of a list row.
 * iOS: the system compact date button, which opens the native calendar popover.
 * Android: a text button that opens the Material 3 date picker dialog.
 */
export function DateField({ value, onChange, placeholder, accessibilityLabel, minimumDate }: DateFieldProps) {
  const theme = useTheme();

  if (theme.platform === 'ios') {
    if (!value) {
      return (
        <Button
          title={placeholder}
          variant="outlined"
          size="sm"
          accessibilityHint={accessibilityLabel}
          onPress={() => onChange(minimumDate ?? new Date())}
        />
      );
    }
    return (
      <DateTimePicker
        value={value}
        mode="date"
        display="compact"
        locale="pt-BR"
        accentColor={theme.colors.ink}
        themeVariant={theme.scheme}
        minimumDate={minimumDate}
        accessibilityLabel={accessibilityLabel}
        onChange={(_, date) => date && onChange(date)}
      />
    );
  }

  return (
    <Button
      title={
        value
          ? value.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' })
          : placeholder
      }
      variant={value ? 'tonal' : 'outlined'}
      size="sm"
      icon="calendar"
      accessibilityHint={accessibilityLabel}
      onPress={() =>
        DateTimePickerAndroid.open({
          value: value ?? minimumDate ?? new Date(),
          mode: 'date',
          design: 'material',
          title: accessibilityLabel,
          minimumDate,
          onChange: (event, date) => {
            if (event.type === 'set' && date) onChange(date);
          },
        })
      }
    />
  );
}
