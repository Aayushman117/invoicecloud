import apiClient from './client';

export const generateReceipt    = (taskId) => apiClient.post(`/receipts/from-task/${taskId}`);
export const getReceipts        = ()       => apiClient.get('/receipts');
export const getReceipt         = (id)     => apiClient.get(`/receipts/${id}`);
export const downloadReceiptPdf = (id)     => apiClient.get(`/receipts/${id}/pdf`, { responseType: 'blob' });
