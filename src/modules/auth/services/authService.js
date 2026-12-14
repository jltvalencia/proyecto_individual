import { apiRequest } from '../../../shared/services/apiClient';

export function loginRequest({ email, password }) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
    skipAuth: true,
  });
}

export function registerRequest({ name, email, password, confirmPassword }) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: { name, email, password, confirmPassword },
    skipAuth: true,
  });
}

export function refreshSessionRequest(refreshToken) {
  return apiRequest('/auth/refresh', {
    method: 'POST',
    body: { refresh_token: refreshToken },
    skipAuth: true,
  });
}

export function fetchMeRequest() {
  return apiRequest('/auth/me');
}

export function logoutRequest() {
  return apiRequest('/auth/logout', { method: 'POST' });
}
