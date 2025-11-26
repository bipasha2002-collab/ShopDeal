import { ApiError } from '../utils/errorHandler.js';
import { getComparisonData } from '../services/comparisonService.js';

export const compareProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = await getComparisonData(id, req.user._id);
    if (!data) throw new ApiError(404, 'Product not found');

    const prices = data.related.map((p) => p.currentPrice).filter(Boolean);
    const bestDeal = prices.length ? Math.min(...prices) : null;
    const highest = prices.length ? Math.max(...prices) : null;

    res.json({
      base: data.base,
      related: data.related,
      summary: {
        bestDeal,
        highest,
        spread: bestDeal !== null && highest !== null ? highest - bestDeal : null
      }
    });
  } catch (error) {
    next(error);
  }
};
