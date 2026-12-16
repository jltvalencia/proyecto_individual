/**
 * Fuerza total de una lectura del acelerómetro en unidades g (1 g = gravedad terrestre).
 */
export function magnitude({ x, y, z }) {
  return Math.sqrt(x * x + y * y + z * z);
}

/**
 * Crea un detector de sacudidas con umbral en g y tiempo de enfriamiento (cooldown)
 * para evitar disparos múltiples por una sola sacudida.
 * Función pura: permite inyectar `now` en pruebas unitarias sin temporizadores reales.
 */
export function createShakeDetector({
  threshold = 2.3,
  cooldownMs = 1000,
  now = Date.now,
} = {}) {
  let lastTriggerAt = Number.NEGATIVE_INFINITY;

  return (sample) => {
    if (magnitude(sample) < threshold) return false;
    const instant = now();
    if (instant - lastTriggerAt < cooldownMs) return false;
    lastTriggerAt = instant;
    return true;
  };
}
