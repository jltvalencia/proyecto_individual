import { useState, useEffect, useCallback, useContext, useRef } from 'react';
import { Alert } from 'react-native';
import { ScheduleContext } from '../../../shared/context/contexts';
import {
  scheduleClassAlert,
  cancelAlert,
  notifySavedLocally,
} from '../../../shared/services/notificationsService';
import { parseHourMinute, sortClasses } from '../../../shared/utils/dateTime';
import { haptics } from '../../peripherals/container';
import {
  fetchClassesRequest,
  createClassRequest,
  updateClassRequest,
  deleteClassRequest,
} from '../services/scheduleService';

export function useScheduleState() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(false);

  const queryRef = useRef({ search: '', day: 0, page: 1 });

  const fetchClasses = useCallback(async ({ search, day, page = 1 } = {}) => {
    const nextSearch = search !== undefined ? search : queryRef.current.search;
    const nextDay = day !== undefined ? day : queryRef.current.day;
    queryRef.current = { search: nextSearch, day: nextDay, page };

    if (page > 1) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    setError(null);

    const { ok, classes: list, next, error: reqError } = await fetchClassesRequest({
      search: nextSearch,
      day: nextDay > 0 ? nextDay : undefined,
      page,
    });

    if (ok) {
      setClasses((prev) => (page > 1 ? sortClasses([...prev, ...list]) : sortClasses(list)));
      setHasMore(Boolean(next));
    } else if (reqError) {
      setError(reqError.message || 'No se pudo cargar el horario.');
      console.warn('Error fetching classes:', reqError.message || reqError);
    }

    setLoading(false);
    setLoadingMore(false);
  }, []);

  const loadMoreClasses = useCallback(() => {
    if (loading || loadingMore || !hasMore) return;
    return fetchClasses({ page: queryRef.current.page + 1 });
  }, [loading, loadingMore, hasMore, fetchClasses]);

  useEffect(() => {
    let isCurrent = true;
    fetchClassesRequest({ page: 1 }).then(({ ok, classes: list, next, error: reqError }) => {
      if (!isCurrent) return;
      if (ok) {
        setClasses(sortClasses(list));
        setHasMore(Boolean(next));
        setError(null);
      } else if (reqError) {
        setError(reqError.message || 'No se pudo cargar el horario.');
        console.warn('Error fetching classes:', reqError.message || reqError);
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

    const { ok, data, error: reqError } = await createClassRequest({
      ...newClass,
      notification_id: notificationId,
    });

    if (ok && data) {
      setClasses((prev) => sortClasses([...prev, data]));
      void haptics.success();
      void notifySavedLocally('📚 Clase guardada', `"${data.subject}" se agregó a tu horario.`);
      return { data, error: null };
    }

    await cancelAlert(notificationId);
    void haptics.error();
    return { data: null, error: reqError };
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

      const { ok, data, error: reqError } = await updateClassRequest(id, {
        ...changes,
        notification_id: notificationId,
      });

      if (ok && data) {
        setClasses((prev) => sortClasses(prev.map((c) => (c.id === id ? data : c))));
        void haptics.success();
        void notifySavedLocally('📚 Clase actualizada', `Se guardaron los cambios de "${data.subject}".`);
        return { data, error: null };
      }

      await cancelAlert(notificationId);
      void haptics.error();
      return { data: null, error: reqError };
    },
    [classes]
  );

  const deleteClass = useCallback(
    async (id) => {
      const target = classes.find((c) => c.id === id);
      await cancelAlert(target?.notification_id);

      const { ok, error: reqError } = await deleteClassRequest(id);
      if (ok) {
        setClasses((prev) => prev.filter((c) => c.id !== id));
        void haptics.tap();
        return { ok: true, error: null };
      }

      const message = reqError?.message || 'No se pudo eliminar la clase.';
      Alert.alert('Error', message);
      return { ok: false, error: reqError };
    },
    [classes]
  );

  return {
    classes,
    loading,
    loadingMore,
    hasMore,
    error,
    fetchClasses,
    loadMoreClasses,
    addClass,
    updateClass,
    deleteClass,
  };
}

export function useSchedule() {
  const ctx = useContext(ScheduleContext);
  if (!ctx) {
    throw new Error('useSchedule debe usarse dentro de AppDataProvider.');
  }
  return ctx;
}
