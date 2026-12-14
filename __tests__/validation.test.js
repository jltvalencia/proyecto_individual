/* global describe, test, expect */
import {
  validateLoginForm,
  validateRegisterForm,
  validateClassForm,
  validateTaskForm,
} from '../src/shared/utils/validation';
import { parseScannedQr } from '../src/shared/utils/qrParser';

describe('Validaciones de autenticación', () => {
  test('valida login con email normalizado y campos requeridos', () => {
    const empty = validateLoginForm({ email: '', password: '' });
    expect(empty.valid).toBe(false);
    expect(empty.errors.email).toBeTruthy();
    expect(empty.errors.password).toBeTruthy();

    const ok = validateLoginForm({ email: '  User@Example.COM ', password: 'secret12' });
    expect(ok.valid).toBe(true);
    expect(ok.data.email).toBe('user@example.com');
  });

  test('valida registro con contraseña segura y confirmación coincidente', () => {
    const weak = validateRegisterForm({
      name: 'L',
      email: 'bad-email',
      password: 'abcdefg',
      confirmPassword: 'different',
    });
    expect(weak.valid).toBe(false);
    expect(weak.errors.name).toBeTruthy();
    expect(weak.errors.email).toBeTruthy();
    expect(weak.errors.password).toBeTruthy();
    expect(weak.errors.confirmPassword).toBeTruthy();

    const ok = validateRegisterForm({
      name: 'Leonardo Valencia',
      email: 'leo@example.com',
      password: 'Password1',
      confirmPassword: 'Password1',
    });
    expect(ok.valid).toBe(true);
    expect(ok.errors).toEqual({});
  });
});

describe('Validaciones de clases', () => {
  const existing = [
    {
      id: '11111111-1111-4111-8111-111111111111',
      subject: 'Base de Datos',
      day_of_week: 2,
      start_time: '08:00:00',
      end_time: '10:00:00',
    },
  ];

  test('rechaza hora de fin menor o igual que hora de inicio', () => {
    const res = validateClassForm(
      {
        subject: 'Calculo',
        room: 'A-101',
        dayOfWeek: 3,
        startTime: '10:00',
        endTime: '09:00',
        color: '#7C3AED',
      },
      existing
    );
    expect(res.valid).toBe(false);
    expect(res.errors.endTime).toBeTruthy();
  });

  test('detecta cruce de horario el mismo día y permite editar la misma clase', () => {
    const overlap = validateClassForm(
      {
        subject: 'Redes',
        room: 'Lab 2',
        dayOfWeek: 2,
        startTime: '09:00',
        endTime: '11:00',
        color: '#7C3AED',
      },
      existing
    );
    expect(overlap.valid).toBe(false);
    expect(overlap.errors.startTime).toContain('Se cruza');

    const editingSame = validateClassForm(
      {
        subject: 'Base de Datos II',
        room: 'Lab 2',
        dayOfWeek: 2,
        startTime: '08:30',
        endTime: '10:00',
        color: '#7C3AED',
      },
      existing,
      '11111111-1111-4111-8111-111111111111'
    );
    expect(editingSame.valid).toBe(true);
  });
});

describe('Validaciones de tareas', () => {
  const classes = [{ id: '11111111-1111-4111-8111-111111111111', subject: 'Base de Datos' }];

  test('rechaza fecha en el pasado al crear nueva tarea y materia inexistente', () => {
    const res = validateTaskForm(
      {
        title: 'Taller 1',
        description: '',
        dateStr: '2020-01-10',
        timeStr: '10:00',
        classId: '99999999-9999-4999-8999-999999999999',
      },
      classes,
      { isEditing: false }
    );
    expect(res.valid).toBe(false);
    expect(res.errors.dateStr).toBeTruthy();
    expect(res.errors.classId).toBeTruthy();
  });

  test('acepta tarea válida con fecha futura y materia vinculada', () => {
    const futureYear = new Date().getFullYear() + 1;
    const res = validateTaskForm(
      {
        title: 'Proyecto Final',
        description: 'Subir repositorio',
        dateStr: `${futureYear}-06-15`,
        timeStr: '18:00',
        classId: '11111111-1111-4111-8111-111111111111',
      },
      classes,
      { isEditing: false }
    );
    expect(res.valid).toBe(true);
    expect(res.payload.title).toBe('Proyecto Final');
  });
});

describe('Parser de códigos QR', () => {
  test('reconoce JSON de clase, JSON de tarea, URL y texto plano', () => {
    const classQr = parseScannedQr(
      JSON.stringify({
        type: 'class',
        subject: 'Física II',
        room: 'Lab 3',
        day_of_week: 4,
        start_time: '14:00',
        end_time: '16:00',
        color: '#06B6D4',
      })
    );
    expect(classQr.kind).toBe('class');
    expect(classQr.prefill.subject).toBe('Física II');
    expect(classQr.prefill.start_time).toBe('14:00:00');

    const taskQr = parseScannedQr(
      JSON.stringify({ type: 'task', title: 'Entregar informe', description: 'PDF' })
    );
    expect(taskQr.kind).toBe('task');
    expect(taskQr.prefill.title).toBe('Entregar informe');

    const urlQr = parseScannedQr('https://expo.dev');
    expect(urlQr.kind).toBe('url');
    expect(urlQr.url).toBe('https://expo.dev');

    const textQr = parseScannedQr('Laboratorio 4 - Bloque B');
    expect(textQr.kind).toBe('text');
    expect(textQr.raw).toBe('Laboratorio 4 - Bloque B');
  });
});
