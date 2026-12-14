import { useMemo, useCallback } from 'react';
import { DAY_FULL_NAMES } from '../../../shared/constants/schedule';
import { useSchedule } from '../../schedule';
import { useTasks } from '../../tasks';

export function useHome() {
  const {
    tasks,
    nextUrgentTask,
    loading: loadingTasks,
    fetchTasks,
    addTask,
    updateTask,
    toggleComplete,
    deleteTask,
  } = useTasks();

  const {
    classes,
    loading: loadingClasses,
    fetchClasses,
    addClass,
    updateClass,
    deleteClass,
  } = useSchedule();

  const now = useMemo(() => new Date(), []);
  const todayExpoDay = now.getDay() + 1; // 1=Dom ... 7=Sáb
  const todayName = DAY_FULL_NAMES[todayExpoDay];
  const formattedDate = now.toLocaleDateString([], { day: 'numeric', month: 'short' });

  const todaysClasses = useMemo(
    () => classes.filter((c) => c.day_of_week === todayExpoDay),
    [classes, todayExpoDay]
  );

  const pendingTasks = useMemo(
    () => tasks.filter((t) => !t.is_completed).slice(0, 4),
    [tasks]
  );

  const subjectById = useMemo(
    () => Object.fromEntries(classes.map((c) => [c.id, c.subject])),
    [classes]
  );

  const refreshAll = useCallback(() => {
    fetchTasks();
    fetchClasses();
  }, [fetchTasks, fetchClasses]);

  return {
    classes,
    nextUrgentTask,
    todaysClasses,
    pendingTasks,
    subjectById,
    todayExpoDay,
    todayName,
    formattedDate,
    isRefreshing: loadingTasks || loadingClasses,
    refreshAll,
    addTask,
    updateTask,
    toggleComplete,
    deleteTask,
    addClass,
    updateClass,
    deleteClass,
  };
}
