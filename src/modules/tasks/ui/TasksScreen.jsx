import { View, Text, TextInput, TouchableOpacity, ScrollView, RefreshControl, StyleSheet } from 'react-native';
import { useIsFocused, useLocalSearchParams } from 'expo-router';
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
  const params = useLocalSearchParams();
  const initialSearch = typeof params.search === 'string' ? params.search : '';

  const {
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
    emptyState,
    fetchTasks,
    loadMoreTasks,
    toggleComplete,
    openCreateModal,
    openEditModal,
    closeModal,
    handleSaveTask,
    handleDeleteTask,
  } = useTasksController({ initialSearch });

  const { shakeNotice } = useShakeRefresh(() => fetchTasks(), { enabled: isFocused });

  return (
    <View style={styles.container}>
      <ShakeNoticeBanner visible={shakeNotice} />
      <UrgentBanner task={nextUrgentTask} />
      <Button title="+ Nueva Actividad" onPress={openCreateModal} />

      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Buscar actividad o descripción..."
          placeholderTextColor={UI_COLORS.textPlaceholder}
          clearButtonMode="while-editing"
        />
        {searchQuery ? (
          <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearBtn}>
            <Text style={styles.clearText}>✕</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <TaskStatusTabs tabs={filterTabs} activeKey={statusFilter} onSelect={setStatusFilter} />

      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
          <TouchableOpacity onPress={() => void fetchTasks({ page: 1 })} style={styles.retryBtn}>
            <Text style={styles.retryText}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        onScroll={({ nativeEvent }) => {
          const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
          if (layoutMeasurement.height + contentOffset.y >= contentSize.height - 60) {
            void loadMoreTasks();
          }
        }}
        scrollEventThrottle={300}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => fetchTasks({ page: 1 })}
            colors={[UI_COLORS.primaryVibrant, UI_COLORS.magenta]}
            tintColor={UI_COLORS.primaryVibrant}
          />
        }
      >
        {filteredTasks.length === 0 && !loading ? (
          <EmptyState
            icon="📝"
            title={searchQuery.trim() ? 'Sin coincidencias' : emptyState.title}
            subtitle={
              searchQuery.trim()
                ? 'No se encontraron actividades con ese texto.'
                : emptyState.subtitle
            }
          />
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

        {hasMore ? (
          <TouchableOpacity
            onPress={() => void loadMoreTasks()}
            disabled={loadingMore}
            style={styles.loadMoreBtn}
          >
            <Text style={styles.loadMoreText}>
              {loadingMore ? 'Cargando más...' : 'Cargar más actividades'}
            </Text>
          </TouchableOpacity>
        ) : null}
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
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: UI_COLORS.surface,
    borderWidth: 1.5,
    borderColor: UI_COLORS.borderLight,
    borderRadius: 14,
    paddingHorizontal: 12,
    marginTop: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
    fontWeight: '600',
    color: UI_COLORS.textPrimary,
  },
  clearBtn: { padding: 6 },
  clearText: { fontSize: 14, fontWeight: '800', color: UI_COLORS.textSubtle },
  errorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: UI_COLORS.dangerSoft,
    borderWidth: 1.5,
    borderColor: UI_COLORS.dangerBorder,
    borderRadius: 14,
    padding: 12,
    marginTop: 8,
  },
  errorText: { flex: 1, fontSize: 12.5, fontWeight: '700', color: UI_COLORS.dangerDark },
  retryBtn: {
    backgroundColor: UI_COLORS.danger,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  retryText: { color: UI_COLORS.surface, fontWeight: '800', fontSize: 12 },
  list: { flex: 1, marginTop: 8 },
  listContent: { paddingBottom: 24 },
  loadMoreBtn: {
    backgroundColor: UI_COLORS.primaryLight,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 6,
  },
  loadMoreText: { color: UI_COLORS.primary, fontWeight: '800', fontSize: 13 },
});
