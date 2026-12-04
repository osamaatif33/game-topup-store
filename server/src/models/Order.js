import mongoose from 'mongoose';

const accountFieldSnapshotSchema = new mongoose.Schema(
  { key: String, labelAr: String, labelEn: String },
  { _id: false }
);

const timelineSchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    message: { type: String, default: '' },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNo: { type: String, required: true, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    package: { type: mongoose.Schema.Types.ObjectId, ref: 'Package', required: true },
    snapshot: {
      productSlug: String,
      productNameAr: String,
      productNameEn: String,
      packageNameAr: String,
      packageNameEn: String,
      emoji: String,
      priceEgp: Number,
      costEgp: Number,
      accountFields: { type: [accountFieldSnapshotSchema], default: [] },
    },
    accountData: { type: Map, of: String, default: {} },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending',
      index: true,
    },
    refunded: { type: Boolean, default: false },
    provider: { type: String, default: 'mock' },
    providerOrderId: { type: String, default: '' },
    providerNote: { type: String, default: '' },
    timeline: { type: [timelineSchema], default: [] },
  },
  { timestamps: true }
);

export const Order = mongoose.model('Order', orderSchema);
