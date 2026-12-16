import { useMemo, useRef, useState } from 'react';
import { View, Text, Modal, TouchableOpacity, Image, Linking, StyleSheet } from 'react-native';
import { DEFAULT_TASK_TIME } from '../../../shared/constants/schedule';
import { UI_COLORS } from '../../../shared/constants/ui';
import {
  toLocalDateStr,
  toLocalTimeStr,
  getTomorrowDateStr,
} from '../../../shared/utils/dateTime';
import { validateTaskForm } from '../../../shared/utils/validation';
import { Input, ChipSelector, FormModalCard } from '../../../shared/ui';
import { usePhotoPicker } from '../../peripherals/hooks/usePhotoPicker';

function mapBackendTaskErrors(backendErrors = {}) {
  const mapped = {};
  if (backendErrors.title) mapped.title = backendErrors.title;
  if (backendErrors.description) mapped.description = backendErrors.description;
  if (backendErrors.due_date) mapped.dateStr = backendErrors.due_date;
  if (backendErrors.class_id) mapped.classId = backendErrors.class_id;
  return mapped;
}

function TaskFormContent({ initialTask, classes = [], onClose, onSave }) {
  const savedIdRef = useRef(initialTask?.id ?? null);
  const isEditing = Boolean(savedIdRef.current);
  const initialDue = initialTask?.due_date ? new Date(initialTask.due_date) : null;

  const {
    picking,
    error: photoError,
    isBlocked: photoBlocked,
    pickPhoto,
    clearError: clearPhotoError,
  } = usePhotoPicker();

  const [title, setTitle] = useState(initialTask?.title ?? '');
  const [description, setDescription] = useState(initialTask?.description ?? '');
  const [classId, setClassId] = useState(initialTask?.class_id ?? null);
  const [dateStr, setDateStr] = useState(
    initialDue ? toLocalDateStr(initialDue) : getTomorrowDateStr()
  );
  const [timeStr, setTimeStr] = useState(
    initialDue ? toLocalTimeStr(initialDue) : DEFAULT_TASK_TIME
  );
  const [pendingPhoto, setPendingPhoto] = useState(null);
  const [currentPhotoUrl, setCurrentPhotoUrl] = useState(initialTask?.photo_url ?? null);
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

  const handlePickPhoto = async (origin) => {
    if (picking) return;
    clearPhotoError();
    const chosen = await pickPhoto(origin);
    if (chosen) {
      setPendingPhoto(chosen);
    }
  };

  const handleSave = async () => {
    if (saving) return;
    setServerError('');

    const validation = validateTaskForm(
      { title, description, dateStr, timeStr, classId },
      classes,
      { isEditing: Boolean(savedIdRef.current) }
    );

    if (!validation.valid || !validation.payload) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      const result = await onSave(validation.payload, pendingPhoto);
      if (result?.data?.id) {
        savedIdRef.current = result.data.id;
      }

      if (result?.error) {
        if (result.error.errors) {
          setErrors(mapBackendTaskErrors(result.error.errors));
        }
        setServerError(
          result.partialSaved
            ? `La actividad se guardó, pero la foto falló: ${result.error.message}`
            : result.error.message || 'No se pudo guardar la actividad.'
        );
        return;
      }

      setPendingPhoto(null);
      if (result?.data?.photo_url) {
        setCurrentPhotoUrl(result.data.photo_url);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const previewUri = pendingPhoto?.uri || currentPhotoUrl;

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

      <View style={styles.photoSection}>
        <View style={styles.photoHeader}>
          <Text style={styles.label}>Foto de apunte o pizarra (opcional)</Text>
          {pendingPhoto ? (
            <TouchableOpacity onPress={() => setPendingPhoto(null)}>
              <Text style={styles.clearLink}>Quitar</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.photoActions}>
          <TouchableOpacity
            activeOpacity={0.82}
            style={[styles.photoBtn, picking && styles.photoBtnDisabled]}
            onPress={() => void handlePickPhoto('camera')}
            disabled={picking}
          >
            <Text style={styles.photoBtnText}>📷 Cámara</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.82}
            style={[styles.photoBtn, picking && styles.photoBtnDisabled]}
            onPress={() => void handlePickPhoto('gallery')}
            disabled={picking}
          >
            <Text style={styles.photoBtnText}>🖼️ Galería</Text>
          </TouchableOpacity>
        </View>

        {previewUri ? (
          <View style={styles.previewWrap}>
            <Image source={{ uri: previewUri }} style={styles.previewImg} resizeMode="cover" />
            <Text style={styles.previewHint}>
              {pendingPhoto
                ? 'Foto lista: se subirá al pulsar Guardar.'
                : 'Foto actual guardada.'}
            </Text>
          </View>
        ) : null}

        {photoError ? (
          <View style={styles.photoErrorWrap}>
            <Text style={styles.fieldErrorInline}>⚠️ {photoError}</Text>
            {photoBlocked ? (
              <TouchableOpacity onPress={() => void Linking.openSettings()}>
                <Text style={styles.settingsLink}>Abrir Ajustes</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}
      </View>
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
  label: { fontSize: 13, fontWeight: '800', color: UI_COLORS.textSecondary, marginBottom: 8 },
  photoSection: { marginTop: 4, marginBottom: 10 },
  photoHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  clearLink: { fontSize: 12, fontWeight: '800', color: UI_COLORS.danger, marginBottom: 8 },
  photoActions: { flexDirection: 'row', gap: 10 },
  photoBtn: {
    flex: 1,
    backgroundColor: UI_COLORS.primaryLight,
    borderWidth: 1.5,
    borderColor: UI_COLORS.primaryBorder,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  photoBtnDisabled: { opacity: 0.6 },
  photoBtnText: { color: UI_COLORS.primary, fontWeight: '800', fontSize: 13 },
  previewWrap: { marginTop: 10, alignItems: 'center', gap: 6 },
  previewImg: { width: '100%', height: 140, borderRadius: 14, backgroundColor: UI_COLORS.surfaceMuted },
  previewHint: { fontSize: 11.5, fontWeight: '700', color: UI_COLORS.textSubtle },
  photoErrorWrap: { marginTop: 6, gap: 4 },
  fieldErrorInline: { fontSize: 12, fontWeight: '700', color: UI_COLORS.dangerDark },
  settingsLink: {
    fontSize: 12.5,
    fontWeight: '800',
    color: UI_COLORS.primaryVibrant,
    textDecorationLine: 'underline',
  },
});
