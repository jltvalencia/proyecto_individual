/**
 * Servicio de biometría (Principio S y D de SOLID).
 */
export class BiometricService {
  constructor(provider) {
    this.provider = provider;
  }

  async getAvailability() {
    const ready = await this.provider.isAvailable();
    return { supported: ready, enrolled: ready, ready };
  }

  async authenticate(reason) {
    return this.provider.authenticate(reason);
  }
}
