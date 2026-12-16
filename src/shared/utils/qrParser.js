import { normalizeTimeStr } from './dateTime.js';

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const BARCODE_NUMERIC_REGEX = /^\d{8,14}$/;

function sanitizeClassPrefill(obj) {
  const subject = typeof obj.subject === 'string' ? obj.subject.trim().slice(0, 80) : '';
  const room = typeof obj.room === 'string' ? obj.room.trim().slice(0, 60) : '';
  const day = Number(obj.day_of_week ?? obj.dayOfWeek);
  const start = normalizeTimeStr(typeof obj.start_time === 'string' ? obj.start_time.slice(0, 5) : obj.startTime);
  const end = normalizeTimeStr(typeof obj.end_time === 'string' ? obj.end_time.slice(0, 5) : obj.endTime);
  const color = typeof obj.color === 'string' && HEX_COLOR_REGEX.test(obj.color.trim()) ? obj.color.trim() : undefined;

  return {
    subject,
    room,
    ...(Number.isInteger(day) && day >= 1 && day <= 7 ? { day_of_week: day } : {}),
    ...(start ? { start_time: `${start}:00` } : {}),
    ...(end ? { end_time: `${end}:00` } : {}),
    ...(color ? { color } : {}),
  };
}

function sanitizeTaskPrefill(obj) {
  const title = typeof obj.title === 'string' ? obj.title.trim().slice(0, 120) : '';
  const description = typeof obj.description === 'string' ? obj.description.trim().slice(0, 500) : '';
  let due_date;
  if (typeof obj.due_date === 'string' && obj.due_date.trim()) {
    const d = new Date(obj.due_date.trim());
    if (!Number.isNaN(d.getTime())) {
      due_date = d.toISOString();
    }
  }
  return {
    title,
    description,
    ...(due_date ? { due_date } : {}),
  };
}

/**
 * Interpreta el contenido de un código QR o código de barras escaneado
 * (JSON de clase/tarea, enlace horario://, código de barras, URL web o texto).
 */
export function parseScannedQr(rawData, barcodeType = 'qr') {
  const trimmed = typeof rawData === 'string' ? rawData.trim() : '';
  if (!trimmed) {
    return { kind: 'empty', raw: '' };
  }

  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        if (parsed.type === 'class' || (typeof parsed.subject === 'string' && parsed.subject.trim())) {
          return {
            kind: 'class',
            raw: trimmed,
            prefill: sanitizeClassPrefill(parsed),
          };
        }
        if (parsed.type === 'task' || (typeof parsed.title === 'string' && parsed.title.trim())) {
          return {
            kind: 'task',
            raw: trimmed,
            prefill: sanitizeTaskPrefill(parsed),
          };
        }
      }
    } catch {
      // Si no es JSON válido, continúa con los demás formatos
    }
  }

  const deepLinkMatch = /^horario:\/\/(class|task|search)\/([^/?#\s]+)\/?$/i.exec(trimmed);
  if (deepLinkMatch) {
    const entity = deepLinkMatch[1].toLowerCase();
    const target = decodeURIComponent(deepLinkMatch[2]);
    if (entity === 'search') {
      return { kind: 'search', raw: trimmed, query: target };
    }
    if (UUID_REGEX.test(target)) {
      return {
        kind: entity === 'class' ? 'classById' : 'taskById',
        id: target.toLowerCase(),
        raw: trimmed,
      };
    }
  }

  if (/^horario:\/\/(class|task)/i.test(trimmed)) {
    try {
      const parsedUrl = new URL(trimmed);
      const params = Object.fromEntries(parsedUrl.searchParams.entries());
      if (parsedUrl.hostname === 'class' || parsedUrl.pathname.includes('class')) {
        return { kind: 'class', raw: trimmed, prefill: sanitizeClassPrefill(params) };
      }
      return { kind: 'task', raw: trimmed, prefill: sanitizeTaskPrefill(params) };
    } catch {
      // Ignorar URL malformada
    }
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return { kind: 'url', raw: trimmed, url: trimmed };
  }

  if ((barcodeType && barcodeType !== 'qr') || BARCODE_NUMERIC_REGEX.test(trimmed)) {
    return { kind: 'barcode', raw: trimmed, query: trimmed };
  }

  return { kind: 'text', raw: trimmed };
}
