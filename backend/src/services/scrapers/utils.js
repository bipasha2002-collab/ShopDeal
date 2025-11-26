import axios from 'axios';
import * as cheerio from 'cheerio';

const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 PriceDropProBot/1.0';

export const fetchDocument = async (url) => {
  const { data } = await axios.get(url, {
    headers: {
      'User-Agent': USER_AGENT,
      Accept: 'text/html,application/xhtml+xml'
    },
    timeout: 30000
  });
  return cheerio.load(data);
};

export const extractPrice = (text) => {
  if (!text) return null;
  const cleaned = text.replace(/[,₹\s]/g, '').match(/\d+(\.\d+)?/);
  return cleaned ? Number(cleaned[0]) : null;
};

export const safeText = ($el) => ($el && $el.text ? $el.text().trim() : null);

export const safeAttr = ($el, attr) => ($el && $el.attr ? $el.attr(attr) : null);

export const guessPriceFromDocument = ($) => {
  if (!$) return null;
  const bodyText = $('body').text();
  const match = bodyText.match(/₹\s?[0-9,.]+/);
  return match ? extractPrice(match[0]) : null;
};
