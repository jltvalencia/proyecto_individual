import { PERMISSION_STATE, PeripheralError } from '../contracts';

/**
 * Servicio de ubicación (Principio S y D de SOLID):
 * pide permiso, traduce los 3 estados y entrega las coordenadas GPS actuales.
 */
export class LocationService {
  constructor(provider) {
    this.provider = provider;
  }

  async getCurrentPosition() {
    const permission = await this.provider.requestPermission();
    if (permission === PERMISSION_STATE.BLOCKED) {
      throw new PeripheralError(
        'El permiso de ubicación está bloqueado. Actívalo en los Ajustes del teléfono.',
        true
      );
    }
    if (permission === PERMISSION_STATE.DENIED) {
      throw new PeripheralError(
        'Necesitamos el permiso de ubicación para capturar las coordenadas de la clase.',
        false
      );
    }

    try {
      return await this.provider.readPosition();
    } catch {
      throw new PeripheralError(
        'No se pudo leer el GPS. Verifica que la ubicación esté encendida.',
        false
      );
    }
  }
}
