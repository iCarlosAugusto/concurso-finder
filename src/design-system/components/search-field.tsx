import { useRef, type ComponentRef } from 'react';
import { StyleSheet, TextInput, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '../theme';
import { Icon } from './icon';
import { IconButton } from './icon-button';

export type SearchFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
  /** Say what can be searched: "Buscar por órgão ou cidade". */
  placeholder: string;
  onSubmit?: () => void;
  style?: StyleProp<ViewStyle>;
};

/**
 * Search input.
 * iOS: UISearchBar look, a gray rounded field with a magnifier and a clear button.
 * Android: Material 3 search bar, a full-height pill on a tonal surface.
 */
export function SearchField({ value, onChangeText, placeholder, onSubmit, style }: SearchFieldProps) {
  const theme = useTheme();
  const isIOS = theme.platform === 'ios';
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const height = isIOS ? 40 : 56;

  return (
    <View
      style={[
        styles.base,
        {
          height,
          borderRadius: theme.radius.full,
          backgroundColor: isIOS ? theme.colors.fill : theme.colors.surfaceRaised,
          paddingLeft: isIOS ? 10 : 16,
          paddingRight: value ? 4 : isIOS ? 10 : 16,
          gap: isIOS ? 6 : 16,
        },
        style,
      ]}>
      <Icon name="search" size={isIOS ? 17 : 24} color={theme.colors.textSecondary} />
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textSecondary}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        autoCorrect={false}
        clearButtonMode="never"
        accessibilityLabel={placeholder}
        selectionColor={theme.colors.ink}
        cursorColor={theme.colors.ink}
        style={[
          theme.type.body,
          styles.input,
          { color: theme.colors.text, lineHeight: undefined },
        ]}
      />
      {!!value && (
        <IconButton
          icon="clear"
          size="sm"
          color={theme.colors.textSecondary}
          accessibilityLabel="Limpar busca"
          onPress={() => {
            onChangeText('');
            inputRef.current?.focus();
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1, paddingVertical: 0, height: '100%' },
});
