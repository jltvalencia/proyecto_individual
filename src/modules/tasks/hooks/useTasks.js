import { useState, useEffect, useMemo, useCallback, useContext } from 'react';
import { Alert } from 'react-native';
import { TasksContext } from '../../../shared/context/contexts';
import { scheduleTaskAlert, cancelAlert } from '../../../shared/services/notificationsService';
import { sortTasks } from '../../../shared/utils/dateTime';
import {
  fetchTasksRequest,
  createTaskRequest,
  updateTaskRequest,
  deleteTaskRequest,
} from '../services/tasksService';

export function useTasksState() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    const { ok, tasks: list, error } = await fetchTasksRequest();
    if (ok) {
      setTasks(list);
    } else if (error) {
      console.warn('Error fetching tasks:', error.message || error);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let isCurrent = true;
    fetchTasksRequest().then(({ ok, tasks: list, error }) => {
      if (!isCurrent) return;
      if (ok) {
        setTasks(list);
      } else if (error) {
        console.warn('Error fetching tasks:', error.message || error);
      }
      setLoading(false);
    });
    return () => {
      isCurrent = false;
    };
  }, []);

  const addTask = useCallback(async (newTask) => {
    const notificationId = await scheduleTaskAlert(newTask.title, newTask.due_date);

    const { ok, data, error } = await createTaskRequest({
      ...newTask,
      notification_id: notificationId,
    });

    if (ok && data) {
      setTasks((prev) => sortTasks([...prev, data]));
      return { data, error: null };
    }

    await cancelAlert(notificationId);
    return { data: null, error };
  }, []);

  const updateTask = useCallback(
    async (id, changes) => {
      const current = tasks.find((t) => t.id === id);
      if (!current) return { data: null, error: { message: 'Actividad no encontrada.' } };

      let notificationId = current.notification_id;
      const nextTitle = changes.title ?? current.title;
      const nextDueDate = changes.due_date ?? current.due_date;
      const nextCompleted = changes.is_completed ?? current.is_completed;
      let rescheduled = false;

      if (!nextCompleted && (changes.due_date || changes.title)) {
        await cancelAlert(current.notification_id);
        notificationId = await scheduleTaskAlert(nextTitle, nextDueDate);
        rescheduled = true;
      }

      const { ok, data, error } = await updateTaskRequest(id, {
        ...changes,
        notification_id: notificationId,
      });

      if (ok && data) {
        setTasks((prev) => sortTasks(prev.map((t) => (t.id === id ? data : t))));
        return { data, error: null };
      }

      if (rescheduled) {
        await cancelAlert(notificationId);
      }
      return { data: null, error };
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

    const { ok, data, error } = await updateTaskRequest(task.id, {
      is_completed: nextStatus,
      notification_id: notificationId,
    });

    if (ok && data) {
      setTasks((prev) => prev.map((t) => (t.id === task.id ? data : t)));
      return { ok: true, error: null };
    }

    if (!nextStatus) {
      await cancelAlert(notificationId);
    }
    Alert.alert('Error', error?.message || 'No se pudo actualizar el estado de la actividad.');
    return { ok: false, error };
  }, []);

  const deleteTask = useCallback(
    async (id) => {
      const target = tasks.find((t) => t.id === id);
      await cancelAlert(target?.notification_id);

      const { ok, error } = await deleteTaskRequest(id);
      if (ok) {
        setTasks((prev) => prev.filter((t) => t.id !== id));
        return { ok: true, error: null };
      }

      Alert.alert('Error', error?.message || 'No se pudo eliminar la actividad.');
      return { ok: false, error };
    },
    [tasks]
  );

  const nextUrgentTask = useMemo(() => {
    return tasks.find((t) => !t.is_completed) || null;
  }, [tasks]);

  return {
    tasks,
    loading,
    nextUrgentTask,
    fetchTasks,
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
