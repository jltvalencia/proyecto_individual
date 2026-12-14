import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { UI_COLORS } from '../../../shared/constants/ui';

export function SectionHeader({ title, linkLabel, onPressLink, style }) {
  return (
    <View style={[styles.row, style]}>
      <View style={styles.titleGroup}>
        <View style={styles.accentBar} />
        <Text style={styles.title}>{title}</Text>
      </View>
      {linkLabel && onPressLink ? (
        <TouchableOpacity activeOpacity={0.8} style={styles.linkPill} onPress={onPressLink}>
          <Text style={styles.linkText}>{linkLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    paddingRight: 8,
  },
  accentBar: {
    width: 4,
    height: 18,
    borderRadius: 2,
    backgroundColor: UI_COLORS.primaryVibrant,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: UI_COLORS.textPrimary,
  },
  linkPill: {
    backgroundColor: UI_COLORS.primaryLight,
    borderWidth: 1,
    borderColor: UI_COLORS.primaryBorder,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 12,
  },
  linkText: {
    fontSize: 12,
    fontWeight: '800',
    color: UI_COLORS.primary,
  },
});
