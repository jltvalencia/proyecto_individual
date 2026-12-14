import { useMemo, useState } from 'react';
import { View, Text, Modal, StyleSheet } from 'react-native';
import { DEFAULT_TASK_TIME } from '../../../shared/constants/schedule';
import { UI_COLORS } from '../../../shared/constants/ui';
import {
  toLocalDateStr,
  toLocalTimeStr,
  getTomorrowDateStr,
} from '../../../shared/utils/dateTime';
import { validateTaskForm } from '../../../shared/utils/validation';
import { Input, ChipSelector, FormModalCard } from '../../../shared/ui';

function mapBackendTaskErrors(backendErrors = {}) {
  const mapped = {};
  if (backendErrors.title) mapped.title = backendErrors.title;
  if (backendErrors.description) mapped.description = backendErrors.description;
  if (backendErrors.due_date) mapped.dateStr = backendErrors.due_date;
  if (backendErrors.class_id) mapped.classId = backendErrors.class_id;
  return mapped;
}

function TaskFormContent({ initialTask, classes = [], onClose, onSave }) {
  const isEditing = Boolean(initialTask?.id);
  const initialDue = initialTask?.due_date ? new Date(initialTask.due_date) : null;

  const [title, setTitle] = useState(initialTask?.title ?? '');
  const [description, setDescription] = useState(initialTask?.description ?? '');
  const [classId, setClassId] = useState(initialTask?.class_id ?? null);
  const [dateStr, setDateStr] = useState(
    initialDue ? toLocalDateStr(initialDue) : getTomorrowDateStr()
  );
  const [timeStr, setTimeStr] = useState(
    initialDue ? toLocalTimeStr(initialDue) : DEFAULT_TASK_TIME
  );
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  const subjectOptions = useMemo(
    () => [
      { label: 'General', value: null },
      ...classes.map((c) => ({ label: c.subject, value: c.id })),
    ],
    [classes]
  );

  const clearFieldError = (field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (serverError) setServerError('');
  };

  const handleSave = async () => {
    if (saving) return;
    setServerError('');

    const validation = validateTaskForm(
      { title, description, dateStr, timeStr, classId },
      classes,
      { isEditing }
    );

    if (!validation.valid || !validation.payload) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      const result = await onSave(validation.payload);
      if (result?.error) {
        if (result.error.errors) {
          setErrors(mapBackendTaskErrors(result.error.errors));
        }
        setServerError(result.error.message || 'No se pudo guardar la actividad.');
        return;
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormModalCard
      title={isEditing ? 'Editar Actividad' : 'Nueva Actividad'}
      onClose={onClose}
      onSave={handleSave}
      saving={saving}
    >
      {serverError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>⚠️ {serverError}</Text>
        </View>
      ) : null}

      <Input
        label="Título"
        required
        value={title}
        onChangeText={(val) => {
          setTitle(val);
          clearFieldError('title');
        }}
        placeholder="Ej: Taller de Base de Datos"
        maxLength={120}
        showCount
        error={errors.title}
      />

      <Input
        label="Descripción (opcional)"
        value={description}
        onChangeText={(val) => {
          setDescription(val);
          clearFieldError('description');
        }}
        placeholder="Detalles de la entrega..."
        multiline
        numberOfLines={3}
        maxLength={500}
        showCount
        error={errors.description}
      />

      <View style={styles.dateTimeRow}>
        <View style={styles.dateTimeField}>
          <Input
            label="Fecha (AAAA-MM-DD)"
            required
            value={dateStr}
            onChangeText={(val) => {
              setDateStr(val);
              clearFieldError('dateStr');
            }}
            placeholder="2026-12-20"
            keyboardType="numbers-and-punctuation"
            maxLength={10}
            error={errors.dateStr}
          />
        </View>
        <View style={styles.dateTimeField}>
          <Input
            label="Hora (HH:MM)"
            required
            value={timeStr}
            onChangeText={(val) => {
              setTimeStr(val);
              clearFieldError('dateStr');
            }}
            placeholder="18:00"
            keyboardType="numbers-and-punctuation"
            maxLength={5}
            error={errors.dateStr ? ' ' : undefined}
          />
        </View>
      </View>

      {classes.length > 0 ? (
        <>
          <ChipSelector
            label="Materia vinculada (opcional)"
            options={subjectOptions}
            selectedValue={classId}
            onSelect={(val) => {
              setClassId(val);
              clearFieldError('classId');
            }}
          />
          {errors.classId ? <Text style={styles.fieldError}>{errors.classId}</Text> : null}
        </>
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
  errorBanner: {
    backgroundColor: UI_COLORS.dangerSoft,
    borderWidth: 1.5,
    borderColor: UI_COLORS.dangerBorder,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 12,
  },
  errorBannerText: {
    color: UI_COLORS.dangerDark,
    fontSize: 12.5,
    fontWeight: '700',
  },
  fieldError: {
    marginTop: -6,
    marginBottom: 10,
    fontSize: 12,
    fontWeight: '700',
    color: UI_COLORS.dangerDark,
  },
  dateTimeRow: { flexDirection: 'row', gap: 10 },
  dateTimeField: { flex: 1 },
});
