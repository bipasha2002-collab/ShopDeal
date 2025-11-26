import { fetchDocument, extractPrice, safeText, safeAttr } from './utils.js';

const FALLBACK = {
  title: 'Myntra Product',
  image: null,
  currentPrice: null,
  originalPrice: null,
  availabilityStatus: 'Check availability on Myntra'
};

export const scrapeMyntra = async (url) => {
  try {
    const $ = await fetchDocument(url);
    const title = `${safeText($('h1.pdp-title')) || ''} ${safeText($('h1.pdp-name')) || ''}`.trim();
    const image = safeAttr($('img.pdp-image'), 'src') || safeAttr($('div.image-grid-image img').first(), 'src');
    const currentPrice = extractPrice(safeText($('span.pdp-price')) || safeText($('span.pdp-discounted-price')));
    const originalPrice = extractPrice(safeText($('span.pdp-mrp')) || safeText($('span.pdp-discount-container span')));
    const availabilityStatus = safeText($('div.pdp-size-selector')) || 'Limited stock';

    return {
      title: title || FALLBACK.title,
      image: image || FALLBACK.image,
      currentPrice,
      originalPrice,
      availabilityStatus: availabilityStatus || FALLBACK.availabilityStatus
    };
  } catch (error) {
    return FALLBACK;
  }
};
