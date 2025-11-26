import { scrapeAmazon } from './amazonScraper.js';
import { scrapeFlipkart } from './flipkartScraper.js';
import { scrapeMyntra } from './myntraScraper.js';
import { scrapeAjio } from './ajioScraper.js';
import { fetchDocument, safeText, safeAttr, guessPriceFromDocument } from './utils.js';

const SCRAPER_MAP = {
  amazon: scrapeAmazon,
  flipkart: scrapeFlipkart,
  myntra: scrapeMyntra,
  ajio: scrapeAjio
};

const buildGenericResponse = (title = 'Tracked Product', $) => ({
  title,
  image: ($ && safeAttr($('img').first(), 'src')) || null,
  currentPrice: guessPriceFromDocument($),
  originalPrice: null,
  availabilityStatus: $ && safeText($('body'))?.includes('Out of stock') ? 'Out of Stock' : 'Check store'
});

export const dispatchScraper = async ({ platform, url }) => {
  const normalized = platform?.toLowerCase();
  const scraper = SCRAPER_MAP[normalized];
  if (scraper) {
    return scraper(url);
  }
  try {
    const $ = await fetchDocument(url);
    return buildGenericResponse(safeText($('title')), $);
  } catch (error) {
    return buildGenericResponse();
  }
};
