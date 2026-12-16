/* global describe, test, expect, jest, beforeEach, afterEach */
import { apiRequest, configureApiAuth } from '../src/shared/services/apiClient';

describe('apiClient (Bearer JWT, renovación automática en 401 y multipart)', () => {
  const originalFetch = global.fetch;
  const originalEnvUrl = process.env.EXPO_PUBLIC_API_URL;

  beforeEach(() => {
    process.env.EXPO_PUBLIC_API_URL = 'http://192.168.101.17:8082/api';
    configureApiAuth({
      getAccessToken: () => 'access-old',
      refreshAccessToken: async () => null,
      onUnauthorized: () => {},
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    process.env.EXPO_PUBLIC_API_URL = originalEnvUrl;
    jest.restoreAllMocks();
  });

  test('renueva el token una sola vez ante 401 y reintenta la petición', async () => {
    const refreshMock = jest.fn().mockResolvedValue('access-new');
    const onUnauthorized = jest.fn();

    let currentToken = 'access-old';
    configureApiAuth({
      getAccessToken: () => currentToken,
      refreshAccessToken: async () => {
        currentToken = await refreshMock();
        return currentToken;
      },
      onUnauthorized,
    });

    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 401,
        text: async () => JSON.stringify({ ok: false, error: 'Expirado' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ ok: true, classes: [{ id: '1' }] }),
      });

    global.fetch = fetchMock;

    const res = await apiRequest('/classes');
    expect(res.ok).toBe(true);
    expect(refreshMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer access-old');
    expect(fetchMock.mock.calls[1][1].headers.Authorization).toBe('Bearer access-new');
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  test('llama onUnauthorized si la renovación falla', async () => {
    const onUnauthorized = jest.fn();
    configureApiAuth({
      getAccessToken: () => 'access-old',
      refreshAccessToken: async () => null,
      onUnauthorized,
    });

    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      text: async () => JSON.stringify({ ok: false, error: 'Token inválido' }),
    });

    const res = await apiRequest('/tasks');
    expect(res.ok).toBe(false);
    expect(res.status).toBe(401);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  test('no fija Content-Type manual cuando se envía FormData (multipart)', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ ok: true, data: { id: 't1', photo_url: 'https://x/a.jpg' } }),
    });
    global.fetch = fetchMock;

    const fd = new FormData();
    const res = await apiRequest('/tasks/t1/photo', { method: 'POST', formData: fd });
    expect(res.ok).toBe(true);
    expect(fetchMock.mock.calls[0][1].headers['Content-Type']).toBeUndefined();
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer access-old');
  });
});
