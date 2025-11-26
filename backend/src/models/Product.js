import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true
    },
    platform: {
      type: String,
      lowercase: true,
      default: 'generic',
      index: true
    },
    source: {
      type: String,
      required: true
    },
    title: {
      type: String,
      required: true
    },
    customName: {
      type: String,
      trim: true
    },
    currentPrice: {
      type: Number,
      required: true
    },
    originalPrice: Number,
    image: String,
    rating: String,
    availability: String,
    currency: {
      type: String,
      default: 'INR'
    },
    fakeSaleFlag: {
      type: Boolean,
      default: false
    },
    status: {
      type: String,
      enum: ['tracking', 'price_drop', 'alert_sent', 'error'],
      default: 'tracking'
    },
    alertsEnabled: {
      type: Boolean,
      default: true
    },
    desiredPrice: Number,
    targetPrice: Number,
    isHighPriority: {
      type: Boolean,
      default: false
    },
    consecutiveFailures: {
      type: Number,
      default: 0
    },
    lastScrapedAt: Date,
    priceHistory: [
      {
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
      }
    ],
    lastAlertedAt: Date,
    lastAlertType: String,
    comparisonKey: {
      type: String,
      index: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    relatedProducts: [
      {
        platform: String,
        price: Number,
        url: String
      }
    ]
  },
  { timestamps: true }
);

productSchema.index({ user: 1, url: 1 }, { unique: true });

const Product = mongoose.model('Product', productSchema);

export default Product;
