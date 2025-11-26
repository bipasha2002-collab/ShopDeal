import mongoose from 'mongoose';

const alertSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    },
    type: {
      type: String,
      enum: ['PRICE_DROP', 'FAKE_SALE', 'INFO'],
      default: 'INFO'
    },
    message: {
      type: String,
      required: true
    },
    oldPrice: Number,
    newPrice: Number,
    status: {
      type: String,
      enum: ['unread', 'read'],
      default: 'unread'
    }
  },
  { timestamps: true }
);

const Alert = mongoose.model('Alert', alertSchema);

export default Alert;
