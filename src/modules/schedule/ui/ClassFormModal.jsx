import { useState } from 'react';
import { View, Text, Modal, TouchableOpacity, Linking, StyleSheet } from 'react-native';
import {
  WEEK_DAYS,
  CLASS_COLORS,
  DEFAULT_CLASS_START,
  DEFAULT_CLASS_END,
} from '../../../shared/constants/schedule';
import { UI_COLORS } from '../../../shared/constants/ui';
import { formatTimeShort } from '../../../shared/utils/dateTime';
import { validateClassForm } from '../../../shared/utils/validation';
import { Input, ChipSelector, FormModalCard } from '../../../shared/ui';
import { useLocation } from '../../peripherals/hooks/useLocation';
import { useSchedule } from '../hooks/useSchedule';

const DAY_OPTIONS = WEEK_DAYS.map((d) => ({ label: d.label, value: d.value }));

function mapBackendClassErrors(backendErrors = {}) {
  const mapped = {};
  if (backendErrors.subject) mapped.subject = backendErrors.subject;
  if (backendErrors.room) mapped.room = backendErrors.room;
  if (backendErrors.day_of_week) mapped.dayOfWeek = backendErrors.day_of_week;
  if (backendErrors.start_time) mapped.startTime = backendErrors.start_time;
  if (backendErrors.end_time) mapped.endTime = backendErrors.end_time;
  if (backendErrors.color) mapped.color = backendErrors.color;
  return mapped;
}

