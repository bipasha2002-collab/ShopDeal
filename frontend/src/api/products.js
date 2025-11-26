import client from './client';

export const fetchProducts = (params = {}) => client.get('/products', { params });
export const fetchDashboardSnapshot = () => client.get('/products/dashboard/snapshot');
export const createProduct = (payload) => client.post('/products', payload);
export const deleteProduct = (id) => client.delete(`/products/${id}`);
export const refreshProduct = (id) => client.post(`/products/${id}/refresh`);
export const triggerTestAlert = (id) => client.post(`/products/${id}/test-alert`);
export const fetchProductHistory = (id) => client.get(`/products/${id}/history`);
export const fetchProduct = (id) => client.get(`/products/${id}`);
export const compareProducts = (targets) => client.post('/products/compare', { targets });
export const previewProduct = (url) => client.post('/products/preview', { url });
export const fetchProductComparison = (id) => client.get(`/compare/${id}`);
