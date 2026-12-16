import * as Location from 'expo-location';
import { PERMISSION_STATE } from '../contracts';

/**
 * Adaptador de GPS con `expo-location` (patrón Adapter).
 * Es el único archivo de ubicación que importa `expo-location`.
 */
export class ExpoLocationAdapter {
  async requestPermission() {
    const response = await Location.requestForegroundPermissionsAsync();
    if (response.granted) return PERMISSION_STATE.GRANTED;
    return response.canAskAgain ? PERMISSION_STATE.DENIED : PERMISSION_STATE.BLOCKED;
  }

  async readPosition() {
    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return {
      latitude: Number(position.coords.latitude.toFixed(6)),
      longitude: Number(position.coords.longitude.toFixed(6)),
    };
  }
}
