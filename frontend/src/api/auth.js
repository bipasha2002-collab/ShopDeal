import client from './client';

export const registerUser = (payload) => client.post('/auth/register', payload);
export const loginUser = (payload) => client.post('/auth/login', payload);
export const fetchCurrentUser = () => client.get('/auth/me');
export const logoutUser = () => client.post('/auth/logout');
export const updateProfile = (payload) => client.put('/auth/me', payload);
