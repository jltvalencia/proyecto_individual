import { apiRequest } from '../../../shared/services/apiClient';

export function buildClassesQuery({ search, day, page, pageSize } = {}) {
  const params = new URLSearchParams();
  const cleanSearch = search?.trim();
  if (cleanSearch) params.set('search', cleanSearch);
  if (typeof day === 'number' && day >= 1 && day <= 7) params.set('day', String(day));
  if (typeof page === 'number' && page > 1) params.set('page', String(page));
  if (typeof pageSize === 'number' && pageSize > 0) params.set('pageSize', String(pageSize));
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export async function fetchClassesRequest(filters = {}) {
  const result = await apiRequest(`/classes${buildClassesQuery(filters)}`);
  const list = result.raw?.results ?? result.raw?.classes ?? [];
  return {
    ok: result.ok,
    classes: list,
    count: result.raw?.count ?? list.length,
    next: result.raw?.next ?? null,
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
  return apiRequest(`/classes?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
}
