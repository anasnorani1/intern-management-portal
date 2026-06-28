import api from './api';

export const getInterns    = (params = {}) => api.get('/interns', { params });
export const getInternById = (id)          => api.get(`/interns/${id}`);
export const createIntern  = (data)        => api.post('/interns', data);
export const updateIntern  = (id, data)    => api.put(`/interns/${id}`, data);
export const deleteIntern  = (id)          => api.delete(`/interns/${id}`);
