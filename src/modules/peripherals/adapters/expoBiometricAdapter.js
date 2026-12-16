import { Platform } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';

/**
 * Adaptador de biometría con `expo-local-authentication`.
 */
export class ExpoBiometricAdapter {
  async isAvailable() {
    if (Platform.OS === 'web') return false;
    try {
      const hardware = await LocalAuthentication.hasHardwareAsync();
      if (!hardware) return false;
      return Boolean(await LocalAuthentication.isEnrolledAsync());
    } catch {
      return false;
    }
  }

  async authenticate(reason = 'Verifica tu identidad para continuar') {
    if (Platform.OS === 'web') return { success: true };
    try {
      return await LocalAuthentication.authenticateAsync({
        promptMessage: 'Desbloquea Mi Horario',
        promptSubtitle: reason,
        cancelLabel: 'Cancelar',
        fallbackLabel: 'Usar PIN del dispositivo',
        disableDeviceFallback: false,
      });
    } catch {
      return { success: false, error: 'unknown' };
    }
  }
}
