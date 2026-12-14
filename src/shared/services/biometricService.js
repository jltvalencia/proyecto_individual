import { Platform } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';

/**
 * Verifica si el dispositivo tiene hardware biométrico y credenciales registradas.
 */
export async function getBiometricAvailability() {
  if (Platform.OS === 'web') {
    return { supported: false, enrolled: false, ready: false };
  }

  try {
    const supported = await LocalAuthentication.hasHardwareAsync();
    if (!supported) {
      return { supported: false, enrolled: false, ready: false };
    }
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    return { supported: true, enrolled, ready: Boolean(enrolled) };
  } catch (err) {
    console.warn('Error verificando biometría:', err);
    return { supported: false, enrolled: false, ready: false };
  }
}

/**
 * Solicita autenticación biométrica (huella, Face ID o PIN del dispositivo).
 */
export async function authenticateWithBiometrics({
  promptMessage = 'Desbloquea Mi Horario',
  promptSubtitle = 'Verifica tu identidad para continuar',
} = {}) {
  if (Platform.OS === 'web') {
    return { success: true };
  }

  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      promptSubtitle,
      cancelLabel: 'Cancelar',
      fallbackLabel: 'Usar PIN del dispositivo',
      disableDeviceFallback: false,
    });
    return result;
  } catch (err) {
    console.warn('Error en autenticación biométrica:', err);
    return { success: false, error: 'unknown' };
  }
}
