import { useState, useCallback } from 'react';
import { router } from 'expo-router';
import { confirmDelete } from '../../../shared/utils/alerts';
import { useHome } from '../hooks/useHome';

export function useHomeController() {
  const home = useHome();
  const [taskModal, setTaskModal] = useState({ visible: false, item: null });
  const [classModal, setClassModal] = useState({ visible: false, item: null });

  const openCreateTask = useCallback(() => setTaskModal({ visible: true, item: null }), []);
  const openEditTask = useCallback((item) => setTaskModal({ visible: true, item }), []);
  const closeTaskModal = useCallback(() => setTaskModal({ visible: false, item: null }), []);

  const openCreateClass = useCallback(() => setClassModal({ visible: true, item: null }), []);
  const openEditClass = useCallback((item) => setClassModal({ visible: true, item }), []);
  const closeClassModal = useCallback(() => setClassModal({ visible: false, item: null }), []);

  const handleSaveTask = useCallback(
    (payload, pendingPhoto) =>
      taskModal.item
        ? home.updateTask(taskModal.item.id, payload, pendingPhoto)
        : home.addTask(payload, pendingPhoto),
    [taskModal.item, home]
  );

  const handleSaveClass = useCallback(
    (payload) =>
      classModal.item ? home.updateClass(classModal.item.id, payload) : home.addClass(payload),
    [classModal.item, home]
  );

  const handleDeleteTask = useCallback(
    (id, title) =>
      confirmDelete({
        title: 'Eliminar Actividad',
        message: `¿Deseas eliminar la actividad "${title}"?`,
        onConfirm: () => home.deleteTask(id),
      }),
    [home]
  );

  const handleDeleteClass = useCallback(
    (id, subject) =>
      confirmDelete({
        title: 'Eliminar Clase',
        message: `¿Deseas eliminar la clase "${subject}"?`,
        onConfirm: () => home.deleteClass(id),
      }),
    [home]
  );

  const goToSchedule = useCallback(() => router.push('/schedule'), []);
  const goToTasks = useCallback(() => router.push('/tasks'), []);

  return {
    ...home,
    taskModal,
    classModal,
    openCreateTask,
    openEditTask,
    closeTaskModal,
    openCreateClass,
    openEditClass,
    closeClassModal,
    handleSaveTask,
    handleSaveClass,
    handleDeleteTask,
    handleDeleteClass,
    goToSchedule,
    goToTasks,
  };
}
