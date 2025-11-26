import Watchlist from '../models/Watchlist.js';
import Product from '../models/Product.js';
import { ApiError } from '../utils/errorHandler.js';

const baseQuery = (userId) =>
  Watchlist.findOne({ user: userId }).populate({
    path: 'items.product',
    select: 'title currentPrice targetPrice image source fakeSaleFlag lastScrapedAt priceHistory'
  });

export const getWatchlist = async (req, res, next) => {
  try {
    let watchlist = await baseQuery(req.user._id);
    if (!watchlist) {
      watchlist = await Watchlist.create({ user: req.user._id, items: [] });
    }
    res.json({ watchlist });
  } catch (error) {
    next(error);
  }
};

export const addToWatchlist = async (req, res, next) => {
  try {
    const { productId, targetPrice, notes } = req.body;
    const product = await Product.findOne({ _id: productId, user: req.user._id });
    if (!product) throw new ApiError(404, 'Product not found');

    await Watchlist.findOneAndUpdate(
      { user: req.user._id },
      {
        $setOnInsert: { user: req.user._id },
        $push: { items: { product: productId, targetPrice: targetPrice ?? product.targetPrice, notes } }
      },
      { upsert: true }
    );

    const watchlist = await baseQuery(req.user._id);
    res.status(201).json({ watchlist });
  } catch (error) {
    next(error);
  }
};

export const removeFromWatchlist = async (req, res, next) => {
  try {
    const { productId } = req.body;
    await Watchlist.findOneAndUpdate(
      { user: req.user._id },
      { $pull: { items: { product: productId } } }
    );
    const watchlist = await baseQuery(req.user._id);
    res.json({ watchlist });
  } catch (error) {
    next(error);
  }
};

export const sortWatchlist = async (req, res, next) => {
  try {
    const { sortBy = 'price' } = req.query;
    const watchlist = await baseQuery(req.user._id);
    if (!watchlist) throw new ApiError(404, 'Watchlist not found');

    watchlist.items.sort((a, b) => {
      const priceDiff = (a.product?.currentPrice || 0) - (b.product?.currentPrice || 0);
      const targetDiff = (a.targetPrice || 0) - (b.targetPrice || 0);
      switch (sortBy) {
        case 'target':
          return targetDiff;
        case 'store':
          return (a.product?.source || '').localeCompare(b.product?.source || '');
        case 'price':
        default:
          return priceDiff;
      }
    });

    res.json({ watchlist });
  } catch (error) {
    next(error);
  }
};
