import { Router } from 'express';
import { Product } from '../models/Product.js';
import { Package } from '../models/Package.js';

export const catalogRouter = Router();

// كل المنتجات النشطة مع أقل سعر (للبطاقات)
catalogRouter.get('/', async (req, res) => {
  const products = await Product.find({ active: true }).sort('sort').lean();
  const prices = await Package.aggregate([
    { $match: { active: true } },
    { $group: { _id: '$product', minPrice: { $min: '$priceEgp' }, count: { $sum: 1 } } },
  ]);
  const priceMap = Object.fromEntries(prices.map((p) => [p._id.toString(), p]));
  res.json({
    products: products.map((p) => ({
      ...p,
      minPrice: priceMap[p._id.toString()]?.minPrice ?? null,
      packageCount: priceMap[p._id.toString()]?.count ?? 0,
    })),
  });
});

// منتج واحد مع باقاته
catalogRouter.get('/:slug', async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, active: true }).lean();
  if (!product) return res.status(404).json({ message: 'المنتج غير موجود' });
  const packages = await Package.find({ product: product._id, active: true }).sort('sort priceEgp').lean();
  res.json({ product, packages });
});
