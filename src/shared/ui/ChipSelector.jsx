import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { UI_COLORS, PRIMARY_SHADOW } from '../constants/ui';

export function ChipSelector({ label, options, selectedValue, onSelect }) {
  return (
    <View style={styles.wrapper}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.rowWrap}>
        {options.map((option) => {
          const isActive = selectedValue === option.value;
          return (
            <TouchableOpacity
              key={String(option.value)}
              activeOpacity={0.8}
              style={[styles.chip, isActive && styles.chipActive]}
              onPress={() => onSelect(option.value)}
            >
              <Text style={isActive ? styles.chipTextActive : styles.chipText}>
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 4 },
  label: {
    fontSize: 13,
    fontWeight: '800',
    color: UI_COLORS.textSecondary,
    marginBottom: 8,
  },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: UI_COLORS.surfaceMuted,
    borderWidth: 1.5,
    borderColor: UI_COLORS.borderLight,
  },
  chipActive: {
    backgroundColor: UI_COLORS.primaryVibrant,
    borderColor: UI_COLORS.primaryVibrant,
    ...PRIMARY_SHADOW,
  },
  chipText: { color: UI_COLORS.textSecondary, fontWeight: '700', fontSize: 13 },
  chipTextActive: { color: UI_COLORS.surface, fontWeight: '800', fontSize: 13 },
});
