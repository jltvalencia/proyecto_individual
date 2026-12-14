import { ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { DAY_FILTER_OPTIONS } from '../../../shared/constants/schedule';
import { UI_COLORS, PRIMARY_SHADOW } from '../../../shared/constants/ui';

export function DayFilterBar({ selectedDay, onSelectDay }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.filterScroll}
      contentContainerStyle={styles.filterContainer}
    >
      {DAY_FILTER_OPTIONS.map((d) => {
        const isActive = selectedDay === d.value;
        return (
          <TouchableOpacity
            key={d.value}
            activeOpacity={0.82}
            style={[styles.filterChip, isActive && styles.filterChipActive]}
            onPress={() => onSelectDay(d.value)}
          >
            <Text style={isActive ? styles.filterChipTextActive : styles.filterChipText}>
              {d.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  filterScroll: { marginTop: 14, marginBottom: 14, maxHeight: 44 },
  filterContainer: { flexDirection: 'row', gap: 8, paddingVertical: 2 },
  filterChip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: UI_COLORS.surface,
    borderWidth: 1.5,
    borderColor: UI_COLORS.primaryBorder,
  },
  filterChipActive: {
    backgroundColor: UI_COLORS.primaryVibrant,
    borderColor: UI_COLORS.primaryVibrant,
    ...PRIMARY_SHADOW,
  },
  filterChipText: { color: UI_COLORS.textSecondary, fontWeight: '700', fontSize: 13 },
  filterChipTextActive: { color: UI_COLORS.surface, fontWeight: '800', fontSize: 13 },
});
