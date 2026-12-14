import { useState, useMemo, useCallback } from 'react';
import { confirmDelete } from '../../../shared/utils/alerts';
import { useSchedule } from '../../schedule';
import { useTasks } from '../hooks/useTasks';

const EMPTY_COPY = {
  completed: {
    title: 'No hay actividades completadas',
    subtitle: '',
  },
  pending: {
    title: '¡Genial! No tienes actividades pendientes',
    subtitle: '',
  },
  all: {
    title: 'No hay actividades registradas',
    subtitle: 'Usa el botón "+ Nueva Actividad" para registrar tu primera tarea.',
  },
};

export function useTasksController() {
  const {
    tasks,
    loading,
    nextUrgentTask,
    fetchTasks,
    addTask,
    updateTask,
    toggleComplete,
    deleteTask,
  } = useTasks();
  const { classes } = useSchedule();

  const [statusFilter, setStatusFilter] = useState('all');
  const [taskModal, setTaskModal] = useState({ visible: false, item: null });

  const pendingCount = useMemo(() => tasks.filter((t) => !t.is_completed).length, [tasks]);
  const completedCount = useMemo(() => tasks.filter((t) => t.is_completed).length, [tasks]);

  const filterTabs = useMemo(
    () => [
      { key: 'all', label: `Todas (${tasks.length})` },
      { key: 'pending', label: `Pendientes (${pendingCount})` },
      { key: 'completed', label: `Completadas (${completedCount})` },
    ],
    [tasks.length, pendingCount, completedCount]
  );

  const filteredTasks = useMemo(() => {
    if (statusFilter === 'pending') return tasks.filter((t) => !t.is_completed);
    if (statusFilter === 'completed') return tasks.filter((t) => t.is_completed);
    return tasks;
  }, [tasks, statusFilter]);

  const subjectById = useMemo(
    () => Object.fromEntries(classes.map((c) => [c.id, c.subject])),
    [classes]
  );

  const openCreateModal = useCallback(() => {
    setTaskModal({ visible: true, item: null });
  }, []);

  const openEditModal = useCallback((item) => {
    setTaskModal({ visible: true, item });
  }, []);

  const closeModal = useCallback(() => {
    setTaskModal({ visible: false, item: null });
  }, []);

  const handleSaveTask = useCallback(
    (payload) => (taskModal.item ? updateTask(taskModal.item.id, payload) : addTask(payload)),
    [taskModal.item, updateTask, addTask]
  );

  const handleDeleteTask = useCallback(
    (id, taskTitle) =>
      confirmDelete({
        title: 'Eliminar Actividad',
        message: `¿Estás seguro de que deseas eliminar "${taskTitle}"?`,
        onConfirm: () => deleteTask(id),
      }),
    [deleteTask]
  );

  return {
    classes,
    loading,
    nextUrgentTask,
    statusFilter,
    setStatusFilter,
    filterTabs,
    filteredTasks,
    subjectById,
    taskModal,
    emptyState: EMPTY_COPY[statusFilter],
    fetchTasks,
    toggleComplete,
    openCreateModal,
    openEditModal,
    closeModal,
    handleSaveTask,
    handleDeleteTask,
  };
}
