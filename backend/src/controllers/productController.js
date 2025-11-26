import dayjs from 'dayjs';
import Product from '../models/Product.js';
import PriceHistory from '../models/PriceHistory.js';
import Watchlist from '../models/Watchlist.js';
import { ApiError } from '../utils/errorHandler.js';
import { detectPlatform, scrapeProductByUrl } from '../services/scraperService.js';
import { buildComparisonKey } from '../services/comparisonService.js';
import {
  analyzeFakeSale,
  sendPriceDropAlert,
  sendFakeSaleAlert,
  buildAlertPayload
} from '../services/priceAlertService.js';
import { createAlert } from '../services/alertService.js';

const MAX_HISTORY = 200;
const FAILURE_ALERT_THRESHOLD = 3;

const deriveHistoryEntry = (scraped, product) => ({
  price: scraped.currentPrice ?? product.currentPrice ?? null,
  availability: scraped.availability || product.availability || 'Unknown',
  platform: scraped.platform || product.platform || 'generic',
  success: scraped.success !== undefined ? scraped.success : Boolean(scraped.currentPrice),
  message: scraped.message
});

const availabilityIndicatesOut = (value = '') =>
  value.toLowerCase().includes('out of stock') || value.toLowerCase().includes('unavailable');

const ensureWatchlistEntry = async (userId, productId, targetPrice) => {
  await Watchlist.findOneAndUpdate(
    { user: userId },
    {
      $setOnInsert: { user: userId },
      $addToSet: {
        items: {
          product: productId,
          targetPrice
        }
      }
    },
    { upsert: true }
  );
};

const updateWatchlistTarget = (userId, productId, targetPrice) =>
  Watchlist.findOneAndUpdate(
    { user: userId, 'items.product': productId },
    { $set: { 'items.$.targetPrice': targetPrice } }
  );

const persistHistory = async (productId, entry) =>
  PriceHistory.create({ product: productId, ...entry, scrapedAt: new Date() });

const targetPriceValue = (product) => product.desiredPrice ?? product.targetPrice;

export const listProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ user: req.user._id }).sort({ updatedAt: -1 });
    res.json({ products });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const { url, desiredPrice, customName, alertsEnabled = true, isHighPriority = false } = req.body;
    if (!url) throw new ApiError(400, 'Product URL required');

    const platform = detectPlatform(url);
    const scraped = await scrapeProductByUrl(url, platform);
    if (!scraped.currentPrice) throw new ApiError(422, 'Unable to detect current price');

    const historyEntry = deriveHistoryEntry(scraped, {});
    const product = await Product.create({
      ...scraped,
      url,
      platform: scraped.platform || platform,
      source: scraped.source,
      title: scraped.title,
      customName,
      currentPrice: scraped.currentPrice,
      originalPrice: scraped.originalPrice || scraped.currentPrice,
      availability: scraped.availability,
      desiredPrice: desiredPrice ?? scraped.currentPrice,
      targetPrice: desiredPrice ?? scraped.currentPrice,
      alertsEnabled,
      isHighPriority,
      user: req.user._id,
      comparisonKey: buildComparisonKey(scraped.title || customName || url),
      priceHistory: [historyEntry],
      lastScrapedAt: new Date()
    });

    await ensureWatchlistEntry(req.user._id, product._id, desiredPrice ?? scraped.currentPrice);
    await persistHistory(product._id, historyEntry);

    res.status(201).json({ product });
  } catch (error) {
    next(error);
  }
};

