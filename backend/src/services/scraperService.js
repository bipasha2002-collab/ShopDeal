import { SUPPORTED_PLATFORMS } from '../config/constants.js';
import logger from '../utils/logger.js';
import { dispatchScraper } from './scrapers/scraperDispatcher.js';

const PLATFORM_LABELS = {
  amazon: SUPPORTED_PLATFORMS.amazon,
  flipkart: SUPPORTED_PLATFORMS.flipkart,
  myntra: SUPPORTED_PLATFORMS.myntra,
  ajio: SUPPORTED_PLATFORMS.ajio,
  generic: SUPPORTED_PLATFORMS.generic
};

export const detectPlatform = (url = '') => {
  const normalized = url.toLowerCase();
  if (normalized.includes('amazon.')) return 'amazon';
  if (normalized.includes('flipkart.')) return 'flipkart';
  if (normalized.includes('myntra.')) return 'myntra';
  if (normalized.includes('ajio.')) return 'ajio';
  return 'generic';
};

export const scrapeProductByUrl = async (url, platformOverride) => {
  const platform = (platformOverride || detectPlatform(url)).toLowerCase();
  try {
    const payload = await dispatchScraper({ platform, url });
    return {
      ...payload,
      platform,
      source: PLATFORM_LABELS[platform] || PLATFORM_LABELS.generic,
      availability: payload.availabilityStatus || 'Check store',
      url,
      success: Boolean(payload.currentPrice),
      message: payload.success === false ? payload.message : undefined
    };
  } catch (error) {
    logger.error('Scraper dispatcher failed', error);
    return {
      title: 'Tracked Product',
      image: null,
      currentPrice: null,
      originalPrice: null,
      availability: 'Check store',
      platform,
      source: PLATFORM_LABELS[platform] || PLATFORM_LABELS.generic,
      url,
      success: false,
      message: 'Scraper unavailable'
    };
  }
};
