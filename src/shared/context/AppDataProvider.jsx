import { ScheduleContext, TasksContext } from './contexts';
import { useScheduleState } from '../../modules/schedule/hooks/useSchedule';
import { useTasksState } from '../../modules/tasks/hooks/useTasks';

/**
 * Provee estado compartido de horario y tareas a todas las pantallas de la app.
 */
export function AppDataProvider({ children }) {
  const schedule = useScheduleState();
  const tasks = useTasksState();

  return (
    <ScheduleContext.Provider value={schedule}>
      <TasksContext.Provider value={tasks}>{children}</TasksContext.Provider>
    </ScheduleContext.Provider>
  );
}
