import { useState, useMemo, useCallback } from 'react';
import { sortClasses } from '../../../shared/utils/dateTime';
import { confirmDelete } from '../../../shared/utils/alerts';
import { useSchedule } from '../hooks/useSchedule';

export function useScheduleController() {
  const { classes, loading, fetchClasses, addClass, updateClass, deleteClass } = useSchedule();
  const [selectedDayFilter, setSelectedDayFilter] = useState(0);
  const [classModal, setClassModal] = useState({ visible: false, item: null });

  const sortedAndFilteredClasses = useMemo(() => {
    const filtered =
      selectedDayFilter > 0
        ? classes.filter((c) => c.day_of_week === selectedDayFilter)
        : classes;
    return sortClasses(filtered);
  }, [classes, selectedDayFilter]);

  const openCreateModal = useCallback(() => {
    setClassModal({ visible: true, item: null });
  }, []);

  const openEditModal = useCallback((item) => {
    setClassModal({ visible: true, item });
  }, []);

  const closeModal = useCallback(() => {
    setClassModal({ visible: false, item: null });
  }, []);

  const handleSaveClass = useCallback(
    (payload) =>
      classModal.item ? updateClass(classModal.item.id, payload) : addClass(payload),
    [classModal.item, updateClass, addClass]
  );

  const handleDeleteClass = useCallback(
    (id, subjectName) =>
      confirmDelete({
        title: 'Eliminar Clase',
        message: `¿Estás seguro de que deseas eliminar la clase "${subjectName}"?`,
        onConfirm: () => deleteClass(id),
      }),
    [deleteClass]
  );

  return {
    loading,
    selectedDayFilter,
    setSelectedDayFilter,
    sortedAndFilteredClasses,
    classModal,
    fetchClasses,
    openCreateModal,
    openEditModal,
    closeModal,
    handleSaveClass,
    handleDeleteClass,
  };
}
