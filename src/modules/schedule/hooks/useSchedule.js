import { useState, useEffect, useCallback, useContext } from 'react';
import { Alert } from 'react-native';
import { ScheduleContext } from '../../../shared/context/contexts';
import { scheduleClassAlert, cancelAlert } from '../../../shared/services/notificationsService';
import { parseHourMinute, sortClasses } from '../../../shared/utils/dateTime';
import {
  fetchClassesRequest,
  createClassRequest,
  updateClassRequest,
  deleteClassRequest,
} from '../services/scheduleService';

export function useScheduleState() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchClasses = useCallback(async () => {
    setLoading(true);
    const { ok, classes: list, error } = await fetchClassesRequest();
    if (ok) {
      setClasses(list);
    } else if (error) {
      console.warn('Error fetching classes:', error.message || error);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let isCurrent = true;
    fetchClassesRequest().then(({ ok, classes: list, error }) => {
      if (!isCurrent) return;
      if (ok) {
        setClasses(list);
      } else if (error) {
        console.warn('Error fetching classes:', error.message || error);
      }
      setLoading(false);
    });
    return () => {
      isCurrent = false;
    };
  }, []);

  const addClass = useCallback(async (newClass) => {
    const { hour, minute } = parseHourMinute(newClass.start_time);
    const notificationId = await scheduleClassAlert(
      newClass.subject,
      newClass.room || '',
      newClass.day_of_week,
      hour,
      minute
    );

    const { ok, data, error } = await createClassRequest({
      ...newClass,
      notification_id: notificationId,
    });

    if (ok && data) {
      setClasses((prev) => sortClasses([...prev, data]));
      return { data, error: null };
    }

    await cancelAlert(notificationId);
    return { data: null, error };
  }, []);

  const updateClass = useCallback(
    async (id, changes) => {
      const current = classes.find((c) => c.id === id);
      if (!current) return { data: null, error: { message: 'Clase no encontrada.' } };

      await cancelAlert(current.notification_id);

      const merged = { ...current, ...changes };
      const { hour, minute } = parseHourMinute(merged.start_time);
      const notificationId = await scheduleClassAlert(
        merged.subject,
        merged.room || '',
        merged.day_of_week,
        hour,
        minute
      );

      const { ok, data, error } = await updateClassRequest(id, {
        ...changes,
        notification_id: notificationId,
      });

      if (ok && data) {
        setClasses((prev) => sortClasses(prev.map((c) => (c.id === id ? data : c))));
        return { data, error: null };
      }

      await cancelAlert(notificationId);
      return { data: null, error };
    },
    [classes]
  );

  const deleteClass = useCallback(
    async (id) => {
      const target = classes.find((c) => c.id === id);
      await cancelAlert(target?.notification_id);

      const { ok, error } = await deleteClassRequest(id);
      if (ok) {
        setClasses((prev) => prev.filter((c) => c.id !== id));
        return { ok: true, error: null };
      }

      const message = error?.message || 'No se pudo eliminar la clase.';
      Alert.alert('Error', message);
      return { ok: false, error };
    },
    [classes]
  );

  return { classes, loading, fetchClasses, addClass, updateClass, deleteClass };
}

export function useSchedule() {
  const ctx = useContext(ScheduleContext);
  if (!ctx) {
    throw new Error('useSchedule debe usarse dentro de AppDataProvider.');
  }
  return ctx;
}
