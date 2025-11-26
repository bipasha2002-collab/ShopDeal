import { fetchDocument, extractPrice, safeText, safeAttr } from './utils.js';

const FALLBACK = {
  title: 'Ajio Product',
  image: null,
  currentPrice: null,
  originalPrice: null,
  availabilityStatus: 'Check availability on Ajio'
};

export const scrapeAjio = async (url) => {
  try {
    const $ = await fetchDocument(url);
    const title = safeText($('h1.prod-name')) || safeText($('div.product-name')); 
    const image = safeAttr($('div.img-holder img').first(), 'src') || safeAttr($('img.ajs-image').first(), 'src');
    const currentPrice = extractPrice(safeText($('div.prod-sp')) || safeText($('span.price')));
    const originalPrice = extractPrice(safeText($('div.prod-cp')) || safeText($('span.mrp-price')));
    const availabilityStatus = safeText($('div.select-size')) || safeText($('div.sold-out'));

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
