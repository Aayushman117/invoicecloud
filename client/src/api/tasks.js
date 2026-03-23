import apiClient from './client';

export const getTasks      = ()           => apiClient.get('/tasks');
export const getTask       = (id)         => apiClient.get(`/tasks/${id}`);
export const createTask    = (data)       => apiClient.post('/tasks', data);
export const updateTask    = (id, data)   => apiClient.put(`/tasks/${id}`, data);
export const deleteTask    = (id)         => apiClient.delete(`/tasks/${id}`);
