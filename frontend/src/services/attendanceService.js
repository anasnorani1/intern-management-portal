import api from './api';

export const getAttendance       = (params = {}) => api.get('/attendance', { params });
export const markAttendance      = (data)        => api.post('/attendance', data);
export const getAttendanceSummary = (params = {}) => api.get('/attendance/summary', { params });
