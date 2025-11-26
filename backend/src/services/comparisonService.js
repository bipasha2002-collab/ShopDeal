import Product from '../models/Product.js';

export const buildComparisonKey = (title) => title?.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 80);

export const getComparisonData = async (productId, userId) => {
  const product = await Product.findOne({ _id: productId, user: userId });
  if (!product) return null;
  if (!product.comparisonKey) {
    product.comparisonKey = buildComparisonKey(product.title);
    await product.save();
  }
  const related = await Product.find({ comparisonKey: product.comparisonKey }).select(
    'source currentPrice url title'
  );
  return {
    base: product,
    related
  };
};
