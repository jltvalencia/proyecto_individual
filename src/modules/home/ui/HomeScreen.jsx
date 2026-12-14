import { View, Text, ScrollView, StyleSheet, RefreshControl } from 'react-native';
import { useIsFocused } from 'expo-router';
import { UI_COLORS } from '../../../shared/constants/ui';
import { EmptyState, ShakeNoticeBanner } from '../../../shared/ui';
import { useShakeRefresh } from '../../../hooks/useShakeRefresh';
import { ClassCard, ClassFormModal } from '../../schedule';
import { UrgentBanner, TaskItem, TaskFormModal } from '../../tasks';
import { useHomeController } from '../controller/useHomeController';
import { useAuth } from '../../auth';
import { TodayBanner } from './TodayBanner';
import { SectionHeader } from './SectionHeader';

export function HomeScreen() {
  const { user } = useAuth();
  const isFocused = useIsFocused();
  const {
    classes,
    nextUrgentTask,
    todaysClasses,
    pendingTasks,
    subjectById,
    todayExpoDay,
    todayName,
    formattedDate,
    isRefreshing,
    refreshAll,
    toggleComplete,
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
  } = useHomeController();

  const { shakeNotice } = useShakeRefresh(refreshAll, { enabled: isFocused });

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={refreshAll}
          colors={[UI_COLORS.primaryVibrant, UI_COLORS.magenta]}
          tintColor={UI_COLORS.primaryVibrant}
        />
      }
    >
      <TodayBanner dayName={todayName} formattedDate={formattedDate} userName={user?.name} />

      <ShakeNoticeBanner visible={shakeNotice} />

      <View style={styles.urgentHeaderRow}>
        <View style={styles.urgentAccentBar} />
        <Text style={styles.urgentTitle}>Actividad más urgente</Text>
      </View>
      <UrgentBanner task={nextUrgentTask} />

      <SectionHeader
        title={`Clases de hoy (${todaysClasses.length})`}
        linkLabel="Ver horario completo →"
        onPressLink={goToSchedule}
      />

      {todaysClasses.length === 0 ? (
        <EmptyState
          variant="card"
          icon="📚"
          subtitle={`No tienes clases programadas para hoy (${todayName}).`}
          actionLabel="+ Agregar clase para hoy"
          onAction={openCreateClass}
        />
      ) : (
        todaysClasses.map((item) => (
          <ClassCard
            key={item.id}
            item={item}
            onEdit={openEditClass}
            onDelete={handleDeleteClass}
          />
        ))
      )}

      <SectionHeader
        title="Próximas tareas pendientes"
        linkLabel="Ver todas →"
        onPressLink={goToTasks}
        style={styles.tasksHeader}
      />

      {pendingTasks.length === 0 ? (
        <EmptyState
          variant="card"
          icon="🎯"
          subtitle="No hay actividades pendientes por realizar."
          actionLabel="+ Registrar nueva actividad"
          onAction={openCreateTask}
        />
      ) : (
        pendingTasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            subjectName={subjectById[task.class_id]}
            onToggle={toggleComplete}
            onEdit={openEditTask}
            onDelete={handleDeleteTask}
          />
        ))
      )}

      <TaskFormModal
        visible={taskModal.visible}
        initialTask={taskModal.item}
        classes={classes}
        onClose={closeTaskModal}
        onSave={handleSaveTask}
      />

      <ClassFormModal
        visible={classModal.visible}
        initialClass={classModal.item}
        defaultDayOfWeek={todayExpoDay}
        createTitle="Nueva Clase para Hoy"
        onClose={closeClassModal}
        onSave={handleSaveClass}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: UI_COLORS.background },
  content: { padding: 16, paddingBottom: 32 },
  urgentHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  urgentAccentBar: {
    width: 4,
    height: 18,
    borderRadius: 2,
    backgroundColor: UI_COLORS.magenta,
  },
  urgentTitle: { fontSize: 17, fontWeight: '800', color: UI_COLORS.textPrimary },
  tasksHeader: { marginTop: 20 },
});
