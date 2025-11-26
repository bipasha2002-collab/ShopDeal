import client from './client';

export const fetchAlerts = () => client.get('/alerts');
export const dismissAlert = (id) => client.post('/alerts/dismiss', { id });
export const dismissAllAlerts = () => client.post('/alerts/dismiss-all');

