import { PERMISSION_STATE, PeripheralError } from '../contracts';
import { validatePhoto } from '../logic/photoValidator';

/**
 * Servicio de cámara y galería (Principio S y D de SOLID):
 * gestiona permisos, captura/selección y validación JPG/PNG <= 2 MB.
 */
export class PhotoService {
  constructor(provider) {
    this.provider = provider;
  }

  async pick(origin) {
    if (origin === 'camera') {
      const permission = await this.provider.requestCameraPermission();
      if (permission === PERMISSION_STATE.BLOCKED) {
        throw new PeripheralError(
          'El permiso de la cámara está bloqueado. Actívalo en los Ajustes del teléfono.',
          true
        );
      }
      if (permission === PERMISSION_STATE.DENIED) {
        throw new PeripheralError(
          'Necesitamos el permiso de la cámara para tomar la foto de tus apuntes.',
          false
        );
      }
    }

    const photo =
      origin === 'camera'
        ? await this.provider.takePhoto()
        : await this.provider.pickFromGallery();

    if (!photo) return null;

    const validationProblem = validatePhoto(photo);
    if (validationProblem) {
      throw new PeripheralError(validationProblem, false);
    }

    return photo;
  }
}
