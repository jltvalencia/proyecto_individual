import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNotifications } from './useNotifications';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { scheduleTaskAlert, cancelAlert } = useNotifications();

  // Carga inicial en useEffect
  useEffect(() => {
    let isCurrent = true;

    fetch(`${API_URL}/tasks`)
      .then((res) => res.json())
      .then((json) => {
        if (!isCurrent) return;
        if (json.ok && json.tasks) {
          setTasks(json.tasks);
        } else if (json.error) {
          console.warn('Error fetching tasks:', json.error);
        }
        setLoading(false);
      })
      .catch((err) => {
        if (!isCurrent) return;
        console.error('Error fetching tasks:', err);
        setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  // Recarga manual (Pull-to-refresh)
  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/tasks`);
      const json = await res.json();

      if (json.ok && json.tasks) {
        setTasks(json.tasks);
      } else if (json.error) {
        console.warn('Error fetching tasks:', json.error);
      }
    } catch (err) {
      console.error('Error fetching tasks:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // CREATE
  const addTask = async (newTask) => {
    const notificationId = await scheduleTaskAlert(newTask.title, newTask.due_date);

    try {
      const res = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newTask, notification_id: notificationId }),
      });
      const json = await res.json();

      if (json.ok && json.data) {
        setTasks((prev) =>
          [...prev, json.data].sort(
            (a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
          )
        );
        return { data: json.data, error: null };
      }
      return { data: null, error: { message: json.error } };
    } catch (err) {
      return { data: null, error: err };
    }
  };

  // UPDATE
  const updateTask = async (id, changes) => {
    const current = tasks.find((t) => t.id === id);
    if (!current) return;

    let notification_id = current.notification_id;
    const nextTitle = changes.title ?? current.title;
    const nextDueDate = changes.due_date ?? current.due_date;
    const nextCompleted = changes.is_completed ?? current.is_completed;

    if (!nextCompleted && (changes.due_date || changes.title)) {
      await cancelAlert(current.notification_id);
      notification_id = await scheduleTaskAlert(nextTitle, nextDueDate);
    }

    try {
      const res = await fetch(`${API_URL}/tasks`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, changes: { ...changes, notification_id } }),
      });
      const json = await res.json();

      if (json.ok && json.data) {
        setTasks((prev) =>
          prev
            .map((t) => (t.id === id ? json.data : t))
            .sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime())
        );
        return { data: json.data, error: null };
      }
      return { data: null, error: { message: json.error } };
    } catch (err) {
      return { data: null, error: err };
    }
  };

  // UPDATE (Completar / Reactivar)
  const toggleComplete = async (task) => {
    const nextStatus = !task.is_completed;
    let notification_id = null;

    if (nextStatus) {
      await cancelAlert(task.notification_id);
    } else {
      notification_id = await scheduleTaskAlert(task.title, task.due_date);
    }

    try {
      const res = await fetch(`${API_URL}/tasks`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: task.id,
          changes: { is_completed: nextStatus, notification_id },
        }),
      });
      const json = await res.json();

      if (json.ok && json.data) {
        setTasks((prev) => prev.map((t) => (t.id === task.id ? json.data : t)));
      }
    } catch (err) {
      console.error('Error toggling task:', err);
    }
  };

  // DELETE
  const deleteTask = async (id) => {
    const target = tasks.find((t) => t.id === id);
    await cancelAlert(target?.notification_id);

    try {
      const res = await fetch(`${API_URL}/tasks?id=${id}`, {
        method: 'DELETE',
      });
      const json = await res.json();

      if (json.ok) {
        setTasks((prev) => prev.filter((t) => t.id !== id));
      }
    } catch (err) {
      console.error('Error deleting task:', err);
    }
  };

  // Tarea pendiente que vence primero (las tareas ya vienen ordenadas por due_date ASC)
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