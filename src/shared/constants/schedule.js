export const WEEK_DAYS = [
  { label: 'Lun', fullLabel: 'Lunes', value: 2 },
  { label: 'Mar', fullLabel: 'Martes', value: 3 },
  { label: 'Mié', fullLabel: 'Miércoles', value: 4 },
  { label: 'Jue', fullLabel: 'Jueves', value: 5 },
  { label: 'Vie', fullLabel: 'Viernes', value: 6 },
  { label: 'Sáb', fullLabel: 'Sábado', value: 7 },
  { label: 'Dom', fullLabel: 'Domingo', value: 1 },
];

export const DAY_FILTER_OPTIONS = [
  { label: 'Todos', value: 0 },
  ...WEEK_DAYS,
];

export const DAY_SHORT_NAMES = ['', 'Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
export const DAY_FULL_NAMES = ['', 'Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

export const CLASS_COLORS = [
  '#7C3AED',
  '#EC4899',
  '#06B6D4',
  '#F59E0B',
  '#10B981',
  '#F43F5E',
  '#3B82F6',
  '#F97316',
];

export const DEFAULT_CLASS_START = '08:00';
export const DEFAULT_CLASS_END = '10:00';
export const DEFAULT_TASK_TIME = '18:00';