export const previewProduct = async (req, res, next) => {
  try {
    const { url } = req.body;
    if (!url) throw new ApiError(400, 'Product URL required');

    const platform = detectPlatform(url);
    const scraped = await scrapeProductByUrl(url, platform);

    res.json({
      preview: {
        ...scraped,
        platform: scraped.platform || platform,
        source: scraped.source,
        suggestedTarget: scraped.currentPrice || null
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await Product.findOne({ _id: id, user: req.user._id });
    if (!product) throw new ApiError(404, 'Product not found');
    res.json({ product });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = (({
      customName,
      desiredPrice,
      alertsEnabled,
      isHighPriority,
      targetPrice,
      platform
    }) => ({
      customName,
      desiredPrice,
      alertsEnabled,
      isHighPriority,
      targetPrice,
      platform
    }))(req.body);

    Object.keys(updates).forEach((key) => updates[key] === undefined && delete updates[key]);

    const product = await Product.findOneAndUpdate(
      { _id: id, user: req.user._id },
      {
        ...updates,
        desiredPrice: updates.desiredPrice ?? updates.targetPrice ?? undefined,
        targetPrice: updates.targetPrice ?? updates.desiredPrice ?? undefined
      },
      { new: true }
    );

    if (!product) throw new ApiError(404, 'Product not found');
    if (updates.desiredPrice || updates.targetPrice) {
      await updateWatchlistTarget(req.user._id, product._id, product.desiredPrice ?? product.targetPrice);
    }

    res.json({ product });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await Product.findOneAndDelete({ _id: id, user: req.user._id });
    if (!product) throw new ApiError(404, 'Product not found');
    await PriceHistory.deleteMany({ product: id });
    await Watchlist.findOneAndUpdate(
      { user: req.user._id },
      { $pull: { items: { product: id } } }
    );
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

export const getPriceHistory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const history = await PriceHistory.find({ product: id }).sort({ scrapedAt: 1 });
    res.json({ history });
  } catch (error) {
    next(error);
  }
};

export const refreshProductHandler = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await Product.findOne({ _id: id, user: req.user._id });
    if (!product) throw new ApiError(404, 'Product not found');
    const result = await refreshProduct(product);
    if (!result) throw new ApiError(502, 'Unable to refresh product at this time');
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const triggerTestAlert = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await Product.findOne({ _id: id, user: req.user._id }).populate('user');
    if (!product) throw new ApiError(404, 'Product not found');
    const simulatedPrice = Math.max(1, Math.round(product.currentPrice * 0.8));
    if (product.alertsEnabled) {
      await sendPriceDropAlert({ user: product.user, product, currentPrice: simulatedPrice });
    }
    await createAlert({
      userId: req.user._id,
      productId: product._id,
      type: 'PRICE_DROP',
      message: `Test alert triggered for ${product.title}`,
      oldPrice: product.currentPrice,
      newPrice: simulatedPrice
    });
    res.json({ message: 'Test alert sent', simulatedPrice });
  } catch (error) {
    next(error);
  }
};

export const refreshProduct = async (product) => {
  await product.populate('user');
  const scraped = await scrapeProductByUrl(product.url, product.platform);
  if (!scraped) return null;

  const prevPrice = product.currentPrice;
  const prevAvailability = product.availability;

  if (scraped.currentPrice) {
    product.currentPrice = scraped.currentPrice;
  }
  if (scraped.originalPrice) {
    product.originalPrice = scraped.originalPrice;
  }
  if (scraped.image) {
    product.image = scraped.image;
  }
  if (scraped.rating) {
    product.rating = scraped.rating;
  }

  product.platform = scraped.platform || product.platform;
  product.availability = scraped.availability || product.availability;
  product.lastScrapedAt = new Date();

  const historyEntry = deriveHistoryEntry(scraped, product);
  product.priceHistory.push({ ...historyEntry, scrapedAt: new Date() });
  if (product.priceHistory.length > MAX_HISTORY) {
    product.priceHistory = product.priceHistory.slice(-MAX_HISTORY);
  }

  const fakeSale = analyzeFakeSale(product.priceHistory);
  product.fakeSaleFlag = fakeSale;

  if (!historyEntry.success) {
    product.consecutiveFailures += 1;
  } else {
    product.consecutiveFailures = 0;
  }

  await product.save();
  await persistHistory(product._id, historyEntry);

  const alerts = [];
  const target = targetPriceValue(product);
  const priceDrop =
    historyEntry.success && historyEntry.price && target && historyEntry.price <= target && prevPrice !== historyEntry.price;

  if (priceDrop) {
    if (product.alertsEnabled) {
      await sendPriceDropAlert({ user: product.user, product, currentPrice: historyEntry.price });
    }
    await createAlert({
      userId: product.user._id,
      productId: product._id,
      type: 'PRICE_DROP',
      message: `${product.title} hit ₹${historyEntry.price}`,
      oldPrice: prevPrice,
      newPrice: historyEntry.price
    });
    product.status = 'price_drop';
    alerts.push(buildAlertPayload({ type: 'PRICE_DROP', product }));
  } else {
    product.status = 'tracking';
  }

  const becameUnavailable =
    availabilityIndicatesOut(product.availability || '') && !availabilityIndicatesOut(prevAvailability || '');
  if (becameUnavailable) {
    await createAlert({
      userId: product.user._id,
      productId: product._id,
      type: 'INFO',
      message: `${product.title} appears to be unavailable right now`
    });
  }

  if (fakeSale) {
    await sendFakeSaleAlert({ user: product.user, product });
    await createAlert({
      userId: product.user._id,
      productId: product._id,
      type: 'FAKE_SALE',
      message: `${product.title} may have an inflated pre-sale price`
    });
    alerts.push(buildAlertPayload({ type: 'FAKE_SALE', product }));
  }

  if (product.consecutiveFailures >= FAILURE_ALERT_THRESHOLD && product.consecutiveFailures % FAILURE_ALERT_THRESHOLD === 0) {
    await createAlert({
      userId: product.user._id,
      productId: product._id,
      type: 'INFO',
      message: `${product.title} has failed to scrape ${product.consecutiveFailures} times in a row`
    });
  }

  return { product, alerts, historyEntry };
};

export const dashboardSnapshot = async (req, res, next) => {
  try {
    const userProducts = await Product.find({ user: req.user._id });
    const priceDrops = userProducts.filter((p) => {
      const target = targetPriceValue(p);
      return target && p.currentPrice && p.currentPrice <= target;
    });
    const fakeSales = userProducts.filter((p) => p.fakeSaleFlag);
    const todayScrapes = userProducts.filter((p) => dayjs(p.lastScrapedAt).isAfter(dayjs().startOf('day')));

    res.json({
      totals: {
        tracked: userProducts.length,
        priceDrops: priceDrops.length,
        fakeSales: fakeSales.length
      },
      todayScrapes,
      fakeSales,
      priceDrops
    });
  } catch (error) {
    next(error);
  }
};

export const compareExternalProducts = async (req, res, next) => {
  try {
    const { targets = [] } = req.body;
    if (!Array.isArray(targets) || !targets.length) {
      throw new ApiError(400, 'At least one comparison target is required');
    }

    const lookups = await Promise.all(
      targets.map(async (target) => {
        const entry = target || {};
        try {
          let resolvedUrl = entry.url?.trim();
          let resolvedPlatform = entry.platform;

          if (!resolvedUrl && entry.name) {
            const regex = new RegExp(entry.name, 'i');
            const matchedProduct = await Product.findOne({
              user: req.user._id,
              $or: [{ title: regex }, { customName: regex }]
            }).sort({ updatedAt: -1 });
            if (matchedProduct) {
              resolvedUrl = matchedProduct.url;
              resolvedPlatform = resolvedPlatform || matchedProduct.platform;
            }
          }

          if (!resolvedUrl) {
            return {
              input: entry,
              success: false,
              error: 'Target requires a URL or a saved product match'
            };
          }

          resolvedPlatform = resolvedPlatform || detectPlatform(resolvedUrl);
          const scraped = await scrapeProductByUrl(resolvedUrl, resolvedPlatform);

          return {
            input: entry,
            platform: scraped.platform,
            source: scraped.source,
            title: scraped.title,
            currentPrice: scraped.currentPrice,
            availability: scraped.availability,
            success: scraped.success,
            url: resolvedUrl,
            message: scraped.message
          };
        } catch (error) {
          return {
            input: entry,
            success: false,
            error: error.message || 'Comparison failed'
          };
        }
      })
    );

    const successful = lookups.filter((item) => item.success && typeof item.currentPrice === 'number');
    const prices = successful.map((item) => item.currentPrice);
    const bestDeal = prices.length ? Math.min(...prices) : null;
    const highest = prices.length ? Math.max(...prices) : null;
    const platformBreakdown = successful.reduce((acc, item) => {
      if (!acc[item.platform]) {
        acc[item.platform] = [];
      }
      acc[item.platform].push({ title: item.title, price: item.currentPrice, source: item.source });
      return acc;
    }, {});

    res.json({
      results: lookups,
      summary: {
        bestDeal,
        highest,
        spread: bestDeal !== null && highest !== null ? highest - bestDeal : null,
        platforms: platformBreakdown
      }
    });
  } catch (error) {
    next(error);
  }
};
