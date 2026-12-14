import { View, ScrollView, RefreshControl, StyleSheet } from 'react-native';
import { useIsFocused } from 'expo-router';
import { UI_COLORS } from '../../../shared/constants/ui';
import { Button, EmptyState, ShakeNoticeBanner } from '../../../shared/ui';
import { useShakeRefresh } from '../../../hooks/useShakeRefresh';
import { useScheduleController } from '../controller/useScheduleController';
import { ClassCard } from './ClassCard';
import { ClassFormModal } from './ClassFormModal';
import { DayFilterBar } from './DayFilterBar';

export function ScheduleScreen() {
  const isFocused = useIsFocused();
  const {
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
  } = useScheduleController();

  const { shakeNotice } = useShakeRefresh(fetchClasses, { enabled: isFocused });

  return (
    <View style={styles.container}>
      <ShakeNoticeBanner visible={shakeNotice} />
      <Button title="+ Agregar Clase" onPress={openCreateModal} />

      <DayFilterBar selectedDay={selectedDayFilter} onSelectDay={setSelectedDayFilter} />

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={fetchClasses}
            colors={[UI_COLORS.primaryVibrant, UI_COLORS.magenta]}
            tintColor={UI_COLORS.primaryVibrant}
          />
        }
      >
        {sortedAndFilteredClasses.length === 0 ? (
          <EmptyState
            icon="📅"
            title="No hay clases registradas"
            subtitle={
              selectedDayFilter > 0
                ? 'No tienes clases para el día seleccionado.'
                : 'Usa el botón "+ Agregar Clase" para registrar tus materias.'
            }
          />
        ) : (
          sortedAndFilteredClasses.map((item) => (
            <ClassCard
              key={item.id}
              item={item}
              onEdit={openEditModal}
              onDelete={handleDeleteClass}
            />
          ))
        )}
      </ScrollView>

      <ClassFormModal
        visible={classModal.visible}
        initialClass={classModal.item}
        defaultDayOfWeek={selectedDayFilter > 0 ? selectedDayFilter : 2}
        onClose={closeModal}
        onSave={handleSaveClass}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: UI_COLORS.background, padding: 16 },
  list: { flex: 1 },
  listContent: { paddingBottom: 24 },
});
