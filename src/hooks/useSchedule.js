import { useState, useEffect, useCallback } from 'react';
import { useNotifications } from './useNotifications';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export function useSchedule() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const { scheduleClassAlert, cancelAlert } = useNotifications();

  const parseHourMinute = (time) => {
    if (!time) return { hour: 8, minute: 0 };
    const [h, m] = time.split(':').map(Number);
    return { hour: isNaN(h) ? 8 : h, minute: isNaN(m) ? 0 : m };
  };

  // Carga inicial en useEffect
  useEffect(() => {
    let isCurrent = true;

    fetch(`${API_URL}/classes`)
      .then((res) => res.json())
      .then((json) => {
        if (!isCurrent) return;
        if (json.ok && json.classes) {
          setClasses(json.classes);
        } else if (json.error) {
          console.warn('Error fetching classes:', json.error);
        }
        setLoading(false);
      })
      .catch((err) => {
        if (!isCurrent) return;
        console.error('Error fetching classes:', err);
        setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  // Recarga manual (Pull-to-refresh)
  const fetchClasses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/classes`);
      const json = await res.json();

      if (json.ok && json.classes) {
        setClasses(json.classes);
      } else if (json.error) {
        console.warn('Error fetching classes:', json.error);
      }
    } catch (err) {
      console.error('Error fetching classes:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // CREATE
  const addClass = async (newClass) => {
    const { hour, minute } = parseHourMinute(newClass.start_time);
    const notificationId = await scheduleClassAlert(
      newClass.subject,
      newClass.room || '',
      newClass.day_of_week,
      hour,
      minute
    );

    try {
      const res = await fetch(`${API_URL}/classes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newClass, notification_id: notificationId }),
      });
      const json = await res.json();

      if (json.ok && json.data) {
        setClasses((prev) =>
          [...prev, json.data].sort((a, b) => a.start_time.localeCompare(b.start_time))
        );
        return { data: json.data, error: null };
      }
      return { data: null, error: { message: json.error } };
    } catch (err) {
      return { data: null, error: err };
    }
  };

  // UPDATE
  const updateClass = async (id, changes) => {
    const current = classes.find((c) => c.id === id);
    if (!current) return;

    await cancelAlert(current.notification_id);

    const merged = { ...current, ...changes };
    const { hour, minute } = parseHourMinute(merged.start_time);
    const notification_id = await scheduleClassAlert(
      merged.subject,
      merged.room || '',
      merged.day_of_week,
      hour,
      minute
    );

    try {
      const res = await fetch(`${API_URL}/classes`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, changes: { ...changes, notification_id } }),
      });
      const json = await res.json();

      if (json.ok && json.data) {
        setClasses((prev) =>
          prev
            .map((c) => (c.id === id ? json.data : c))
            .sort((a, b) => a.start_time.localeCompare(b.start_time))
        );
        return { data: json.data, error: null };
      }
      return { data: null, error: { message: json.error } };
    } catch (err) {
      return { data: null, error: err };
    }
  };

  // DELETE
  const deleteClass = async (id) => {
    const target = classes.find((c) => c.id === id);
    await cancelAlert(target?.notification_id);

    try {
      const res = await fetch(`${API_URL}/classes?id=${id}`, {
        method: 'DELETE',
      });
      const json = await res.json();

      if (json.ok) {
        setClasses((prev) => prev.filter((c) => c.id !== id));
      }
    } catch (err) {
      console.error('Error deleting class:', err);
    }
  };

  return { classes, loading, fetchClasses, addClass, updateClass, deleteClass };
}