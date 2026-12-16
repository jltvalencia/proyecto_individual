import { Platform } from 'react-native';
import { apiRequest } from '../../../shared/services/apiClient';

export function buildTasksQuery({ search, status, page, pageSize } = {}) {
  const params = new URLSearchParams();
  const cleanSearch = search?.trim();
  if (cleanSearch) params.set('search', cleanSearch);
  if (status && status !== 'all') params.set('status', status);
  if (typeof page === 'number' && page > 1) params.set('page', String(page));
  if (typeof pageSize === 'number' && pageSize > 0) params.set('pageSize', String(pageSize));
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export async function fetchTasksRequest(filters = {}) {
  const result = await apiRequest(`/tasks${buildTasksQuery(filters)}`);
  const list = result.raw?.results ?? result.raw?.tasks ?? [];
  return {
    ok: result.ok,
    tasks: list,
    count: result.raw?.count ?? list.length,
    next: result.raw?.next ?? null,
    error: result.error,
  };
}

export function createTaskRequest(payload) {
  return apiRequest('/tasks', { method: 'POST', body: payload });
}

export function updateTaskRequest(id, changes) {
  return apiRequest('/tasks', { method: 'PUT', body: { id, changes } });
}

export function deleteTaskRequest(id) {
  return apiRequest(`/tasks?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
}

/**
 * Sube la foto de apunte/entrega de una tarea usando multipart/form-data.
 */
export async function uploadTaskPhotoRequest(taskId, photo) {
  const formData = new FormData();
  if (Platform.OS === 'web') {
    const response = await fetch(photo.uri);
    const blob = await response.blob();
    formData.append('photo', blob, photo.name || 'apunte.jpg');
  } else {
    formData.append('photo', {
      uri: photo.uri,
      name: photo.name || 'apunte.jpg',
      type: photo.type || 'image/jpeg',
    });
  }

  return apiRequest(`/tasks/${encodeURIComponent(taskId)}/photo`, {
    method: 'POST',
    formData,
  });
}
