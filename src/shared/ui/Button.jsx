import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { UI_COLORS, PRIMARY_SHADOW } from '../constants/ui';

export function Button({ title, onPress, variant = 'primary', disabled = false }) {
  const isSecondary = variant === 'secondary';
  const isDanger = variant === 'danger';

  const bg = isDanger
    ? UI_COLORS.danger
    : isSecondary
    ? UI_COLORS.primaryLight
    : UI_COLORS.primaryVibrant;

  const color = isSecondary ? UI_COLORS.primaryDark : UI_COLORS.surface;

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      disabled={disabled}
      style={[
        styles.btn,
        { backgroundColor: bg },
        !isSecondary && !disabled && PRIMARY_SHADOW,
        isDanger && !disabled && styles.dangerShadow,
        isSecondary && styles.secondaryBorder,
        disabled && styles.disabled,
      ]}
      onPress={onPress}
    >
      <Text style={[styles.text, { color }]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  dangerShadow: {
    shadowColor: UI_COLORS.danger,
  },
  secondaryBorder: {
    borderWidth: 1.5,
    borderColor: UI_COLORS.primaryBorder,
  },
  disabled: {
    opacity: 0.6,
  },
  text: {
    fontWeight: '800',
    fontSize: 15,
    letterSpacing: 0.3,
  },
});
