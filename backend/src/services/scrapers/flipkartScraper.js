import { fetchDocument, extractPrice, safeText, safeAttr } from './utils.js';

const FALLBACK = {
  title: 'Flipkart Product',
  image: null,
  currentPrice: null,
  originalPrice: null,
  availabilityStatus: 'Check availability on Flipkart'
};

export const scrapeFlipkart = async (url) => {
  try {
    const $ = await fetchDocument(url);
    const title = safeText($('span.B_NuCI'));
    const image = safeAttr($('div._396cs4._3exPp9 img').first(), 'src') || safeAttr($('img._396cs4').first(), 'src');
    const currentPrice = extractPrice(safeText($('div._30jeq3._16Jk6d')) || safeText($('div.Nx9bqj.CxhGGd')));
    const originalPrice = extractPrice(safeText($('div._3I9_wc._2p6lqe')) || safeText($('div.yRaY8j')));
    const availabilityStatus = safeText($('div._16FRp0')) || safeText($('div.Yie95H'));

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
