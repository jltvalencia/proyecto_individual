import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { UI_COLORS, CARD_SHADOW } from '../../../shared/constants/ui';
import { formatDueDate } from '../../../shared/utils/dateTime';
import { shareService } from '../../peripherals/container';

export function TaskItem({ task, subjectName, onToggle, onEdit, onDelete }) {
  const formattedDue = formatDueDate(task.due_date);
  const isCompleted = task.is_completed;

  return (
    <View
      style={[
        styles.row,
        isCompleted ? styles.rowCompleted : styles.rowPending,
      ]}
    >
      <TouchableOpacity
        style={[styles.checkbox, isCompleted && styles.checked]}
        onPress={() => onToggle(task)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isCompleted }}
      >
        {isCompleted ? <Text style={styles.checkMark}>✓</Text> : null}
      </TouchableOpacity>

      {task.photo_url ? (
        <Image source={{ uri: task.photo_url }} style={styles.thumb} resizeMode="cover" />
      ) : null}

      <TouchableOpacity style={styles.content} onPress={() => onEdit(task)}>
        <Text style={[styles.title, isCompleted && styles.completedText]}>
          {task.title}
        </Text>
        {task.description ? (
          <Text style={[styles.desc, isCompleted && styles.completedDesc]} numberOfLines={2}>
            {task.description}
          </Text>
        ) : null}
        <View style={styles.metaRow}>
          {subjectName ? (
            <View style={styles.subjectPill}>
              <Text style={styles.subjectPillText}>📚 {subjectName}</Text>
            </View>
          ) : null}
          <View style={styles.duePill}>
            <Text style={styles.duePillText}>🕒 {formattedDue}</Text>
          </View>
        </View>
      </TouchableOpacity>

      <View style={styles.actions}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => void shareService.shareTask(task, subjectName)}
          style={styles.shareBtn}
          accessibilityLabel="Compartir actividad"
        >
          <Text style={styles.shareText}>📤</Text>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onEdit(task)}
          style={styles.editBtn}
        >
          <Text style={styles.editText}>Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onDelete(task.id, task.title)}
          style={styles.delBtn}
        >
          <Text style={styles.delText}>✕</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: UI_COLORS.surface,
    padding: 14,
    borderRadius: 18,
    marginBottom: 12,
    borderLeftWidth: 5,
    borderWidth: 1,
    ...CARD_SHADOW,
  },
  rowPending: {
    borderLeftColor: UI_COLORS.primaryVibrant,
    borderColor: UI_COLORS.borderLight,
  },
  rowCompleted: {
    borderLeftColor: UI_COLORS.success,
    borderColor: UI_COLORS.successBorder,
    backgroundColor: '#FAFFFD',
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2.5,
    borderColor: UI_COLORS.primaryVibrant,
    backgroundColor: UI_COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  checked: {
    backgroundColor: UI_COLORS.success,
    borderColor: UI_COLORS.success,
  },
  checkMark: { color: UI_COLORS.surface, fontWeight: '900', fontSize: 14 },
  thumb: {
    width: 44,
    height: 44,
    borderRadius: 10,
    marginRight: 10,
    backgroundColor: UI_COLORS.surfaceMuted,
  },
  content: { flex: 1, paddingRight: 8 },
  title: { fontSize: 15.5, fontWeight: '800', color: UI_COLORS.textPrimary },
  desc: { fontSize: 13, color: UI_COLORS.textSubtle, marginTop: 3 },
  completedText: { textDecorationLine: 'line-through', color: UI_COLORS.textPlaceholder },
  completedDesc: { color: UI_COLORS.textPlaceholder },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 7,
  },
  subjectPill: {
    backgroundColor: UI_COLORS.accentSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  subjectPillText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: UI_COLORS.accentDark,
  },
  duePill: {
    backgroundColor: UI_COLORS.surfaceMuted,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  duePillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: UI_COLORS.textSecondary,
  },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  shareBtn: {
    backgroundColor: UI_COLORS.accentSoft,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  shareText: { fontSize: 12 },
  editBtn: {
    backgroundColor: UI_COLORS.primaryLight,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  delBtn: {
    backgroundColor: UI_COLORS.dangerSoft,
    paddingVertical: 6,
    paddingHorizontal: 9,
    borderRadius: 10,
  },
  editText: { color: UI_COLORS.primary, fontWeight: '800', fontSize: 12 },
  delText: { color: UI_COLORS.danger, fontSize: 13, fontWeight: '800' },
});
