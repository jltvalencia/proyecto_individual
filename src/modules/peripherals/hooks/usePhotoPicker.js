import { useCallback, useState } from 'react';
import { PeripheralError } from '../contracts';
import { haptics, photoService } from '../container';

/**
 * Hook puente para elegir foto desde cámara o galería con manejo de permisos.
 */
export function usePhotoPicker(service = photoService, hapticsProvider = haptics) {
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState(null);
  const [isBlocked, setIsBlocked] = useState(false);

  const pickPhoto = useCallback(
    async (origin) => {
      setPicking(true);
      setError(null);
      setIsBlocked(false);

      try {
        const photo = await service.pick(origin);
        if (photo) {
          void hapticsProvider.tap();
        }
        return photo;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudo seleccionar la imagen.');
        setIsBlocked(err instanceof PeripheralError ? err.isBlocked : false);
        void hapticsProvider.error();
        return null;
      } finally {
        setPicking(false);
      }
    },
    [service, hapticsProvider]
  );

  const clearError = useCallback(() => {
    setError(null);
    setIsBlocked(false);
  }, []);

  return { picking, error, isBlocked, pickPhoto, clearError };
}
