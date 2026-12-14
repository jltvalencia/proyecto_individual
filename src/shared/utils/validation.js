import { normalizeTimeStr, parseDateTimeInputs } from './dateTime.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

export function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

export function isValidEmail(email) {
  const normalized = normalizeEmail(email);
  return Boolean(normalized) && EMAIL_REGEX.test(normalized) && normalized.length <= 120;
}

export function getPasswordChecks(password = '') {
  return {
    minLength: password.length >= 8,
    maxLength: password.length <= 72,
    hasLetter: /[A-Za-z]/.test(password),
    hasNumber: /\d/.test(password),
  };
}

export function validateLoginForm({ email, password }) {
  const errors = {};
  const cleanEmail = normalizeEmail(email);

  if (!cleanEmail) {
    errors.email = 'Ingresa tu correo electrónico.';
  } else if (!isValidEmail(cleanEmail)) {
    errors.email = 'Ingresa un correo electrónico válido.';
  }

  if (!password) {
    errors.password = 'Ingresa tu contraseña.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data: { email: cleanEmail, password: password || '' },
  };
}

export function validateRegisterForm({ name, email, password, confirmPassword }) {
  const errors = {};
  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanEmail = normalizeEmail(email);
  const rawPassword = typeof password === 'string' ? password : '';
  const rawConfirm = typeof confirmPassword === 'string' ? confirmPassword : '';

  if (!cleanName) {
    errors.name = 'Ingresa tu nombre completo.';
  } else if (cleanName.length < 2 || cleanName.length > 80) {
    errors.name = 'El nombre debe tener entre 2 y 80 caracteres.';
  }

  if (!cleanEmail) {
    errors.email = 'Ingresa tu correo electrónico.';
  } else if (!isValidEmail(cleanEmail)) {
    errors.email = 'Ingresa un correo electrónico válido.';
  }

  const checks = getPasswordChecks(rawPassword);
  if (!rawPassword) {
    errors.password = 'Crea una contraseña.';
  } else if (!checks.minLength) {
    errors.password = 'Debe tener al menos 8 caracteres.';
  } else if (!checks.hasLetter || !checks.hasNumber) {
    errors.password = 'Debe incluir al menos una letra y un número.';
  } else if (!checks.maxLength) {
    errors.password = 'No puede superar los 72 caracteres.';
  }

  if (!rawConfirm) {
    errors.confirmPassword = 'Confirma tu contraseña.';
  } else if (rawPassword !== rawConfirm) {
    errors.confirmPassword = 'Las contraseñas no coinciden.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data: {
      name: cleanName,
      email: cleanEmail,
      password: rawPassword,
      confirmPassword: rawConfirm,
    },
  };
}

function toMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function findOverlappingClass(
  { dayOfWeek, startTime, endTime, editingId = null },
  existingClasses = []
) {
  const startMin = toMinutes(startTime);
  const endMin = toMinutes(endTime);

  return (
    existingClasses.find((item) => {
      if (editingId && item.id === editingId) return false;
      if (item.day_of_week !== dayOfWeek) return false;
      const itemStart = normalizeTimeStr(item.start_time?.slice(0, 5));
      const itemEnd = normalizeTimeStr(item.end_time?.slice(0, 5));
      if (!itemStart || !itemEnd) return false;
      return startMin < toMinutes(itemEnd) && toMinutes(itemStart) < endMin;
    }) || null
  );
}

export function validateClassForm(
  { subject, room, dayOfWeek, startTime, endTime, color },
  existingClasses = [],
  editingId = null
) {
  const errors = {};
  const cleanSubject = typeof subject === 'string' ? subject.trim() : '';
  const cleanRoom = typeof room === 'string' ? room.trim() : '';

  if (!cleanSubject) {
    errors.subject = 'Ingresa el nombre de la materia.';
  } else if (cleanSubject.length < 2 || cleanSubject.length > 80) {
    errors.subject = 'La materia debe tener entre 2 y 80 caracteres.';
  }

  if (cleanRoom.length > 60) {
    errors.room = 'El aula no puede superar los 60 caracteres.';
  }

  const day = Number(dayOfWeek);
  if (!Number.isInteger(day) || day < 1 || day > 7) {
    errors.dayOfWeek = 'Selecciona un día de la semana válido.';
  }

  const normalizedStart = normalizeTimeStr(startTime);
  const normalizedEnd = normalizeTimeStr(endTime);

  if (!normalizedStart) {
    errors.startTime = 'Formato inválido (usa HH:MM, ej. 08:00).';
  }
  if (!normalizedEnd) {
    errors.endTime = 'Formato inválido (usa HH:MM, ej. 10:00).';
  }

  if (normalizedStart && normalizedEnd) {
    if (toMinutes(normalizedEnd) <= toMinutes(normalizedStart)) {
      errors.endTime = 'La hora de fin debe ser posterior a la de inicio.';
    } else if (Number.isInteger(day)) {
      const conflict = findOverlappingClass(
        { dayOfWeek: day, startTime: normalizedStart, endTime: normalizedEnd, editingId },
        existingClasses
      );
      if (conflict) {
        errors.startTime = `Se cruza con "${conflict.subject}" (${conflict.start_time.slice(0, 5)} - ${conflict.end_time.slice(0, 5)}).`;
      }
    }
  }

  const cleanColor = typeof color === 'string' ? color.trim() : '';
  if (!HEX_COLOR_REGEX.test(cleanColor)) {
    errors.color = 'Selecciona un color válido.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    payload:
      Object.keys(errors).length === 0
        ? {
            subject: cleanSubject,
            room: cleanRoom || null,
            day_of_week: day,
            start_time: `${normalizedStart}:00`,
            end_time: `${normalizedEnd}:00`,
            color: cleanColor,
          }
        : null,
  };
}

export function validateTaskForm(
  { title, description, dateStr, timeStr, classId },
  classes = [],
  { isEditing = false } = {}
) {
  const errors = {};
  const cleanTitle = typeof title === 'string' ? title.trim() : '';
  const cleanDescription = typeof description === 'string' ? description.trim() : '';

  if (!cleanTitle) {
    errors.title = 'Ingresa el título de la actividad.';
  } else if (cleanTitle.length < 2 || cleanTitle.length > 120) {
    errors.title = 'El título debe tener entre 2 y 120 caracteres.';
  }

  if (cleanDescription.length > 500) {
    errors.description = 'La descripción no puede superar los 500 caracteres.';
  }

  const { date: parsedDate, error: dateTimeError } = parseDateTimeInputs(dateStr, timeStr);
  if (dateTimeError || !parsedDate) {
    errors.dateStr = dateTimeError || 'Fecha u hora inválida.';
  } else if (!isEditing && parsedDate.getTime() < Date.now() - 60_000) {
    errors.dateStr = 'La fecha y hora límite no pueden estar en el pasado.';
  }

  if (classId !== null && classId !== undefined) {
    const classExists = classes.some((c) => c.id === classId);
    if (!classExists) {
      errors.classId = 'La materia seleccionada ya no existe.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    payload:
      Object.keys(errors).length === 0 && parsedDate
        ? {
            title: cleanTitle,
            description: cleanDescription || null,
            class_id: classId ?? null,
            due_date: parsedDate.toISOString(),
          }
        : null,
  };
}
