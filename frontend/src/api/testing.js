import client from './client';

export const sendTestEmail = () => client.post('/test-email');
export const forcePriceDrop = (payload) => client.post('/testing/force-price-drop', payload);
export const runManualCron = ({ mode = 'daily', secret }) =>
  client.post(`/cron/run?mode=${mode}&secret=${secret || ''}`);
