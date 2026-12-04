import { Router } from 'express';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { Package } from '../models/Package.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

export const adminRouter = Router();
adminRouter.use(requireAuth, requireAdmin);

// إحصائيات اللوحة
adminRouter.get('/stats', async (req, res) => {
  const [byStatus, totals] = await Promise.all([
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { status: 'completed' } },
      {
        $group: {
          _id: null,
          revenue: { $sum: '$snapshot.priceEgp' },
          cost: { $sum: '$snapshot.costEgp' },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);
  const t = totals[0] || { revenue: 0, cost: 0, count: 0 };
  const totalOrders = byStatus.reduce((a, s) => a + s.count, 0);
  res.json({
    totalOrders,
    byStatus: Object.fromEntries(byStatus.map((s) => [s._id, s.count])),
    revenue: t.revenue,
    cost: t.cost,
    profit: t.revenue - t.cost,
  });
});

// كل الطلبات
adminRouter.get('/orders', async (req, res) => {
  const { status } = req.query;
  const q = status && status !== 'all' ? { status } : {};
  const orders = await Order.find(q).populate('user', 'name email').sort('-createdAt').limit(200);
  res.json({
    orders: orders.map((o) => ({
      orderNo: o.orderNo,
      customer: o.user ? { name: o.user.name, email: o.user.email } : null,
      status: o.status,
      refunded: o.refunded,
      snapshot: o.snapshot,
      createdAt: o.createdAt,
    })),
  });
});

// منتجات: كل المنتجات مع باقاتها
adminRouter.get('/products', async (req, res) => {
  const products = await Product.find().sort('sort').lean();
  const packages = await Package.find().sort('sort priceEgp').lean();
  const byProduct = {};
  for (const p of packages) {
    (byProduct[p.product.toString()] ||= []).push(p);
  }
  res.json({ products: products.map((p) => ({ ...p, packages: byProduct[p._id.toString()] || [] })) });
});

adminRouter.post('/products', async (req, res) => {
  const body = req.body || {};
  if (!body.slug || !body.nameAr || !body.nameEn) return res.status(400).json({ message: 'slug والاسمين مطلوبين' });
  const exists = await Product.findOne({ slug: body.slug });
  if (exists) return res.status(409).json({ message: 'الـ slug مستخدم قبل كده' });
  const product = await Product.create({
    slug: body.slug,
    nameAr: body.nameAr,
    nameEn: body.nameEn,
    category: body.category === 'app' ? 'app' : 'game',
    emoji: body.emoji || '🎮',
    color: body.color || '#157f4a',
    descriptionAr: body.descriptionAr || '',
    descriptionEn: body.descriptionEn || '',
    providerKey: body.providerKey || body.slug,
    fields: Array.isArray(body.fields) && body.fields.length
      ? body.fields
      : [{ key: 'playerId', labelAr: 'رقم اللاعب', labelEn: 'Player ID', type: 'text', required: true }],
    active: body.active !== false,
    sort: Number(body.sort) || 0,
  });
  res.status(201).json({ product });
});

adminRouter.patch('/products/:id', async (req, res) => {
  const allowed = ['nameAr', 'nameEn', 'category', 'emoji', 'color', 'descriptionAr', 'descriptionEn', 'providerKey', 'fields', 'active', 'sort'];
  const update = {};
  for (const key of allowed) if (key in (req.body || {})) update[key] = req.body[key];
  const product = await Product.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!product) return res.status(404).json({ message: 'المنتج غير موجود' });
  res.json({ product });
});

adminRouter.post('/packages', async (req, res) => {
  const { productId, nameAr, nameEn, priceEgp, costEgp, badge, sort } = req.body || {};
  if (!productId || !nameAr || !nameEn || priceEgp == null || costEgp == null) {
    return res.status(400).json({ message: 'المنتج والاسمين والسعر والتكلفة مطلوبين' });
  }
  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ message: 'المنتج غير موجود' });
  const pkg = await Package.create({
    product: product._id, nameAr, nameEn,
    priceEgp: Number(priceEgp), costEgp: Number(costEgp),
    badge: badge || '', sort: Number(sort) || 0,
  });
  res.status(201).json({ package: pkg });
});

adminRouter.patch('/packages/:id', async (req, res) => {
  const allowed = ['nameAr', 'nameEn', 'priceEgp', 'costEgp', 'badge', 'active', 'sort'];
  const update = {};
  for (const key of allowed) if (key in (req.body || {})) update[key] = req.body[key];
  const pkg = await Package.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!pkg) return res.status(404).json({ message: 'الباقة غير موجودة' });
  res.json({ package: pkg });
});
