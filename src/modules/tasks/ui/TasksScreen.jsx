import { View, ScrollView, RefreshControl, StyleSheet } from 'react-native';
import { useIsFocused } from 'expo-router';
import { UI_COLORS } from '../../../shared/constants/ui';
import { Button, EmptyState, ShakeNoticeBanner } from '../../../shared/ui';
import { useShakeRefresh } from '../../../hooks/useShakeRefresh';
import { useTasksController } from '../controller/useTasksController';
import { UrgentBanner } from './UrgentBanner';
import { TaskItem } from './TaskItem';
import { TaskFormModal } from './TaskFormModal';
import { TaskStatusTabs } from './TaskStatusTabs';

export function TasksScreen() {
  const isFocused = useIsFocused();
  const {
    classes,
    loading,
    nextUrgentTask,
    statusFilter,
    setStatusFilter,
    filterTabs,
    filteredTasks,
    subjectById,
    taskModal,
    emptyState,
    fetchTasks,
    toggleComplete,
    openCreateModal,
    openEditModal,
    closeModal,
    handleSaveTask,
    handleDeleteTask,
  } = useTasksController();

  const { shakeNotice } = useShakeRefresh(fetchTasks, { enabled: isFocused });

  return (
    <View style={styles.container}>
      <ShakeNoticeBanner visible={shakeNotice} />
      <UrgentBanner task={nextUrgentTask} />
      <Button title="+ Nueva Actividad" onPress={openCreateModal} />

      <TaskStatusTabs tabs={filterTabs} activeKey={statusFilter} onSelect={setStatusFilter} />

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={fetchTasks}
            colors={[UI_COLORS.primaryVibrant, UI_COLORS.magenta]}
            tintColor={UI_COLORS.primaryVibrant}
          />
        }
      >
        {filteredTasks.length === 0 ? (
          <EmptyState icon="📝" title={emptyState.title} subtitle={emptyState.subtitle} />
        ) : (
          filteredTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              subjectName={subjectById[task.class_id]}
              onToggle={toggleComplete}
              onEdit={openEditModal}
              onDelete={handleDeleteTask}
            />
          ))
        )}
      </ScrollView>

      <TaskFormModal
        visible={taskModal.visible}
        initialTask={taskModal.item}
        classes={classes}
        onClose={closeModal}
        onSave={handleSaveTask}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: UI_COLORS.background, padding: 16 },
  list: { flex: 1, marginTop: 8 },
  listContent: { paddingBottom: 24 },
});
