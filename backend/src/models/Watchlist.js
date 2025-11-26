import mongoose from 'mongoose';

const watchItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    targetPrice: Number,
    notes: String,
    sortOrder: {
      type: Number,
      default: 0
    }
  },
  { _id: false }
);

const watchlistSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      unique: true,
      required: true
    },
    items: [watchItemSchema]
  },
  { timestamps: true }
);

const Watchlist = mongoose.model('Watchlist', watchlistSchema);

export default Watchlist;
