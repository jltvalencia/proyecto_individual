import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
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

export function useTasksController({ initialSearch = '' } = {}) {
  const {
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
  } = useTasks();
  const { classes } = useSchedule();

  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [taskModal, setTaskModal] = useState({ visible: false, item: null });
  const didMountRef = useRef(false);

  useEffect(() => {
    if (initialSearch) {
      setSearchQuery(initialSearch);
    }
  }, [initialSearch]);

  // Búsqueda con debounce de 400 ms en servidor
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      if (!searchQuery && statusFilter === 'all') return;
    }

    const timer = setTimeout(() => {
      void fetchTasks({ search: searchQuery, status: statusFilter, page: 1 });
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery, statusFilter, fetchTasks]);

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
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      if (statusFilter === 'pending' && t.is_completed) return false;
      if (statusFilter === 'completed' && !t.is_completed) return false;
      if (q) {
        const matchTitle = (t.title || '').toLowerCase().includes(q);
        const matchDesc = (t.description || '').toLowerCase().includes(q);
        return matchTitle || matchDesc;
      }
      return true;
    });
  }, [tasks, statusFilter, searchQuery]);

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
    (payload, pendingPhoto) =>
      taskModal.item
        ? updateTask(taskModal.item.id, payload, pendingPhoto)
        : addTask(payload, pendingPhoto),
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
    loadingMore,
    hasMore,
    error,
    searchQuery,
    setSearchQuery,
    nextUrgentTask,
    statusFilter,
    setStatusFilter,
    filterTabs,
    filteredTasks,
    subjectById,
    taskModal,
    emptyState: EMPTY_COPY[statusFilter],
    fetchTasks,
    loadMoreTasks,
    toggleComplete,
    openCreateModal,
    openEditModal,
    closeModal,
    handleSaveTask,
    handleDeleteTask,
  };
}
