import axios from 'axios';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../lib/config';

const client = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  withCredentials: true
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('pdp-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message || 'Something went wrong';

    if (status === 401) {
      localStorage.removeItem('pdp-token');
    }
    if (status !== 401) {
      toast.error(message);
    }

    return Promise.reject(error);
  }
);

export default client;
