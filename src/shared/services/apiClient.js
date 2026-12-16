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

function resolveApiUrl() {
  return process.env.EXPO_PUBLIC_API_URL || '';
}

/**
 * Envía FormData usando XMLHttpRequest nativo (evita el error Unsupported FormDataPart de expo/fetch en Android).
 */
function sendFormDataWithXHR(url, { method = 'POST', headers = {}, formData, signal, timeoutMs }) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.timeout = timeoutMs;

    Object.entries(headers).forEach(([key, value]) => {
      if (key.toLowerCase() !== 'content-type' && value !== undefined) {
        xhr.setRequestHeader(key, value);
      }
    });

    if (signal) {
      if (signal.aborted) {
        xhr.abort();
        reject(new DOMException('Aborted', 'AbortError'));
        return;
      }
      signal.addEventListener('abort', () => xhr.abort(), { once: true });
    }

    xhr.onload = () => {
      resolve({
        ok: xhr.status >= 200 && xhr.status < 300,
        status: xhr.status,
        text: async () => xhr.responseText ?? '',
      });
    };

    xhr.onerror = () => reject(new TypeError('Network request failed'));
    xhr.ontimeout = () => reject(new DOMException('Aborted', 'AbortError'));
    xhr.onabort = () => reject(new DOMException('Aborted', 'AbortError'));

    xhr.send(formData);
  });
}

/**
 * Ejecuta una petición JSON o multipart/form-data contra el backend configurado en EXPO_PUBLIC_API_URL.
 */
export async function apiRequest(
  endpoint,
  { method = 'GET', body, formData, skipAuth = false, _retried = false } = {}
) {
  const apiUrl = resolveApiUrl();
  if (!apiUrl) {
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
    const headers = { Accept: 'application/json' };
    // Con FormData NO se fija Content-Type: el cliente calcula el boundary automáticamente.
    if (body !== undefined && !formData) {
      headers['Content-Type'] = 'application/json';
    }

    if (!skipAuth) {
      const token = authConfig.getAccessToken?.();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    const res =
      formData !== undefined && typeof XMLHttpRequest !== 'undefined'
        ? await sendFormDataWithXHR(`${apiUrl}${endpoint}`, {
            method,
            headers,
            formData,
            signal: controller.signal,
            timeoutMs: REQUEST_TIMEOUT_MS,
          })
        : await fetch(`${apiUrl}${endpoint}`, {
            method,
            headers,
            body:
              formData !== undefined
                ? formData
                : body !== undefined
                ? JSON.stringify(body)
                : undefined,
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
        return apiRequest(endpoint, { method, body, formData, skipAuth, _retried: true });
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
          err instanceof Error &&
          (err.message === 'Network request failed' || err.message.toLowerCase().includes('fetch'))
            ? `No se pudo conectar con el servidor (${apiUrl}). Verifica que el backend esté activo y en la misma red.`
            : err instanceof Error
            ? err.message
            : String(err),
      },
    };
  } finally {
    clearTimeout(timeoutId);
  }
}