function ClassFormContent({
  initialClass,
  existingClasses,
  defaultDayOfWeek = 2,
  createTitle = 'Nueva Clase',
  onClose,
  onSave,
}) {
  const { classes: contextClasses } = useSchedule();
  const classesList = existingClasses ?? contextClasses;
  const {
    locating,
    error: gpsError,
    isBlocked: gpsBlocked,
    getCurrentPosition,
    clearError: clearGpsError,
  } = useLocation();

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
  const [latitude, setLatitude] = useState(
    typeof initialClass?.latitude === 'number' ? initialClass.latitude : null
  );
  const [longitude, setLongitude] = useState(
    typeof initialClass?.longitude === 'number' ? initialClass.longitude : null
  );
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  const clearFieldError = (field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (serverError) setServerError('');
  };

  const handleUseLocation = async () => {
    if (locating) return;
    clearGpsError();
    const point = await getCurrentPosition();
    if (point) {
      setLatitude(point.latitude);
      setLongitude(point.longitude);
    }
  };

  const handleSave = async () => {
    if (saving) return;
    setServerError('');

    const validation = validateClassForm(
      { subject, room, dayOfWeek, startTime, endTime, color },
      classesList,
      initialClass?.id ?? null
    );

    if (!validation.valid || !validation.payload) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      const payload = {
        ...validation.payload,
        latitude,
        longitude,
      };
      const result = await onSave(payload);
      if (result?.error) {
        if (result.error.errors) {
          setErrors(mapBackendClassErrors(result.error.errors));
        }
        setServerError(result.error.message || 'No se pudo guardar la clase.');
        return;
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const hasCoords = typeof latitude === 'number' && typeof longitude === 'number';

  return (
    <FormModalCard
      title={initialClass?.id ? 'Editar Clase' : createTitle}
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
        label="Materia"
        required
        value={subject}
        onChangeText={(val) => {
          setSubject(val);
          clearFieldError('subject');
        }}
        placeholder="Ej: Programación Móvil"
        maxLength={80}
        showCount
        error={errors.subject}
      />

      <Input
        label="Aula (opcional)"
        value={room}
        onChangeText={(val) => {
          setRoom(val);
          clearFieldError('room');
        }}
        placeholder="Ej: Lab 4"
        maxLength={60}
        error={errors.room}
      />

      <View style={styles.gpsBox}>
        <View style={styles.gpsHeader}>
          <Text style={styles.label}>Ubicación GPS del aula (opcional)</Text>
          {hasCoords ? (
            <TouchableOpacity
              onPress={() => {
                setLatitude(null);
                setLongitude(null);
                clearGpsError();
              }}
            >
              <Text style={styles.clearLink}>Quitar</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <TouchableOpacity
          activeOpacity={0.82}
          style={[styles.gpsBtn, locating && styles.gpsBtnDisabled]}
          onPress={handleUseLocation}
          disabled={locating}
        >
          <Text style={styles.gpsBtnText}>
            {locating ? '📡 Obteniendo coordenadas...' : '📍 Usar mi ubicación actual'}
          </Text>
        </TouchableOpacity>

        {hasCoords ? (
          <Text style={styles.coordsText}>
            Coordenadas: {latitude.toFixed(5)}, {longitude.toFixed(5)}
          </Text>
        ) : null}

        {gpsError ? (
          <View style={styles.gpsErrorWrap}>
            <Text style={styles.fieldErrorInline}>⚠️ {gpsError}</Text>
            {gpsBlocked ? (
              <TouchableOpacity onPress={() => void Linking.openSettings()}>
                <Text style={styles.settingsLink}>Abrir Ajustes</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}
      </View>

      <ChipSelector
        label="Día de la semana"
        options={DAY_OPTIONS}
        selectedValue={dayOfWeek}
        onSelect={(val) => {
          setDayOfWeek(val);
          clearFieldError('dayOfWeek');
          clearFieldError('startTime');
        }}
      />
      {errors.dayOfWeek ? <Text style={styles.fieldError}>{errors.dayOfWeek}</Text> : null}

      <View style={styles.timeRow}>
        <View style={styles.timeField}>
          <Input
            label="Inicio (HH:MM)"
            required
            value={startTime}
            onChangeText={(val) => {
              setStartTime(val);
              clearFieldError('startTime');
              clearFieldError('endTime');
            }}
            placeholder="08:00"
            keyboardType="numbers-and-punctuation"
            maxLength={5}
            error={errors.startTime}
          />
        </View>
        <View style={styles.timeField}>
          <Input
            label="Fin (HH:MM)"
            required
            value={endTime}
            onChangeText={(val) => {
              setEndTime(val);
              clearFieldError('endTime');
            }}
            placeholder="10:00"
            keyboardType="numbers-and-punctuation"
            maxLength={5}
            error={errors.endTime}
          />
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
              onPress={() => {
                setColor(c);
                clearFieldError('color');
              }}
            >
              {isSelected ? <Text style={styles.colorCheck}>✓</Text> : null}
            </TouchableOpacity>
          );
        })}
      </View>
      {errors.color ? <Text style={styles.fieldError}>{errors.color}</Text> : null}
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
  gpsBox: {
    marginBottom: 14,
  },
  gpsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  gpsBtn: {
    backgroundColor: UI_COLORS.accentSoft,
    borderWidth: 1.5,
    borderColor: UI_COLORS.accent,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  gpsBtnDisabled: {
    opacity: 0.65,
  },
  gpsBtnText: {
    color: UI_COLORS.accentDark,
    fontWeight: '800',
    fontSize: 13,
  },
  coordsText: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '700',
    color: UI_COLORS.successDark,
  },
  clearLink: {
    fontSize: 12,
    fontWeight: '800',
    color: UI_COLORS.danger,
    marginBottom: 8,
  },
  gpsErrorWrap: {
    marginTop: 6,
    gap: 4,
  },
  fieldErrorInline: {
    fontSize: 12,
    fontWeight: '700',
    color: UI_COLORS.dangerDark,
  },
  settingsLink: {
    fontSize: 12.5,
    fontWeight: '800',
    color: UI_COLORS.primaryVibrant,
    textDecorationLine: 'underline',
  },
  fieldError: {
    marginTop: -6,
    marginBottom: 10,
    fontSize: 12,
    fontWeight: '700',
    color: UI_COLORS.dangerDark,
  },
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
