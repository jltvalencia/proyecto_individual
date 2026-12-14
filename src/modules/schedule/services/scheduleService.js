import { apiRequest } from '../../../shared/services/apiClient';

export async function fetchClassesRequest() {
  const result = await apiRequest('/classes');
  return {
    ok: result.ok,
    classes: result.raw?.classes ?? [],
    error: result.error,
  };
}

export function createClassRequest(payload) {
  return apiRequest('/classes', { method: 'POST', body: payload });
}

export function updateClassRequest(id, changes) {
  return apiRequest('/classes', { method: 'PUT', body: { id, changes } });
}

export function deleteClassRequest(id) {
  return apiRequest(`/classes?id=${id}`, { method: 'DELETE' });
}
