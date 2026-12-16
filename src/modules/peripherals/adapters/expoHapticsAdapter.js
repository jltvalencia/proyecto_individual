import { Platform, Vibration } from 'react-native';
import * as Haptics from 'expo-haptics';

/**
 * Adaptador de vibración háptica con `expo-haptics`.
 * En web o dispositivos sin motor háptico, ignora sin lanzar errores.
 */
export class ExpoHapticsAdapter {
  async tap() {
    if (Platform.OS === 'web') return;
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      try {
        Vibration.vibrate(40);
      } catch {
        // Ignorar si no hay vibración disponible
      }
    }
  }

  async success() {
    if (Platform.OS === 'web') return;
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      try {
        Vibration.vibrate(60);
      } catch {
        // Ignorar si no hay vibración disponible
      }
    }
  }

  async error() {
    if (Platform.OS === 'web') return;
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } catch {
      // Ignorar si no hay vibración disponible
    }
  }
}
