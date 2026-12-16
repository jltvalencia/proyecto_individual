import { createShakeDetector } from '../logic/shakeDetector';

/**
 * Servicio de detección de sacudidas sobre un proveedor de movimiento inyectado.
 */
export class MotionService {
  constructor(provider) {
    this.provider = provider;
  }

  onShake(callback, detectorOptions = {}) {
    const isShake = createShakeDetector(detectorOptions);
    return this.provider.listen((sample) => {
      if (isShake(sample)) {
        callback();
      }
    });
  }
}
