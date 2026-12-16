import { useEffect, useRef, useState } from 'react';
import { haptics, motionService } from '../modules/peripherals/container';

const COOLDOWN_MS = 2000;
const SHAKE_THRESHOLD_G = 2.05;

/**
 * Detecta cuando el usuario agita el dispositivo para recargar datos de la pantalla activa.
 * Delega el sensor y la lógica pura al módulo de periféricos (principios S y D).
 */
export function useShakeRefresh(
  onShake,
  { enabled = true, service = motionService, hapticsProvider = haptics } = {}
) {
  const [shakeNotice, setShakeNotice] = useState(false);
  const onShakeRef = useRef(onShake);
  onShakeRef.current = onShake;

  useEffect(() => {
    if (!enabled) return;

    let mounted = true;
    let noticeTimer = null;

    const stopListening = service.onShake(
      () => {
        void hapticsProvider.tap();
        if (mounted) {
          setShakeNotice(true);
          if (noticeTimer) clearTimeout(noticeTimer);
          noticeTimer = setTimeout(() => {
            if (mounted) setShakeNotice(false);
          }, 2200);
        }
        onShakeRef.current?.();
      },
      { threshold: SHAKE_THRESHOLD_G, cooldownMs: COOLDOWN_MS }
    );

    return () => {
      mounted = false;
      if (noticeTimer) clearTimeout(noticeTimer);
      stopListening();
    };
  }, [enabled, service, hapticsProvider]);

  return { shakeNotice };
}
