import { Share } from 'react-native';

/**
 * Adaptador para compartir contenido usando el menú nativo del sistema.
 */
export class NativeShareAdapter {
  async share({ title, message }) {
    const result = await Share.share({ title, message });
    return result.action === Share.sharedAction;
  }
}
