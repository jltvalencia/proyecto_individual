import { DAY_FULL_NAMES } from '../../../shared/constants/schedule';
import { formatDueDate, formatTimeShort } from '../../../shared/utils/dateTime';

/**
 * Construye el mensaje compartible de una clase (incluye enlace a Google Maps si tiene GPS).
 */
export function formatClassShareMessage(cls) {
  const day = DAY_FULL_NAMES[cls.day_of_week] || 'Día';
  const start = formatTimeShort(cls.start_time, '08:00');
  const end = formatTimeShort(cls.end_time, '10:00');

  const lines = [`📚 Clase: ${cls.subject}`, `🗓️ ${day} • ${start} - ${end}`];
  if (cls.room) {
    lines.push(`📍 Aula: ${cls.room}`);
  }
  if (typeof cls.latitude === 'number' && typeof cls.longitude === 'number') {
    lines.push(`🗺️ Ubicación: https://www.google.com/maps?q=${cls.latitude},${cls.longitude}`);
  }

  return {
    title: cls.subject,
    message: lines.join('\n'),
  };
}

/**
 * Construye el mensaje compartible de una tarea o actividad académica.
 */
export function formatTaskShareMessage(task, subjectName) {
  const lines = [
    `${task.is_completed ? '✅' : '📝'} Actividad: ${task.title}`,
    `⏰ Entrega: ${formatDueDate(task.due_date)}`,
  ];
  if (subjectName) {
    lines.push(`📚 Materia: ${subjectName}`);
  }
  if (task.description) {
    lines.push(`🗒️ ${task.description}`);
  }

  return {
    title: task.title,
    message: lines.join('\n'),
  };
}
