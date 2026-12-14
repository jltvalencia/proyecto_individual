import { useMemo, useState } from 'react';
import { View, Modal, StyleSheet, Alert } from 'react-native';
import { DEFAULT_TASK_TIME } from '../../../shared/constants/schedule';
import {
  toLocalDateStr,
  toLocalTimeStr,
  getTomorrowDateStr,
  parseDateTimeInputs,
} from '../../../shared/utils/dateTime';
import { Input, ChipSelector, FormModalCard } from '../../../shared/ui';

function TaskFormContent({ initialTask, classes = [], onClose, onSave }) {
  const initialDue = initialTask ? new Date(initialTask.due_date) : null;

  const [title, setTitle] = useState(initialTask?.title ?? '');
  const [description, setDescription] = useState(initialTask?.description ?? '');
  const [classId, setClassId] = useState(initialTask?.class_id ?? null);
  const [dateStr, setDateStr] = useState(
    initialDue ? toLocalDateStr(initialDue) : getTomorrowDateStr()
  );
  const [timeStr, setTimeStr] = useState(
    initialDue ? toLocalTimeStr(initialDue) : DEFAULT_TASK_TIME
  );
  const [saving, setSaving] = useState(false);

  const subjectOptions = useMemo(
    () => [
      { label: 'General', value: null },
      ...classes.map((c) => ({ label: c.subject, value: c.id })),
    ],
    [classes]
  );

  const handleSave = async () => {
    if (saving) return;
    if (!title.trim()) {
      return Alert.alert('Error', 'Ingresa el título de la actividad.');
    }

    const { date: parsedDate, error } = parseDateTimeInputs(dateStr, timeStr);
    if (error || !parsedDate) {
      return Alert.alert('Fecha u hora inválida', error || 'Verifica los valores ingresados.');
    }

    const payload = {
      title: title.trim(),
      description: description.trim() || null,
      class_id: classId,
      due_date: parsedDate.toISOString(),
    };

    setSaving(true);
    try {
      const result = await onSave(payload);
      if (result?.error) {
        Alert.alert('Error', result.error.message || 'No se pudo guardar la actividad.');
        return;
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormModalCard
      title={initialTask ? 'Editar Actividad' : 'Nueva Actividad'}
      onClose={onClose}
      onSave={handleSave}
    >
      <Input
        label="Título"
        value={title}
        onChangeText={setTitle}
        placeholder="Ej: Taller de Base de Datos"
      />
      <Input
        label="Descripción (opcional)"
        value={description}
        onChangeText={setDescription}
        placeholder="Detalles de la entrega..."
      />

      <View style={styles.dateTimeRow}>
        <View style={styles.dateTimeField}>
          <Input
            label="Fecha (AAAA-MM-DD)"
            value={dateStr}
            onChangeText={setDateStr}
            placeholder="2026-11-20"
          />
        </View>
        <View style={styles.dateTimeField}>
          <Input
            label="Hora (HH:MM)"
            value={timeStr}
            onChangeText={setTimeStr}
            placeholder="18:00"
          />
        </View>
      </View>

      {classes.length > 0 ? (
        <ChipSelector
          label="Materia vinculada (opcional)"
          options={subjectOptions}
          selectedValue={classId}
          onSelect={setClassId}
        />
      ) : null}
    </FormModalCard>
  );
}

export function TaskFormModal({ visible, ...props }) {
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={props.onClose}>
      {visible ? <TaskFormContent {...props} /> : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  dateTimeRow: { flexDirection: 'row', gap: 10 },
  dateTimeField: { flex: 1 },
});
