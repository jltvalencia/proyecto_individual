import { View, Text, StyleSheet } from 'react-native';
import { UI_COLORS, HERO_SHADOW } from '../../../shared/constants/ui';

export function TodayBanner({ dayName, formattedDate, userName }) {
  return (
    <View style={styles.banner}>
      <View style={styles.orbMagenta} />
      <View style={styles.orbCyan} />
      <View style={styles.leftCol}>
        <View style={styles.tagPill}>
          <Text style={styles.tagText}>
            {userName ? `✨ HOLA, ${userName.toUpperCase()}` : '✨ AGENDA DE HOY'}
          </Text>
        </View>
        <Text style={styles.title}>Hoy es {dayName}</Text>
      </View>
      <View style={styles.datePill}>
        <Text style={styles.subtitle}>{formattedDate}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: UI_COLORS.primary,
    borderRadius: 22,
    paddingVertical: 18,
    paddingHorizontal: 18,
    marginBottom: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    overflow: 'hidden',
    ...HERO_SHADOW,
  },
  orbMagenta: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: UI_COLORS.magenta,
    opacity: 0.28,
    top: -45,
    right: -25,
  },
  orbCyan: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: UI_COLORS.accent,
    opacity: 0.22,
    bottom: -42,
    left: -18,
  },
  leftCol: {
    flex: 1,
    paddingRight: 10,
  },
  tagPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 6,
  },
  tagText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: UI_COLORS.accentSoft,
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: UI_COLORS.surface,
    letterSpacing: 0.2,
  },
  datePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '800',
    color: UI_COLORS.surface,
  },
});
