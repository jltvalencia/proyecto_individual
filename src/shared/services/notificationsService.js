import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

let androidChannelAttempted = false;

if (Platform.OS !== 'web') {
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
  } catch (err) {
    console.warn('Error configurando notificación:', err);
  }
}

async function ensureAndroidNotificationChannel() {
  if (Platform.OS !== 'android' || androidChannelAttempted) return;
  androidChannelAttempted = true;

  try {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Recordatorios Académicos',
      importance: Notifications.AndroidImportance?.MAX ?? 7,
    });
  } catch {
    // En Expo Go / ciertos dispositivos Android, ExpoNotificationChannelManager
    // puede fallar al serializar el canal; las notificaciones locales pueden continuar sin bloquear el guardado.
  }
}

export async function requestNotificationPermissions() {
  if (Platform.OS === 'web') return false;
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      return false;
    }

    await ensureAndroidNotificationChannel();
    return true;
  } catch (err) {
    console.warn('Error solicitando permisos de notificación:', err);
    return false;
  }
}

export async function scheduleTaskAlert(title, dueDateISO) {
  if (Platform.OS === 'web') return null;
  try {
    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) return null;

    const triggerDate = new Date(new Date(dueDateISO).getTime() - 30 * 60 * 1000);
    if (triggerDate <= new Date()) return null;

    return await Notifications.scheduleNotificationAsync({
      content: {
        title: '⏰ Actividad próxima a vencer',
        body: `"${title}" vence en 30 minutos.`,
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
      },
    });
  } catch (err) {
    console.warn('Error programando alerta de tarea:', err);
    return null;
  }
}

export async function scheduleClassAlert(subject, room, expoWeekday, hour, minute) {
  if (Platform.OS === 'web') return null;
  try {
    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) return null;

    let alertHour = hour;
    let alertMinute = minute - 15;
    if (alertMinute < 0) {
      alertMinute += 60;
      alertHour = alertHour === 0 ? 23 : alertHour - 1;
    }

    return await Notifications.scheduleNotificationAsync({
      content: {
        title: `📚 Clase en 15 min: ${subject}`,
        body: room ? `Aula: ${room}` : 'Prepárate para entrar a clase.',
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday: expoWeekday,
        hour: alertHour,
        minute: alertMinute,
      },
    });
  } catch (err) {
    console.warn('Error programando alerta de clase:', err);
    return null;
  }
}

export async function cancelAlert(notificationId) {
  if (Platform.OS === 'web' || !notificationId) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (err) {
    console.warn('Error cancelando notificación:', err);
  }
}

/**
 * Muestra una notificación local inmediata tras guardar un registro.
 * Si no hay permiso o falla, devuelve false sin bloquear la operación.
 */
export async function notifySavedLocally(title, body) {
  if (Platform.OS === 'web') return false;
  try {
    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) return false;

    await Notifications.scheduleNotificationAsync({
      content: { title, body, sound: false },
      trigger: null,
    });
    return true;
  } catch {
    return false;
  }
}
