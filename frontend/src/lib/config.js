export const API_BASE_URL = 'http://localhost:4000';

export const CRON_SECRET = import.meta.env.VITE_CRON_SECRET || 'pricedrop';

export const BRAND_COLORS = {
  plum: '#5a0e24',
  berry: '#76153c',
  magenta: '#bf124d',
  aqua: '#67b2d8'
};

export const PLATFORM_META = {
  amazon: {
    label: 'Amazon',
    color: '#FF9900',
    badge: 'https://img.icons8.com/color/96/amazon.png'
  },
  flipkart: {
    label: 'Flipkart',
    color: '#2874F0',
    badge: 'https://img.icons8.com/fluency/96/flipkart.png'
  },
  myntra: {
    label: 'Myntra',
    color: '#ff3f6c',
    badge: 'https://img.icons8.com/color/96/m.png'
  },
  ajio: {
    label: 'Ajio',
    color: '#2e3e6e',
    badge: 'https://img.icons8.com/color/96/shopping-cart.png'
  },
  generic: {
    label: 'Marketplace',
    color: '#bf124d',
    badge: 'https://img.icons8.com/clouds/96/shop.png'
  }
};

export const STICKERS = {
  dashboard: 'https://img.icons8.com/clouds/500/online-shop-2.png',
  auth: 'https://img.icons8.com/clouds/500/shopping-bag.png',
  addProduct: 'https://img.icons8.com/clouds/500/add-shopping-cart.png',
  alerts: 'https://img.icons8.com/clouds/500/alarm.png',
  comparison: 'https://img.icons8.com/clouds/500/price-comparison.png',
  settings: 'https://img.icons8.com/clouds/500/automation.png',
  empty: 'https://img.icons8.com/clouds/500/ghost.png'
};
