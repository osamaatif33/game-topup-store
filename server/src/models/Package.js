import mongoose from 'mongoose';

const packageSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    nameAr: { type: String, required: true },
    nameEn: { type: String, required: true },
    priceEgp: { type: Number, required: true, min: 0 },
    costEgp: { type: Number, required: true, min: 0 },   // تكلفة المزوّد
    badge: { type: String, default: '' },                 // اختياري: "الأكثر مبيعًا"
    active: { type: Boolean, default: true },
    sort: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Package = mongoose.model('Package', packageSchema);
