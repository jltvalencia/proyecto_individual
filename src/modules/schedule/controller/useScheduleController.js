import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { sortClasses } from '../../../shared/utils/dateTime';
import { confirmDelete } from '../../../shared/utils/alerts';
import { useSchedule } from '../hooks/useSchedule';

export function useScheduleController({ initialSearch = '' } = {}) {
  const {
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
  } = useSchedule();

  const [selectedDayFilter, setSelectedDayFilter] = useState(0);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [classModal, setClassModal] = useState({ visible: false, item: null });
  const didMountRef = useRef(false);

  useEffect(() => {
    if (initialSearch) {
      setSearchQuery(initialSearch);
    }
  }, [initialSearch]);

  // Búsqueda con debounce de 400 ms + filtro por día en servidor
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      if (!searchQuery && selectedDayFilter === 0) return;
    }

    const timer = setTimeout(() => {
      void fetchClasses({ search: searchQuery, day: selectedDayFilter, page: 1 });
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery, selectedDayFilter, fetchClasses]);

  const sortedAndFilteredClasses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = classes.filter((c) => {
      if (selectedDayFilter > 0 && c.day_of_week !== selectedDayFilter) return false;
      if (q) {
        const matchSubject = (c.subject || '').toLowerCase().includes(q);
        const matchRoom = (c.room || '').toLowerCase().includes(q);
        return matchSubject || matchRoom;
      }
      return true;
    });
    return sortClasses(filtered);
  }, [classes, selectedDayFilter, searchQuery]);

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
    loadingMore,
    hasMore,
    error,
    searchQuery,
    setSearchQuery,
    selectedDayFilter,
    setSelectedDayFilter,
    sortedAndFilteredClasses,
    classModal,
    fetchClasses,
    loadMoreClasses,
    openCreateModal,
    openEditModal,
    closeModal,
    handleSaveClass,
    handleDeleteClass,
  };
}
