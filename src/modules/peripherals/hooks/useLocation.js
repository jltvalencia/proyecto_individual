import { useCallback, useState } from 'react';
import { PeripheralError } from '../contracts';
import { haptics, locationService } from '../container';

/**
 * Hook puente para capturar la ubicación GPS actual desde pantallas/modales.
 */
export function useLocation(service = locationService, hapticsProvider = haptics) {
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState(null);
  const [isBlocked, setIsBlocked] = useState(false);

  const getCurrentPosition = useCallback(async () => {
    setLocating(true);
    setError(null);
    setIsBlocked(false);
    void hapticsProvider.tap();

    try {
      return await service.getCurrentPosition();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo obtener la ubicación.');
      setIsBlocked(err instanceof PeripheralError ? err.isBlocked : false);
      void hapticsProvider.error();
      return null;
    } finally {
      setLocating(false);
    }
  }, [service, hapticsProvider]);

  const clearError = useCallback(() => {
    setError(null);
    setIsBlocked(false);
  }, []);

  return { locating, error, isBlocked, getCurrentPosition, clearError };
}
