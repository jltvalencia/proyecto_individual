const API_URL = process.env.EXPO_PUBLIC_API_URL;
const REQUEST_TIMEOUT_MS = 12000;

let authConfig = {
  getAccessToken: () => null,
  refreshAccessToken: async () => null,
  onUnauthorized: () => {},
};

/**
 * Conecta el proveedor de sesión al cliente HTTP para adjuntar Bearer tokens y renovar sesiones expiradas.
 */
export function configureApiAuth(config) {
  authConfig = {
    ...authConfig,
    ...config,
  };
}

/**
 * Ejecuta una petición JSON contra el backend configurado en EXPO_PUBLIC_API_URL.
 */
export async function apiRequest(
  endpoint,
  { method = 'GET', body, skipAuth = false, _retried = false } = {}
) {
  if (!API_URL) {
    return {
      ok: false,
      status: 0,
      data: null,
      raw: null,
      error: { message: 'EXPO_PUBLIC_API_URL no está configurada.' },
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const headers = {};
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }

    if (!skipAuth) {
      const token = authConfig.getAccessToken?.();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    const res = await fetch(`${API_URL}${endpoint}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const text = await res.text();
    let json = null;
    if (text) {
      try {
        json = JSON.parse(text);
      } catch {
        return {
          ok: false,
          status: res.status,
          data: null,
          raw: null,
          error: { message: `Respuesta no válida del servidor (HTTP ${res.status}).` },
        };
      }
    }

    if (res.status === 401 && !skipAuth && !_retried && authConfig.refreshAccessToken) {
      const nextToken = await authConfig.refreshAccessToken();
      if (nextToken) {
        return apiRequest(endpoint, { method, body, skipAuth, _retried: true });
      }
      authConfig.onUnauthorized?.();
    }

    if (!res.ok || !json?.ok) {
      return {
        ok: false,
        status: res.status,
        data: null,
        raw: json,
        error: {
          message: json?.error || `Error HTTP ${res.status}`,
          errors: json?.errors || null,
          code: json?.code || null,
          status: res.status,
        },
      };
    }

    return { ok: true, status: res.status, data: json.data ?? null, raw: json, error: null };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return {
        ok: false,
        status: 0,
        data: null,
        raw: null,
        error: { message: 'El servidor tardó demasiado en responder. Verifica tu conexión.' },
      };
    }

    return {
      ok: false,
      status: 0,
      data: null,
      raw: null,
      error: {
        message:
          err instanceof Error && err.message === 'Network request failed'
            ? 'No se pudo conectar con el servidor. Verifica que el backend esté activo.'
            : err instanceof Error
            ? err.message
            : String(err),
      },
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
