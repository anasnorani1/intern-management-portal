import api from './api';

export const getTasks    = (params = {}) => api.get('/tasks', { params });
export const createTask  = (data)        => api.post('/tasks', data);
export const updateTask  = (id, data)    => api.put(`/tasks/${id}`, data);
