import { api } from './client';

// filters: { search, status: 'pending' | 'done', category, priority }
export const list = (filters = {}) => {
  const query = Object.entries(filters)
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');
  return api.get(`/tasks${query ? `?${query}` : ''}`);
};

export const get = (id) => api.get(`/tasks/${id}`);
export const create = (payload) => api.post('/tasks', payload);
export const update = (id, payload) => api.put(`/tasks/${id}`, payload);
export const remove = (id) => api.delete(`/tasks/${id}`);
export const toggle = (id) => api.patch(`/tasks/${id}/toggle`);
