import { Platform } from 'react-native';
import { Accelerometer } from 'expo-sensors';

const UPDATE_INTERVAL_MS = 120;

/**
 * Adaptador de acelerómetro con `expo-sensors`.
 */
export class ExpoMotionAdapter {
  listen(onSample) {
    if (Platform.OS === 'web') {
      return () => {};
    }

    let subscription = null;
    let active = true;

    (async () => {
      try {
        const available = await Accelerometer.isAvailableAsync();
        if (!available || !active) return;
        Accelerometer.setUpdateInterval(UPDATE_INTERVAL_MS);
        subscription = Accelerometer.addListener((sample) => {
          onSample(sample);
        });
      } catch (err) {
        console.warn('Error iniciando acelerómetro:', err);
      }
    })();

    return () => {
      active = false;
      subscription?.remove();
    };
  }
}
