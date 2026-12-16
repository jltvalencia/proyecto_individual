import { biometricService } from '../../modules/peripherals/container';

/**
 * Verifica si el dispositivo tiene hardware biométrico y credenciales registradas.
 */
export async function getBiometricAvailability() {
  return biometricService.getAvailability();
}

/**
 * Solicita autenticación biométrica (huella, Face ID o PIN del dispositivo).
 */
export async function authenticateWithBiometrics({
  promptSubtitle = 'Verifica tu identidad para continuar',
} = {}) {
  return biometricService.authenticate(promptSubtitle);
}
