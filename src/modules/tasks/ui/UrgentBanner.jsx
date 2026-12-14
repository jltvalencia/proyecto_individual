import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { UI_COLORS, HERO_SHADOW } from '../../../shared/constants/ui';
import { formatDueDate } from '../../../shared/utils/dateTime';

export function UrgentBanner({ task }) {
  const [currentTimestamp] = useState(() => Date.now());

  if (!task) {
    return (
      <View style={[styles.card, styles.okCard]}>
        <View style={[styles.orbTopRight, styles.orbOk]} />
        <View style={styles.badgePill}>
          <Text style={styles.badgeText}>✨ TODO AL DÍA</Text>
        </View>
        <Text style={styles.okTitle}>🎉 Sin entregas urgentes</Text>
        <Text style={styles.subtitle}>Todas tus actividades pendientes están bajo control.</Text>
      </View>
    );
  }

  const dueDate = new Date(task.due_date);
  const isOverdue = dueDate.getTime() < currentTimestamp;
  const due = formatDueDate(task.due_date);

  return (
    <View style={[styles.card, isOverdue ? styles.overdueCard : styles.urgentCard]}>
      <View
        style={[
          styles.orbTopRight,
          isOverdue ? styles.orbOverdue : styles.orbUrgent,
        ]}
      />
      <View style={styles.badgePill}>
        <Text style={styles.badgeText}>
          {isOverdue ? '⚠️ ACTIVIDAD VENCIDA' : '🔥 VENCE PRIMERO'}
        </Text>
      </View>
      <Text style={styles.title}>{task.title}</Text>
      <Text style={styles.dueText}>
        {isOverdue ? `Venció: ${due}` : `Límite: ${due}`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 18,
    borderRadius: 20,
    marginBottom: 18,
    overflow: 'hidden',
    ...HERO_SHADOW,
  },
  urgentCard: {
    backgroundColor: '#EA580C',
    shadowColor: '#EA580C',
  },
  overdueCard: {
    backgroundColor: '#E11D48',
    shadowColor: '#E11D48',
  },
  okCard: {
    backgroundColor: '#059669',
    shadowColor: '#059669',
  },
  orbTopRight: {
    position: 'absolute',
    width: 118,
    height: 118,
    borderRadius: 59,
    top: -36,
    right: -24,
    opacity: 0.25,
  },
  orbUrgent: { backgroundColor: '#FDE047' },
  orbOverdue: { backgroundColor: '#FB7185' },
  orbOk: { backgroundColor: '#6EE7B7' },
  badgePill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '900',
    color: UI_COLORS.surface,
    letterSpacing: 0.6,
  },
  title: {
    fontSize: 19,
    fontWeight: '900',
    color: UI_COLORS.surface,
  },
  dueText: {
    fontSize: 13.5,
    color: 'rgba(255, 255, 255, 0.92)',
    marginTop: 5,
    fontWeight: '700',
  },
  okTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: UI_COLORS.surface,
  },
  subtitle: {
    fontSize: 13.5,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 4,
    fontWeight: '600',
  },
});
