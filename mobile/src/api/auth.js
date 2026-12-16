import { api } from './client';

export const login = (email, password) => api.post('/login', { email, password });

export const register = (name, email, password, password_confirmation) =>
  api.post('/register', { name, email, password, password_confirmation });

export const logout = () => api.post('/logout');

export const me = () => api.get('/me');
