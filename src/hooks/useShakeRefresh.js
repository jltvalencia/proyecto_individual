import { useEffect, useRef, useState } from 'react';
import { Platform, Vibration } from 'react-native';
import { Accelerometer } from 'expo-sensors';

const UPDATE_INTERVAL_MS = 120;
const STRONG_DELTA_THRESHOLD = 1.25;
const MODERATE_DELTA_THRESHOLD = 0.85;
const HIT_WINDOW_MS = 450;
const COOLDOWN_MS = 2500;

/**
 * Detecta cuando el usuario agita el dispositivo para recargar datos de la pantalla activa.
 */
export function useShakeRefresh(onShake, { enabled = true } = {}) {
  const [shakeNotice, setShakeNotice] = useState(false);
  const onShakeRef = useRef(onShake);
  onShakeRef.current = onShake;

  useEffect(() => {
    if (!enabled || Platform.OS === 'web') return;

    let subscription = null;
    let mounted = true;
    let lastTriggerAt = 0;
    let lastModerateHitAt = 0;
    let noticeTimer = null;

    (async () => {
      try {
        const available = await Accelerometer.isAvailableAsync();
        if (!available || !mounted) return;

        Accelerometer.setUpdateInterval(UPDATE_INTERVAL_MS);
        subscription = Accelerometer.addListener(({ x, y, z }) => {
          const now = Date.now();
          if (now - lastTriggerAt < COOLDOWN_MS) return;

          const magnitude = Math.sqrt(x * x + y * y + z * z);
          const delta = Math.abs(magnitude - 1);

          let triggered = false;
          if (delta >= STRONG_DELTA_THRESHOLD) {
            triggered = true;
          } else if (delta >= MODERATE_DELTA_THRESHOLD) {
            if (now - lastModerateHitAt <= HIT_WINDOW_MS) {
              triggered = true;
            }
            lastModerateHitAt = now;
          }

          if (triggered) {
            lastTriggerAt = now;
            lastModerateHitAt = 0;
            try {
              Vibration.vibrate(70);
            } catch {
              // Ignorar si el dispositivo no soporta vibración
            }
            setShakeNotice(true);
            if (noticeTimer) clearTimeout(noticeTimer);
            noticeTimer = setTimeout(() => {
              if (mounted) setShakeNotice(false);
            }, 2200);
            onShakeRef.current?.();
          }
        });
      } catch (err) {
        console.warn('Error iniciando sensor de agitación:', err);
      }
    })();

    return () => {
      mounted = false;
      if (noticeTimer) clearTimeout(noticeTimer);
      subscription?.remove();
    };
  }, [enabled]);

  return { shakeNotice };
}
