import { Platform } from 'react-native';
import { Camera } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { getRecordingPermissionsAsync, requestRecordingPermissionsAsync } from 'expo-audio';
import { UI_COLORS } from '../constants/ui';
import { requestNotificationPermissions } from './notificationsService';

function combineResponses(responses) {
  const granted = responses.every((r) => r?.granted || r?.status === 'granted');
  const canAskAgain = responses.some((r) => !r?.granted && r?.canAskAgain !== false);
  return {
    granted,
    canAskAgain: granted ? true : canAskAgain,
    status: granted ? 'granted' : responses.some((r) => r?.status === 'denied') ? 'denied' : 'undetermined',
  };
}

async function safeCall(fn, fallback = { granted: false, canAskAgain: false, status: 'undetermined' }) {
  try {
    return (await fn()) || fallback;
  } catch (err) {
    console.warn('Error verificando o solicitando permiso:', err);
    return fallback;
  }
}

export const PERMISSION_DEFINITIONS = [
  {
    key: 'camera_gallery',
    title: 'Cámara y Galería',
    description: 'Para tomar fotos de tus apuntes y acceder a imágenes de tu galería.',
    icon: '📸',
    color: UI_COLORS.magenta,
    softBg: UI_COLORS.magentaSoft,
    check: async () => {
      const camera = await safeCall(() => Camera.getCameraPermissionsAsync());
      const gallery = await safeCall(() => MediaLibrary.getPermissionsAsync(false, ['photo']));
      return combineResponses([camera, gallery]);
    },
    request: async () => {
      let camera = await safeCall(() => Camera.getCameraPermissionsAsync());
      if (!camera.granted && camera.canAskAgain !== false) {
        camera = await safeCall(() => Camera.requestCameraPermissionsAsync());
      }

      let gallery = await safeCall(() => MediaLibrary.getPermissionsAsync(false, ['photo']));
      if (!gallery.granted && gallery.canAskAgain !== false) {
        gallery = await safeCall(() => MediaLibrary.requestPermissionsAsync(false, ['photo']));
      }

      return combineResponses([camera, gallery]);
    },
  },
  {
    key: 'location',
    title: 'Ubicación (GPS)',
    description: 'Para recordatorios contextuales y ubicación de tus clases.',
    icon: '📍',
    color: UI_COLORS.accentDark,
    softBg: UI_COLORS.accentSoft,
    check: () => safeCall(() => Location.getForegroundPermissionsAsync()),
    request: () => safeCall(() => Location.requestForegroundPermissionsAsync()),
  },
  {
    key: 'notifications',
    title: 'Notificaciones',
    description: 'Para avisarte antes de cada clase y actividad próxima a vencer.',
    icon: '🔔',
    color: UI_COLORS.primaryVibrant,
    softBg: UI_COLORS.primaryLight,
    check: () => safeCall(() => Notifications.getPermissionsAsync()),
    request: async () => {
      const granted = await requestNotificationPermissions();
      const latest = await safeCall(() => Notifications.getPermissionsAsync());
      return {
        ...latest,
        granted: granted || latest.granted || latest.status === 'granted',
      };
    },
  },
  {
    key: 'microphone',
    title: 'Micrófono',
    description: 'Para grabar notas de voz y recordatorios hablados.',
    icon: '🎙️',
    color: UI_COLORS.warningVibrant,
    softBg: UI_COLORS.warningSoft,
    check: () => safeCall(() => getRecordingPermissionsAsync()),
    request: () => safeCall(() => requestRecordingPermissionsAsync()),
  },
];

/**
 * Consulta el estado actual de los 4 permisos principales de la app.
 */
export async function getStartupPermissionsStatus() {
  if (Platform.OS === 'web') {
    return PERMISSION_DEFINITIONS.map((def) => ({
      ...def,
      granted: true,
      canAskAgain: true,
      status: 'granted',
    }));
  }

  const results = [];
  for (const def of PERMISSION_DEFINITIONS) {
    const res = await def.check();
    results.push({
      ...def,
      granted: Boolean(res.granted || res.status === 'granted'),
      canAskAgain: res.canAskAgain !== false,
      status: res.status || 'undetermined',
    });
  }
  return results;
}

/**
 * Solicita un permiso específico por su clave.
 */
export async function requestSingleStartupPermission(key) {
  const def = PERMISSION_DEFINITIONS.find((item) => item.key === key);
  if (!def || Platform.OS === 'web') return null;

  const res = await def.request();
  return {
    ...def,
    granted: Boolean(res.granted || res.status === 'granted'),
    canAskAgain: res.canAskAgain !== false,
    status: res.status || 'undetermined',
  };
}

/**
 * Solicita secuencialmente al abrir la app los permisos principales que aún no estén concedidos.
 */
export async function requestMissingStartupPermissions() {
  if (Platform.OS === 'web') {
    return getStartupPermissionsStatus();
  }

  const results = [];
  for (const def of PERMISSION_DEFINITIONS) {
    let res = await def.check();
    if (!res.granted && res.status !== 'granted' && res.canAskAgain !== false) {
      res = await def.request();
    }
    results.push({
      ...def,
      granted: Boolean(res.granted || res.status === 'granted'),
      canAskAgain: res.canAskAgain !== false,
      status: res.status || 'undetermined',
    });
  }
  return results;
}
