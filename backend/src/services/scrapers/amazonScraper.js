import { fetchDocument, extractPrice, safeText, safeAttr } from './utils.js';

const FALLBACK = {
  title: 'Amazon Product',
  image: null,
  currentPrice: null,
  originalPrice: null,
  availabilityStatus: 'Check availability on Amazon'
};

export const scrapeAmazon = async (url) => {
  try {
    const $ = await fetchDocument(url);
    const title = safeText($('#productTitle')) || safeText($('#title'));
    const image = safeAttr($('#landingImage'), 'src') || safeAttr($('#imgTagWrapperId img'), 'src');
    const currentPrice = extractPrice(
      safeText($('#corePriceDisplay_desktop_feature_div .a-offscreen')) ||
        safeText($('#priceblock_ourprice')) ||
        safeText($('#priceblock_dealprice'))
    );
    const originalPrice = extractPrice(safeText($('#price .a-offscreen')) || safeText($('#listPrice')));
    const availabilityStatus = safeText($('#availability .a-color-success')) || safeText($('#availability span'));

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
