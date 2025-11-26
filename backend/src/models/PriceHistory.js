import mongoose from 'mongoose';

const priceHistorySchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    price: Number,
    availability: String,
    platform: String,
    success: {
      type: Boolean,
      default: true
    },
    message: String,
    scrapedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

const PriceHistory = mongoose.model('PriceHistory', priceHistorySchema);

export default PriceHistory;
