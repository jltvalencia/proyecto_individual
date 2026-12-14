/**
 * Convierte un objeto Date a cadena local AAAA-MM-DD.
 */
export function toLocalDateStr(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Convierte un objeto Date a cadena local HH:MM.
 */
export function toLocalTimeStr(date) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Normaliza una hora tipo HH:MM:SS a HH:MM.
 */
export function formatTimeShort(time, fallback = '') {
  return time ? time.slice(0, 5) : fallback;
}

/**
 * Extrae { hour, minute } de una cadena HH:MM(:SS).
 */
export function parseHourMinute(time) {
  if (!time) return { hour: 8, minute: 0 };
  const [h, m] = time.split(':').map(Number);
  return {
    hour: Number.isNaN(h) ? 8 : h,
    minute: Number.isNaN(m) ? 0 : m,
  };
}

/**
 * Normaliza una hora H:MM o HH:MM a HH:MM, o devuelve null si no es válida.
 */
export function normalizeTimeStr(timeStr) {
  if (typeof timeStr !== 'string') return null;
  const match = /^(\d{1,2}):(\d{2})$/.exec(timeStr.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

/**
 * Valida una cadena en formato H:MM o HH:MM (00:00 a 23:59).
 */
export function isValidTimeStr(timeStr) {
  return normalizeTimeStr(timeStr) !== null;
}

/**
 * Valida y convierte entradas AAAA-MM-DD y HH:MM en un Date local.
 */
export function parseDateTimeInputs(dateStr, timeStr) {
  const dateMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec((dateStr || '').trim());
  const normalizedTime = normalizeTimeStr(timeStr);

  if (!dateMatch || !normalizedTime) {
    return {
      date: null,
      error: 'Usa AAAA-MM-DD para fecha y HH:MM para hora.',
    };
  }

  const year = Number(dateMatch[1]);
  const month = Number(dateMatch[2]);
  const day = Number(dateMatch[3]);
  const [hour, minute] = normalizedTime.split(':').map(Number);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return {
      date: null,
      error: 'Verifica los valores de fecha y hora ingresados.',
    };
  }

  const parsedDate = new Date(year, month - 1, day, hour, minute, 0);
  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.getFullYear() !== year ||
    parsedDate.getMonth() !== month - 1 ||
    parsedDate.getDate() !== day
  ) {
    return {
      date: null,
      error: 'La fecha ingresada no existe en el calendario.',
    };
  }

  return { date: parsedDate, error: null };
}

/**
 * Formatea una fecha ISO de vencimiento para mostrar en tarjetas y banners.
 */
export function formatDueDate(isoDate) {
  return new Date(isoDate).toLocaleString([], {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Devuelve la fecha de mañana como cadena local AAAA-MM-DD.
 */
export function getTomorrowDateStr() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return toLocalDateStr(tomorrow);
}

/**
 * Ordena clases de Lunes (2) a Domingo (1) y luego por hora de inicio.
 */
export function sortClasses(classes) {
  return [...classes].sort((a, b) => {
    if (a.day_of_week !== b.day_of_week) {
      const orderA = a.day_of_week === 1 ? 8 : a.day_of_week;
      const orderB = b.day_of_week === 1 ? 8 : b.day_of_week;
      return orderA - orderB;
    }
    return (a.start_time || '').localeCompare(b.start_time || '');
  });
}

/**
 * Ordena tareas por fecha límite ascendente.
 */
export function sortTasks(tasks) {
  return [...tasks].sort(
    (a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
  );
}
