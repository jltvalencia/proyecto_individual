import { View, Text, TextInput, TouchableOpacity, ScrollView, RefreshControl, StyleSheet } from 'react-native';
import { useIsFocused, useLocalSearchParams } from 'expo-router';
import { UI_COLORS } from '../../../shared/constants/ui';
import { Button, EmptyState, ShakeNoticeBanner } from '../../../shared/ui';
import { useShakeRefresh } from '../../../hooks/useShakeRefresh';
import { useScheduleController } from '../controller/useScheduleController';
import { ClassCard } from './ClassCard';
import { ClassFormModal } from './ClassFormModal';
import { DayFilterBar } from './DayFilterBar';

export function ScheduleScreen() {
  const isFocused = useIsFocused();
  const params = useLocalSearchParams();
  const initialSearch = typeof params.search === 'string' ? params.search : '';

  const {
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
  } = useScheduleController({ initialSearch });

  const { shakeNotice } = useShakeRefresh(() => fetchClasses(), { enabled: isFocused });

  return (
    <View style={styles.container}>
      <ShakeNoticeBanner visible={shakeNotice} />
      <Button title="+ Agregar Clase" onPress={openCreateModal} />

      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Buscar materia o aula..."
          placeholderTextColor={UI_COLORS.textPlaceholder}
          clearButtonMode="while-editing"
        />
        {searchQuery ? (
          <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearBtn}>
            <Text style={styles.clearText}>✕</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <DayFilterBar selectedDay={selectedDayFilter} onSelectDay={setSelectedDayFilter} />

      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
          <TouchableOpacity onPress={() => void fetchClasses({ page: 1 })} style={styles.retryBtn}>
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
            void loadMoreClasses();
          }
        }}
        scrollEventThrottle={300}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => fetchClasses({ page: 1 })}
            colors={[UI_COLORS.primaryVibrant, UI_COLORS.magenta]}
            tintColor={UI_COLORS.primaryVibrant}
          />
        }
      >
        {sortedAndFilteredClasses.length === 0 && !loading ? (
          <EmptyState
            icon="📅"
            title="No hay clases registradas"
            subtitle={
              searchQuery.trim()
                ? 'No se encontraron clases que coincidan con tu búsqueda.'
                : selectedDayFilter > 0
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

        {hasMore ? (
          <TouchableOpacity
            onPress={() => void loadMoreClasses()}
            disabled={loadingMore}
            style={styles.loadMoreBtn}
          >
            <Text style={styles.loadMoreText}>
              {loadingMore ? 'Cargando más...' : 'Cargar más clases'}
            </Text>
          </TouchableOpacity>
        ) : null}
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
    marginBottom: 10,
  },
  errorText: { flex: 1, fontSize: 12.5, fontWeight: '700', color: UI_COLORS.dangerDark },
  retryBtn: {
    backgroundColor: UI_COLORS.danger,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  retryText: { color: UI_COLORS.surface, fontWeight: '800', fontSize: 12 },
  list: { flex: 1 },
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
