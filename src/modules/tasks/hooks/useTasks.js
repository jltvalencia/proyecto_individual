import { useState, useEffect, useMemo, useCallback, useContext, useRef } from 'react';
import { Alert } from 'react-native';
import { TasksContext } from '../../../shared/context/contexts';
import {
  scheduleTaskAlert,
  cancelAlert,
  notifySavedLocally,
} from '../../../shared/services/notificationsService';
import { sortTasks } from '../../../shared/utils/dateTime';
import { haptics } from '../../peripherals/container';
import {
  fetchTasksRequest,
  createTaskRequest,
  updateTaskRequest,
  deleteTaskRequest,
  uploadTaskPhotoRequest,
} from '../services/tasksService';

export function useTasksState() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(false);

  const queryRef = useRef({ search: '', status: 'all', page: 1 });

  const fetchTasks = useCallback(async ({ search, status, page = 1 } = {}) => {
    const nextSearch = search !== undefined ? search : queryRef.current.search;
    const nextStatus = status !== undefined ? status : queryRef.current.status;
    queryRef.current = { search: nextSearch, status: nextStatus, page };

    if (page > 1) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    setError(null);

    const { ok, tasks: list, next, error: reqError } = await fetchTasksRequest({
      search: nextSearch,
      status: nextStatus,
      page,
    });

    if (ok) {
      setTasks((prev) => (page > 1 ? sortTasks([...prev, ...list]) : sortTasks(list)));
      setHasMore(Boolean(next));
    } else if (reqError) {
      setError(reqError.message || 'No se pudieron cargar las actividades.');
      console.warn('Error fetching tasks:', reqError.message || reqError);
    }

    setLoading(false);
    setLoadingMore(false);
  }, []);

  const loadMoreTasks = useCallback(() => {
    if (loading || loadingMore || !hasMore) return;
    return fetchTasks({ page: queryRef.current.page + 1 });
  }, [loading, loadingMore, hasMore, fetchTasks]);

  useEffect(() => {
    let isCurrent = true;
    fetchTasksRequest({ page: 1 }).then(({ ok, tasks: list, next, error: reqError }) => {
      if (!isCurrent) return;
      if (ok) {
        setTasks(sortTasks(list));
        setHasMore(Boolean(next));
        setError(null);
      } else if (reqError) {
        setError(reqError.message || 'No se pudieron cargar las actividades.');
        console.warn('Error fetching tasks:', reqError.message || reqError);
      }
      setLoading(false);
    });
    return () => {
      isCurrent = false;
    };
  }, []);

  const addTask = useCallback(async (newTask, pendingPhoto = null) => {
    const notificationId = await scheduleTaskAlert(newTask.title, newTask.due_date);

    const { ok, data, error: reqError } = await createTaskRequest({
      ...newTask,
      notification_id: notificationId,
    });

    if (!ok || !data) {
      await cancelAlert(notificationId);
      void haptics.error();
      return { data: null, error: reqError };
    }

    let finalTask = data;
    if (pendingPhoto) {
      const photoRes = await uploadTaskPhotoRequest(data.id, pendingPhoto);
      if (!photoRes.ok || !photoRes.data) {
        // La tarea ya se creó en el servidor: la guardamos en estado para que el reintento actualice
        setTasks((prev) => sortTasks([...prev, data]));
        void haptics.error();
        return { data, error: photoRes.error, partialSaved: true };
      }
      finalTask = photoRes.data;
    }

    setTasks((prev) => sortTasks([...prev, finalTask]));
    void haptics.success();
    void notifySavedLocally('✅ Actividad guardada', `"${finalTask.title}" quedó registrada.`);
    return { data: finalTask, error: null };
  }, []);

  const updateTask = useCallback(
    async (id, changes, pendingPhoto = null) => {
      const current = tasks.find((t) => t.id === id);

      let notificationId = current?.notification_id ?? null;
      const nextTitle = changes.title ?? current?.title ?? '';
      const nextDueDate = changes.due_date ?? current?.due_date;
      const nextCompleted = changes.is_completed ?? current?.is_completed ?? false;
      let rescheduled = false;

      if (!nextCompleted && nextDueDate && (changes.due_date || changes.title)) {
        await cancelAlert(notificationId);
        notificationId = await scheduleTaskAlert(nextTitle, nextDueDate);
        rescheduled = true;
      }

      const { ok, data, error: reqError } = await updateTaskRequest(id, {
        ...changes,
        ...(notificationId !== undefined ? { notification_id: notificationId } : {}),
      });

      if (!ok || !data) {
        if (rescheduled) {
          await cancelAlert(notificationId);
        }
        void haptics.error();
        return { data: null, error: reqError };
      }

      let finalTask = data;
      if (pendingPhoto) {
        const photoRes = await uploadTaskPhotoRequest(id, pendingPhoto);
        if (!photoRes.ok || !photoRes.data) {
          setTasks((prev) => sortTasks(prev.map((t) => (t.id === id ? data : t))));
          void haptics.error();
          return { data, error: photoRes.error, partialSaved: true };
        }
        finalTask = photoRes.data;
      }

      setTasks((prev) =>
        sortTasks(
          prev.some((t) => t.id === id)
            ? prev.map((t) => (t.id === id ? finalTask : t))
            : [...prev, finalTask]
        )
      );
      void haptics.success();
      void notifySavedLocally('✅ Actividad actualizada', `Se guardaron los cambios de "${finalTask.title}".`);
      return { data: finalTask, error: null };
    },
    [tasks]
  );

  const toggleComplete = useCallback(async (task) => {
    const nextStatus = !task.is_completed;
    let notificationId = null;

    if (nextStatus) {
      await cancelAlert(task.notification_id);
    } else {
      notificationId = await scheduleTaskAlert(task.title, task.due_date);
    }

    const { ok, data, error: reqError } = await updateTaskRequest(task.id, {
      is_completed: nextStatus,
      notification_id: notificationId,
    });

    if (ok && data) {
      setTasks((prev) => prev.map((t) => (t.id === task.id ? data : t)));
      void haptics.tap();
      return { ok: true, error: null };
    }

    if (!nextStatus) {
      await cancelAlert(notificationId);
    }
    Alert.alert('Error', reqError?.message || 'No se pudo actualizar el estado de la actividad.');
    return { ok: false, error: reqError };
  }, []);

  const deleteTask = useCallback(
    async (id) => {
      const target = tasks.find((t) => t.id === id);
      await cancelAlert(target?.notification_id);

      const { ok, error: reqError } = await deleteTaskRequest(id);
      if (ok) {
        setTasks((prev) => prev.filter((t) => t.id !== id));
        void haptics.tap();
        return { ok: true, error: null };
      }

      Alert.alert('Error', reqError?.message || 'No se pudo eliminar la actividad.');
      return { ok: false, error: reqError };
    },
    [tasks]
  );

  const nextUrgentTask = useMemo(() => {
    return tasks.find((t) => !t.is_completed) || null;
  }, [tasks]);

  return {
    tasks,
    loading,
    loadingMore,
    hasMore,
    error,
    nextUrgentTask,
    fetchTasks,
    loadMoreTasks,
    addTask,
    updateTask,
    toggleComplete,
    deleteTask,
  };
}

export function useTasks() {
  const ctx = useContext(TasksContext);
  if (!ctx) {
    throw new Error('useTasks debe usarse dentro de AppDataProvider.');
  }
  return ctx;
}
