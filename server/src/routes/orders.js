import { Router } from 'express';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { Package } from '../models/Package.js';
import { requireAuth } from '../middleware/auth.js';
import { getProvider } from '../providers/index.js';

export const ordersRouter = Router();

const SETTLED_AFTER_MS = 8000; // وقت المحاكاة قبل ما الطلب يتحسم

function orderNo() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `TP-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
}

function toDto(order) {
  return {
    orderNo: order.orderNo,
    status: order.status,
    refunded: order.refunded,
    providerNote: order.providerNote,
    snapshot: order.snapshot,
    accountData: Object.fromEntries(order.accountData || []),
    timeline: order.timeline,
    createdAt: order.createdAt,
  };
}

// يحدّث حالة الطلب من المزوّد لو لسه شغال
async function refreshOrder(order) {
  if (order.status !== 'processing') return order;
  const age = Date.now() - order.createdAt.getTime();
  if (age < SETTLED_AFTER_MS) return order; // لسه في المحاكاة
  const provider = getProvider();
  const result = await provider.getStatus(order.providerOrderId);
  if (result.status === 'completed') {
    order.status = 'completed';
    order.providerNote = result.note || '';
    order.timeline.push({ status: 'completed', message: 'تم شحن الطلب بنجاح' });
    await order.save();
  } else if (result.status === 'failed') {
    order.status = 'failed';
    order.refunded = true; // استرجاع تلقائي عند الفشل
    order.providerNote = result.note || '';
    order.timeline.push({ status: 'failed', message: result.note || 'فشل الشحن عند المزوّد' });
    order.timeline.push({ status: 'refund', message: 'تم استرجاع المبلغ كاملًا' });
    await order.save();
  }
  return order;
}

// إنشاء طلب
ordersRouter.post('/', requireAuth, async (req, res) => {
  const { productSlug, packageId, accountData } = req.body || {};
  const product = await Product.findOne({ slug: productSlug, active: true });
  if (!product) return res.status(404).json({ message: 'المنتج غير موجود' });
  const pkg = await Package.findOne({ _id: packageId, product: product._id, active: true });
  if (!pkg) return res.status(404).json({ message: 'الباقة غير موجودة' });

  // تحقق من بيانات الحساب المطلوبة
  const data = accountData && typeof accountData === 'object' ? accountData : {};
  for (const field of product.fields) {
    const value = String(data[field.key] || '').trim();
    if (field.required && !value) {
      return res.status(400).json({ message: `الحقل مطلوب: ${field.labelAr}` });
    }
    if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return res.status(400).json({ message: `البريد غير صحيح: ${field.labelAr}` });
    }
    data[field.key] = value;
  }

  const provider = getProvider();
  const order = await Order.create({
    orderNo: orderNo(),
    user: req.user._id,
    product: product._id,
    package: pkg._id,
    snapshot: {
      productSlug: product.slug,
      productNameAr: product.nameAr,
      productNameEn: product.nameEn,
      packageNameAr: pkg.nameAr,
      packageNameEn: pkg.nameEn,
      emoji: product.emoji,
      priceEgp: pkg.priceEgp,
      costEgp: pkg.costEgp,
      accountFields: product.fields.map((f) => ({ key: f.key, labelAr: f.labelAr, labelEn: f.labelEn })),
    },
    accountData: data,
    status: 'pending',
    provider: provider.name,
    timeline: [{ status: 'pending', message: 'تم استلام الطلب' }],
  });

  try {
    const created = await provider.createOrder({ order, product, pkg });
    order.providerOrderId = created.providerOrderId;
    order.status = 'processing';
    order.timeline.push({ status: 'processing', message: 'الطلب عند المزوّد، جاري التنفيذ' });
    await order.save();
  } catch (err) {
    order.status = 'failed';
    order.refunded = true;
    order.providerNote = 'تعذر الوصول للمزوّد';
    order.timeline.push({ status: 'failed', message: 'تعذر الوصول للمزوّد، تم استرجاع المبلغ' });
    await order.save();
  }

  res.status(201).json({ order: toDto(order) });
});

// طلباتي
ordersRouter.get('/', requireAuth, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort('-createdAt').limit(100);
  await Promise.all(orders.map(refreshOrder));
  res.json({ orders: orders.map(toDto) });
});

// طلب واحد (بتحديث الحالة)
ordersRouter.get('/:orderNo', requireAuth, async (req, res) => {
  const order = await Order.findOne({ orderNo: req.params.orderNo });
  if (!order) return res.status(404).json({ message: 'الطلب غير موجود' });
  if (req.user.role !== 'admin' && order.user.toString() !== req.user._id.toString()) {
    return res.status(404).json({ message: 'الطلب غير موجود' });
  }
  await refreshOrder(order);
  res.json({ order: toDto(order) });
});
