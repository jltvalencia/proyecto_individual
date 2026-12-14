import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { UI_COLORS, PRIMARY_SHADOW } from '../../../shared/constants/ui';

export function TaskStatusTabs({ tabs, activeKey, onSelect }) {
  return (
    <View style={styles.filterRow}>
      {tabs.map((tab) => {
        const isActive = activeKey === tab.key;
        return (
          <TouchableOpacity
            key={tab.key}
            activeOpacity={0.82}
            style={[styles.filterTab, isActive && styles.filterTabActive]}
            onPress={() => onSelect(tab.key)}
          >
            <Text style={isActive ? styles.filterTabTextActive : styles.filterTabText}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  filterRow: {
    flexDirection: 'row',
    backgroundColor: UI_COLORS.primaryLight,
    borderWidth: 1.5,
    borderColor: UI_COLORS.primaryBorder,
    borderRadius: 16,
    padding: 4,
    marginTop: 14,
    marginBottom: 8,
    gap: 4,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderRadius: 12,
  },
  filterTabActive: {
    backgroundColor: UI_COLORS.primaryVibrant,
    ...PRIMARY_SHADOW,
  },
  filterTabText: { fontSize: 12, fontWeight: '700', color: UI_COLORS.primaryDark },
  filterTabTextActive: { fontSize: 12, fontWeight: '800', color: UI_COLORS.surface },
});
