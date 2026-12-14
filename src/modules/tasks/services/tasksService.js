import { apiRequest } from '../../../shared/services/apiClient';

export async function fetchTasksRequest() {
  const result = await apiRequest('/tasks');
  return {
    ok: result.ok,
    tasks: result.raw?.tasks ?? [],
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
  return apiRequest(`/tasks?id=${id}`, { method: 'DELETE' });
}
