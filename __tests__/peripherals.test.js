/* global describe, test, expect, jest */
import { PERMISSION_STATE, PeripheralError } from '../src/modules/peripherals/contracts';
import { createShakeDetector, magnitude } from '../src/modules/peripherals/logic/shakeDetector';
import { PHOTO_MAX_BYTES, validatePhoto } from '../src/modules/peripherals/logic/photoValidator';
import {
  formatClassShareMessage,
  formatTaskShareMessage,
} from '../src/modules/peripherals/logic/shareFormatter';
import { LocationService } from '../src/modules/peripherals/services/locationService';
import { PhotoService } from '../src/modules/peripherals/services/photoService';
import { MotionService } from '../src/modules/peripherals/services/motionService';
import { ShareService } from '../src/modules/peripherals/services/shareService';
import { parseScannedQr } from '../src/shared/utils/qrParser';

describe('Lógica pura de periféricos', () => {
  test('detector de sacudida: reposo 1g, umbral y enfriamiento con reloj falso', () => {
    expect(magnitude({ x: 0, y: 0, z: 1 })).toBeCloseTo(1);
    expect(createShakeDetector()({ x: 0, y: 0, z: 1 })).toBe(false);
    expect(createShakeDetector()({ x: 2, y: 1.5, z: 1 })).toBe(true);

    let clock = 0;
    const detector = createShakeDetector({ now: () => clock, cooldownMs: 1000 });
    const strong = { x: 3, y: 0, z: 0 };

    expect(detector(strong)).toBe(true);
    clock = 500;
    expect(detector(strong)).toBe(false);
    clock = 1500;
    expect(detector(strong)).toBe(true);
  });

  test('validador de fotos: acepta JPG/PNG <= 2MB y rechaza otros tipos o exceso de peso', () => {
    const base = { uri: 'file://apunte.jpg', name: 'apunte.jpg', type: 'image/jpeg', bytes: 1024 };
    expect(validatePhoto(base)).toBeNull();
    expect(validatePhoto({ ...base, type: 'image/png', name: 'apunte.png' })).toBeNull();
    expect(validatePhoto({ ...base, type: 'image/gif' })).toMatch(/JPG o PNG/);
    expect(validatePhoto({ ...base, bytes: PHOTO_MAX_BYTES + 1 })).toMatch(/2 MB/);
    expect(validatePhoto({ ...base, bytes: undefined })).toBeNull();
  });

  test('formateador de compartir incluye Google Maps cuando la clase tiene GPS', () => {
    const msg = formatClassShareMessage({
      subject: 'Programación Móvil',
      day_of_week: 2,
      start_time: '08:00:00',
      end_time: '10:00:00',
      room: 'Lab 4',
      latitude: -0.2202,
      longitude: -78.5122,
    });
    expect(msg.title).toBe('Programación Móvil');
    expect(msg.message).toContain('Lab 4');
    expect(msg.message).toContain('https://www.google.com/maps?q=-0.2202,-78.5122');

    const taskMsg = formatTaskShareMessage(
      { title: 'Informe', description: 'Subir PDF', due_date: '2026-12-20T18:00:00.000Z', is_completed: false },
      'Base de Datos'
    );
    expect(taskMsg.message).toContain('Base de Datos');
    expect(taskMsg.message).toContain('Informe');
  });

  test('parser QR y códigos de barras distingue deep-links, búsqueda y códigos EAN-13', () => {
    const id = '3f2b8c1e-5a4d-4e6f-9a1b-0c2d3e4f5a6b';
    expect(parseScannedQr(`horario://class/${id}`)).toEqual({
      kind: 'classById',
      id,
      raw: `horario://class/${id}`,
    });
    expect(parseScannedQr(`horario://task/${id}`)).toEqual({
      kind: 'taskById',
      id,
      raw: `horario://task/${id}`,
    });
    expect(parseScannedQr('horario://search/Calculo')).toEqual({
      kind: 'search',
      query: 'Calculo',
      raw: 'horario://search/Calculo',
    });
    expect(parseScannedQr('7861001234567', 'ean13')).toEqual({
      kind: 'barcode',
      raw: '7861001234567',
      query: '7861001234567',
    });
  });
});

describe('Servicios de periféricos con proveedores falsos (SOLID L y D)', () => {
  test('LocationService maneja concedido, denegado y bloqueado', async () => {
    const grantedSvc = new LocationService({
      requestPermission: async () => PERMISSION_STATE.GRANTED,
      readPosition: async () => ({ latitude: -0.22, longitude: -78.51 }),
    });
    await expect(grantedSvc.getCurrentPosition()).resolves.toEqual({
      latitude: -0.22,
      longitude: -78.51,
    });

    const deniedSvc = new LocationService({
      requestPermission: async () => PERMISSION_STATE.DENIED,
      readPosition: async () => ({ latitude: 0, longitude: 0 }),
    });
    await expect(deniedSvc.getCurrentPosition()).rejects.toMatchObject({
      name: 'PeripheralError',
      isBlocked: false,
    });

    const blockedSvc = new LocationService({
      requestPermission: async () => PERMISSION_STATE.BLOCKED,
      readPosition: async () => ({ latitude: 0, longitude: 0 }),
    });
    await expect(blockedSvc.getCurrentPosition()).rejects.toMatchObject({
      name: 'PeripheralError',
      isBlocked: true,
    });
  });

  test('PhotoService valida permisos de cámara y rechaza imágenes inválidas', async () => {
    const svc = new PhotoService({
      requestCameraPermission: async () => PERMISSION_STATE.GRANTED,
      takePhoto: async () => ({
        uri: 'file://a.gif',
        name: 'a.gif',
        type: 'image/gif',
        bytes: 500,
      }),
      pickFromGallery: async () => ({
        uri: 'file://b.jpg',
        name: 'b.jpg',
        type: 'image/jpeg',
        bytes: 1500,
      }),
    });

    await expect(svc.pick('camera')).rejects.toBeInstanceOf(PeripheralError);
    await expect(svc.pick('gallery')).resolves.toMatchObject({ name: 'b.jpg' });
  });

  test('MotionService y ShareService delegan en proveedores inyectados', async () => {
    let emittedListener = null;
    const stopMock = jest.fn();
    const motionSvc = new MotionService({
      listen: (cb) => {
        emittedListener = cb;
        return stopMock;
      },
    });

    const onShake = jest.fn();
    const stop = motionSvc.onShake(onShake, { threshold: 2.3, cooldownMs: 1000 });
    emittedListener({ x: 0, y: 0, z: 1 });
    expect(onShake).not.toHaveBeenCalled();
    emittedListener({ x: 2.5, y: 0, z: 0 });
    expect(onShake).toHaveBeenCalledTimes(1);
    stop();
    expect(stopMock).toHaveBeenCalledTimes(1);

    const shareProvider = { share: jest.fn().mockResolvedValue(true) };
    const shareSvc = new ShareService(shareProvider);
    await expect(
      shareSvc.shareClass({
        subject: 'Redes',
        day_of_week: 3,
        start_time: '10:00:00',
        end_time: '12:00:00',
      })
    ).resolves.toBe(true);
    expect(shareProvider.share).toHaveBeenCalledTimes(1);
  });
});
