import { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { UI_COLORS } from '../constants/ui';

export function Input({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  helperText,
  required = false,
  rightElement = null,
  showCount = false,
  maxLength,
  onBlur,
  ...rest
}) {
  const [focused, setFocused] = useState(false);
  const hasError = Boolean(error);

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>
          {label}
          {required ? <Text style={styles.requiredMark}> *</Text> : null}
        </Text>
        {showCount && typeof maxLength === 'number' ? (
          <Text style={styles.counter}>
            {(value || '').length}/{maxLength}
          </Text>
        ) : null}
      </View>

      <View
        style={[
          styles.inputWrapper,
          focused && styles.inputFocused,
          hasError && styles.inputError,
        ]}
      >
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={UI_COLORS.textPlaceholder}
          maxLength={maxLength}
          onFocus={() => setFocused(true)}
          onBlur={(e) => {
            setFocused(false);
            if (onBlur) onBlur(e);
          }}
          {...rest}
        />
        {rightElement ? <View style={styles.rightSlot}>{rightElement}</View> : null}
      </View>

      {hasError ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 14 },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '800',
    color: UI_COLORS.textSecondary,
  },
  requiredMark: {
    color: UI_COLORS.danger,
  },
  counter: {
    fontSize: 11,
    fontWeight: '700',
    color: UI_COLORS.textSubtle,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: UI_COLORS.borderLight,
    borderRadius: 14,
    backgroundColor: UI_COLORS.surfaceMuted,
  },
  inputFocused: {
    borderColor: UI_COLORS.primaryVibrant,
    backgroundColor: UI_COLORS.surface,
  },
  inputError: {
    borderColor: UI_COLORS.danger,
    backgroundColor: UI_COLORS.dangerSoft,
  },
  input: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: UI_COLORS.textPrimary,
  },
  rightSlot: {
    paddingRight: 10,
  },
  errorText: {
    marginTop: 5,
    fontSize: 12,
    fontWeight: '700',
    color: UI_COLORS.dangerDark,
  },
  helperText: {
    marginTop: 5,
    fontSize: 11.5,
    fontWeight: '600',
    color: UI_COLORS.textSubtle,
  },
});
