import client from './client';

export const fetchHealthStatus = () => client.get('/health');
