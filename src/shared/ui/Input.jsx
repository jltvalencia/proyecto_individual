import { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { UI_COLORS } from '../constants/ui';

export function Input({ label, value, onChangeText, placeholder, ...rest }) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, focused && styles.inputFocused]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={UI_COLORS.textPlaceholder}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...rest}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 14 },
  label: {
    fontSize: 13,
    fontWeight: '800',
    color: UI_COLORS.textSecondary,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1.5,
    borderColor: UI_COLORS.borderLight,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: UI_COLORS.textPrimary,
    backgroundColor: UI_COLORS.surfaceMuted,
  },
  inputFocused: {
    borderColor: UI_COLORS.primaryVibrant,
    backgroundColor: UI_COLORS.surface,
  },
});
