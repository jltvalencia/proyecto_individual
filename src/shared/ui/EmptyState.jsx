import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { UI_COLORS, CARD_SHADOW, PRIMARY_SHADOW } from '../constants/ui';

export function EmptyState({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
  variant = 'plain',
}) {
  const isCard = variant === 'card';

  return (
    <View style={isCard ? styles.cardContainer : styles.plainContainer}>
      <View style={styles.topAccent} />
      {icon ? (
        <View style={styles.iconBadge}>
          <Text style={styles.iconText}>{icon}</Text>
        </View>
      ) : null}
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {subtitle ? (
        <Text style={[styles.subtitle, isCard && styles.cardSubtitle]}>{subtitle}</Text>
      ) : null}
      {actionLabel && onAction ? (
        <TouchableOpacity activeOpacity={0.85} style={styles.actionBtn} onPress={onAction}>
          <Text style={styles.actionText}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  plainContainer: {
    alignItems: 'center',
    marginTop: 28,
    paddingVertical: 30,
    paddingHorizontal: 22,
    backgroundColor: UI_COLORS.surface,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: UI_COLORS.primaryBorder,
    overflow: 'hidden',
    ...CARD_SHADOW,
  },
  cardContainer: {
    backgroundColor: UI_COLORS.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: UI_COLORS.primaryBorder,
    overflow: 'hidden',
    ...CARD_SHADOW,
  },
  topAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: UI_COLORS.accent,
  },
  iconBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: UI_COLORS.primaryLight,
    borderWidth: 2,
    borderColor: UI_COLORS.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  iconText: {
    fontSize: 22,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: UI_COLORS.textPrimary,
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13.5,
    color: UI_COLORS.textSubtle,
    textAlign: 'center',
    lineHeight: 20,
  },
  cardSubtitle: {
    fontSize: 14,
    marginBottom: 14,
  },
  actionBtn: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 14,
    backgroundColor: UI_COLORS.primaryVibrant,
    ...PRIMARY_SHADOW,
  },
  actionText: {
    color: UI_COLORS.surface,
    fontWeight: '800',
    fontSize: 13.5,
  },
});
