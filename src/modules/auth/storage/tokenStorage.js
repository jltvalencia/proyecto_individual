import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

const AUTH_STORAGE_KEY = 'horario_auth_session_v1';

/**
 * Almacén cifrado de tokens usando SecureStore en móvil y AsyncStorage en web.
 * Migra transparentemente sesiones previas guardadas en AsyncStorage.
 */
export const tokenStorage = {
  async read() {
    try {
      if (Platform.OS === 'web') {
        const raw = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      }

      const secureRaw = await SecureStore.getItemAsync(AUTH_STORAGE_KEY);
      if (secureRaw) {
        return JSON.parse(secureRaw);
      }

      // Migración suave desde AsyncStorage si el usuario tenía sesión previa
      const legacyRaw = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
      if (legacyRaw) {
        await SecureStore.setItemAsync(AUTH_STORAGE_KEY, legacyRaw);
        await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
        return JSON.parse(legacyRaw);
      }
      return null;
    } catch {
      return null;
    }
  },

  async save(payload) {
    const serialized = JSON.stringify(payload);
    if (Platform.OS === 'web') {
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, serialized);
      return;
    }
    await SecureStore.setItemAsync(AUTH_STORAGE_KEY, serialized);
  },

  async clear() {
    if (Platform.OS !== 'web') {
      await SecureStore.deleteItemAsync(AUTH_STORAGE_KEY).catch(() => {});
    }
    await AsyncStorage.removeItem(AUTH_STORAGE_KEY).catch(() => {});
  },
};
