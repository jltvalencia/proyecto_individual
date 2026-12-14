import { useState } from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import {
  WEEK_DAYS,
  CLASS_COLORS,
  DEFAULT_CLASS_START,
  DEFAULT_CLASS_END,
} from '../../../shared/constants/schedule';
import { UI_COLORS } from '../../../shared/constants/ui';
import { formatTimeShort, normalizeTimeStr } from '../../../shared/utils/dateTime';
import { Input, ChipSelector, FormModalCard } from '../../../shared/ui';

const DAY_OPTIONS = WEEK_DAYS.map((d) => ({ label: d.label, value: d.value }));

function ClassFormContent({
  initialClass,
  defaultDayOfWeek = 2,
  createTitle = 'Nueva Clase',
  onClose,
  onSave,
}) {
  const [subject, setSubject] = useState(initialClass?.subject ?? '');
  const [room, setRoom] = useState(initialClass?.room ?? '');
  const [dayOfWeek, setDayOfWeek] = useState(initialClass?.day_of_week ?? defaultDayOfWeek);
  const [startTime, setStartTime] = useState(
    formatTimeShort(initialClass?.start_time, DEFAULT_CLASS_START)
  );
  const [endTime, setEndTime] = useState(
    formatTimeShort(initialClass?.end_time, DEFAULT_CLASS_END)
  );
  const [color, setColor] = useState(initialClass?.color || CLASS_COLORS[0]);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (saving) return;
    if (!subject.trim()) {
      return Alert.alert('Error', 'Ingresa el nombre de la materia.');
    }

    const normalizedStart = normalizeTimeStr(startTime);
    const normalizedEnd = normalizeTimeStr(endTime);
    if (!normalizedStart || !normalizedEnd) {
      return Alert.alert('Formato inválido', 'Usa el formato HH:MM para la hora de inicio y fin.');
    }

    const payload = {
      subject: subject.trim(),
      room: room.trim() || null,
      day_of_week: dayOfWeek,
      start_time: `${normalizedStart}:00`,
      end_time: `${normalizedEnd}:00`,
      color,
    };

    setSaving(true);
    try {
      const result = await onSave(payload);
      if (result?.error) {
        Alert.alert('Error', result.error.message || 'No se pudo guardar la clase.');
        return;
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormModalCard
      title={initialClass ? 'Editar Clase' : createTitle}
      onClose={onClose}
      onSave={handleSave}
    >
      <Input label="Materia" value={subject} onChangeText={setSubject} placeholder="Ej: Programación Móvil" />
      <Input label="Aula (opcional)" value={room} onChangeText={setRoom} placeholder="Ej: Lab 4" />

      <ChipSelector
        label="Día de la semana"
        options={DAY_OPTIONS}
        selectedValue={dayOfWeek}
        onSelect={setDayOfWeek}
      />

      <View style={styles.timeRow}>
        <View style={styles.timeField}>
          <Input label="Inicio (HH:MM)" value={startTime} onChangeText={setStartTime} placeholder="08:00" />
        </View>
        <View style={styles.timeField}>
          <Input label="Fin (HH:MM)" value={endTime} onChangeText={setEndTime} placeholder="10:00" />
        </View>
      </View>

      <Text style={styles.label}>Color identificador</Text>
      <View style={styles.colorRow}>
        {CLASS_COLORS.map((c) => {
          const isSelected = color === c;
          return (
            <TouchableOpacity
              key={c}
              activeOpacity={0.82}
              style={[styles.colorDot, { backgroundColor: c }, isSelected && styles.colorSelected]}
              onPress={() => setColor(c)}
            >
              {isSelected ? <Text style={styles.colorCheck}>✓</Text> : null}
            </TouchableOpacity>
          );
        })}
      </View>
    </FormModalCard>
  );
}

export function ClassFormModal({ visible, ...props }) {
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={props.onClose}>
      {visible ? <ClassFormContent {...props} /> : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  timeRow: { flexDirection: 'row', gap: 10 },
  timeField: { flex: 1 },
  label: { fontSize: 13, fontWeight: '800', color: UI_COLORS.textSecondary, marginBottom: 8 },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 },
  colorDot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorSelected: {
    borderWidth: 3,
    borderColor: UI_COLORS.textPrimary,
    transform: [{ scale: 1.08 }],
  },
  colorCheck: {
    color: UI_COLORS.surface,
    fontWeight: '900',
    fontSize: 15,
  },
});
