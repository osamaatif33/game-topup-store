import mongoose from 'mongoose';

const fieldSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },          // playerId / email / serverId
    labelAr: { type: String, required: true },
    labelEn: { type: String, required: true },
    placeholder: { type: String, default: '' },
    type: { type: String, enum: ['text', 'email'], default: 'text' },
    required: { type: Boolean, default: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    nameAr: { type: String, required: true },
    nameEn: { type: String, required: true },
    category: { type: String, enum: ['game', 'app'], default: 'game' },
    emoji: { type: String, default: '🎮' },
    color: { type: String, default: '#157f4a' },
    descriptionAr: { type: String, default: '' },
    descriptionEn: { type: String, default: '' },
    providerKey: { type: String, required: true },  // يتبعت للمزوّد
    fields: { type: [fieldSchema], default: [] },
    active: { type: Boolean, default: true },
    sort: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Product = mongoose.model('Product', productSchema);
