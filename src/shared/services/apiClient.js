const API_URL = process.env.EXPO_PUBLIC_API_URL;

/**
 * Ejecuta una petición JSON contra el backend configurado en EXPO_PUBLIC_API_URL.
 */
export async function apiRequest(endpoint, { method = 'GET', body } = {}) {
  if (!API_URL) {
    return {
      ok: false,
      data: null,
      raw: null,
      error: { message: 'EXPO_PUBLIC_API_URL no está configurada.' },
    };
  }

  try {
    const options = { method };
    if (body !== undefined) {
      options.headers = { 'Content-Type': 'application/json' };
      options.body = JSON.stringify(body);
    }

    const res = await fetch(`${API_URL}${endpoint}`, options);
    const text = await res.text();

    let json = null;
    if (text) {
      try {
        json = JSON.parse(text);
      } catch {
        return {
          ok: false,
          data: null,
          raw: null,
          error: { message: `Respuesta no válida del servidor (HTTP ${res.status}).` },
        };
      }
    }

    if (!res.ok || !json?.ok) {
      return {
        ok: false,
        data: null,
        raw: json,
        error: { message: json?.error || `Error HTTP ${res.status}` },
      };
    }

    return { ok: true, data: json.data ?? null, raw: json, error: null };
  } catch (err) {
    return {
      ok: false,
      data: null,
      raw: null,
      error: err instanceof Error ? err : { message: String(err) },
    };
  }
}
