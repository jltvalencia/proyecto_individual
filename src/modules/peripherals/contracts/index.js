/**
 * Contratos e interfaces de los periféricos del dispositivo (Principios I y D de SOLID).
 * Esta capa NO importa ninguna librería de Expo ni React Native.
 */

export const PERMISSION_STATE = {
  GRANTED: 'granted',
  DENIED: 'denied',
  BLOCKED: 'blocked',
};

export class PeripheralError extends Error {
  constructor(message, isBlocked = false) {
    super(message);
    this.name = 'PeripheralError';
    this.isBlocked = Boolean(isBlocked);
  }
}

/**
 * @typedef {'granted' | 'denied' | 'blocked'} PermissionState
 * @typedef {{ latitude: number, longitude: number }} GpsPoint
 * @typedef {{ uri: string, name: string, type: string, bytes?: number }} PickedPhoto
 * @typedef {{ x: number, y: number, z: number }} MotionSample
 * @typedef {{ title: string, message: string }} SharePayload
 *
 * @typedef {{
 *   requestPermission: () => Promise<PermissionState>,
 *   readPosition: () => Promise<GpsPoint>,
 * }} LocationProvider
 *
 * @typedef {{
 *   requestCameraPermission: () => Promise<PermissionState>,
 *   takePhoto: () => Promise<PickedPhoto | null>,
 *   pickFromGallery: () => Promise<PickedPhoto | null>,
 * }} PhotoProvider
 *
 * @typedef {{
 *   tap: () => Promise<void>,
 *   success: () => Promise<void>,
 *   error: () => Promise<void>,
 * }} HapticsProvider
 *
 * @typedef {{
 *   isAvailable: () => Promise<boolean>,
 *   authenticate: (reason?: string) => Promise<{ success: boolean, error?: string }>,
 * }} BiometricProvider
 *
 * @typedef {{
 *   listen: (onSample: (sample: MotionSample) => void) => () => void,
 * }} MotionProvider
 *
 * @typedef {{
 *   share: (payload: SharePayload) => Promise<boolean>,
 * }} ShareProvider
 */
