import Product from '../models/Product.js';
import PriceHistory from '../models/PriceHistory.js';
import { ApiError } from '../utils/errorHandler.js';
import { sendTestEmailNotification, sendPriceDropAlert } from '../services/priceAlertService.js';
import { createAlert } from '../services/alertService.js';

const MAX_PRICE_HISTORY = 200;

export const sendTestEmail = async (req, res, next) => {
  try {
    const result = await sendTestEmailNotification({ user: req.user });
    res.json({ message: 'Test email dispatched', result });
  } catch (error) {
    next(error);
  }
};

export const forcePriceDrop = async (req, res, next) => {
  try {
    const { productId, dropTo, reason = 'Manual force price drop' } = req.body;
    if (!productId) throw new ApiError(400, 'productId is required');

    const product = await Product.findOne({ _id: productId, user: req.user._id }).populate('user');
    if (!product) throw new ApiError(404, 'Product not found');

    const previousPrice = product.currentPrice;
    const simulatedPrice = typeof dropTo === 'number' ? dropTo : Math.max(1, Math.round(previousPrice * 0.85));
    const timestamp = new Date();

    await PriceHistory.create({
      product: product._id,
      price: simulatedPrice,
      availability: product.availability,
      platform: product.platform,
      success: true,
      message: reason,
      scrapedAt: timestamp
    });

    product.priceHistory.push({
      price: simulatedPrice,
      availability: product.availability,
      platform: product.platform,
      success: true,
      message: reason,
      scrapedAt: timestamp
    });

    if (product.priceHistory.length > MAX_PRICE_HISTORY) {
      product.priceHistory = product.priceHistory.slice(-MAX_PRICE_HISTORY);
    }

    product.currentPrice = simulatedPrice;
    product.status = 'price_drop';
    product.lastScrapedAt = timestamp;
    await product.save();

    const alert = await createAlert({
      userId: req.user._id,
      productId: product._id,
      type: 'PRICE_DROP',
      message: `${product.title} temporarily dropped to ₹${simulatedPrice}`,
      oldPrice: previousPrice,
      newPrice: simulatedPrice
    });

    if (product.alertsEnabled) {
      await sendPriceDropAlert({ user: product.user, product, currentPrice: simulatedPrice });
    }

    res.json({
      message: 'Force price drop simulated',
      simulatedPrice,
      alert
    });
  } catch (error) {
    next(error);
  }
};
