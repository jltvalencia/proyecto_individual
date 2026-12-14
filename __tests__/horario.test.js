/* global describe, test, expect */
import {
  toLocalDateStr,
  toLocalTimeStr,
  formatTimeShort,
  parseHourMinute,
  normalizeTimeStr,
  isValidTimeStr,
  parseDateTimeInputs,
  sortClasses,
  sortTasks,
} from '../src/shared/utils/dateTime';
import {
  WEEK_DAYS,
  DAY_FILTER_OPTIONS,
  DAY_SHORT_NAMES,
  DAY_FULL_NAMES,
} from '../src/shared/constants/schedule';

describe('Constantes de horario', () => {
  test('incluye los 7 días de la semana ordenados de Lunes a Domingo', () => {
    expect(WEEK_DAYS).toHaveLength(7);
    expect(WEEK_DAYS[0].label).toBe('Lun');
    expect(WEEK_DAYS[6].label).toBe('Dom');
    expect(DAY_FILTER_OPTIONS[0]).toEqual({ label: 'Todos', value: 0 });
    expect(DAY_SHORT_NAMES[2]).toBe('Lun');
    expect(DAY_FULL_NAMES[2]).toBe('Lunes');
  });
});

describe('Utilidades de fecha y hora', () => {
  test('formatea fechas y horas locales correctamente', () => {
    const sample = new Date(2026, 10, 5, 8, 5, 0);
    expect(toLocalDateStr(sample)).toBe('2026-11-05');
    expect(toLocalTimeStr(sample)).toBe('08:05');
    expect(formatTimeShort('08:30:00')).toBe('08:30');
    expect(parseHourMinute('14:45:00')).toEqual({ hour: 14, minute: 45 });
  });

  test('valida y normaliza formato HH:MM y fechas del calendario', () => {
    expect(isValidTimeStr('08:00')).toBe(true);
    expect(normalizeTimeStr('8:00')).toBe('08:00');
    expect(isValidTimeStr('24:00')).toBe(false);

    const valid = parseDateTimeInputs('2026-11-20', '18:30');
    expect(valid.error).toBeNull();
    expect(valid.date).toBeInstanceOf(Date);

    const invalidCalendar = parseDateTimeInputs('2026-02-31', '18:30');
    expect(invalidCalendar.date).toBeNull();
    expect(invalidCalendar.error).toBeTruthy();
  });

  test('ordena clases de Lunes a Domingo y tareas por fecha límite', () => {
    const sorted = sortClasses([
      { id: 1, day_of_week: 1, start_time: '09:00:00' },
      { id: 2, day_of_week: 2, start_time: '10:00:00' },
      { id: 3, day_of_week: 2, start_time: '08:00:00' },
    ]);
    expect(sorted.map((c) => c.id)).toEqual([3, 2, 1]);

    const sortedTasks = sortTasks([
      { id: 'b', due_date: '2026-12-02T10:00:00.000Z' },
      { id: 'a', due_date: '2026-12-01T10:00:00.000Z' },
    ]);
    expect(sortedTasks.map((t) => t.id)).toEqual(['a', 'b']);
  });
});
