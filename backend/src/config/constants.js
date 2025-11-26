export const COLOR_PALETTE = {
  primaryDarkRed: '#5A0E24',
  deepRose: '#76153C',
  vibrantPinkishRed: '#BF124D',
  coolSkyBlue: '#67B2D8'
};

export const SUPPORTED_PLATFORMS = {
  amazon: 'Amazon',
  flipkart: 'Flipkart',
  myntra: 'Myntra',
  ajio: 'Ajio',
  generic: 'Generic'
};

export const CRON_PRESETS = {
  hourly: '0 * * * *',
  daily: '0 8 * * *'
};

export const PRICE_HISTORY_WINDOWS = {
  sevenDays: 7,
  thirtyDays: 30
};

export const ALERT_TYPES = {
  PRICE_DROP: 'PRICE_DROP',
  FAKE_SALE: 'FAKE_SALE'
};

export const EMAIL_STICKER_ASSETS = {
  priceDrop: '🛍️💥',
  fakeSale: '🚨🤔'
};

export const PLATFORM_SELECTORS = {
  amazon: {
    title: '#productTitle',
    price: '#corePriceDisplay_desktop_feature_div .aok-offscreen',
    originalPrice: '#listPrice',
    image: '#landingImage',
    rating: '#acrPopover',
    availability: '#availability'
  },
  flipkart: {
    title: 'span.B_NuCI',
    price: 'div._30jeq3._16Jk6d',
    originalPrice: 'div._3I9_wc._2p6lqe',
    image: 'div._396cs4._2amPTt img',
    rating: 'div._3LWZlK',
    availability: 'div._16FRp0'
  },
  myntra: {
    title: 'h1.pdp-title',
    price: 'span.pdp-price',
    originalPrice: 'span.pdp-discount-container',
    image: 'img.pdp-image',
    rating: 'div.index-ratings',
    availability: 'div.pdp-sizes'
  },
  ajio: {
    title: 'h1.prod-name',
    price: 'div.prod-sp',
    originalPrice: 'div.prod-cp',
    image: 'div.img-holder img',
    rating: 'div.rating-count',
    availability: 'div.select-size'
  }
};
