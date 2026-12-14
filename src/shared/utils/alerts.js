import { Alert, Platform } from 'react-native';

/**
 * Muestra un diálogo estándar de confirmación antes de eliminar un elemento.
 */
export function confirmDelete({ title, message, onConfirm }) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`)) {
      onConfirm?.();
    }
    return;
  }

  Alert.alert(title, message, [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Eliminar', style: 'destructive', onPress: onConfirm },
  ]);
}
