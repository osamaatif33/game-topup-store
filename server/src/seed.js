import bcrypt from 'bcryptjs';
import { User } from './models/User.js';
import { Product } from './models/Product.js';
import { Package } from './models/Package.js';
import { Order } from './models/Order.js';

const playerField = { key: 'playerId', labelAr: 'رقم اللاعب (ID)', labelEn: 'Player ID', placeholder: 'مثال: 5123456789', type: 'text', required: true };
const playerServerFields = [
  { key: 'playerId', labelAr: 'رقم اللاعب (ID)', labelEn: 'Player ID', placeholder: 'مثال: 5123456', type: 'text', required: true },
  { key: 'serverId', labelAr: 'رقم السيرفر', labelEn: 'Server ID', placeholder: 'مثال: 2055', type: 'text', required: true },
];
const emailField = { key: 'email', labelAr: 'البريد الإلكتروني للحساب', labelEn: 'Account email', placeholder: 'name@gmail.com', type: 'email', required: true };

const products = [
  {
    slug: 'pubg-uc', nameAr: 'شدات ببجي موبايل', nameEn: 'PUBG Mobile UC', category: 'game', emoji: '🎯', color: '#f2a900', sort: 1,
    descriptionAr: 'اشحن شدات ببجي موبايل برقم اللاعب مباشرة، بدون تسجيل دخول لحسابك.',
    descriptionEn: 'Top up PUBG Mobile UC directly with your Player ID, no account login needed.',
    providerKey: 'pubg-uc', fields: [playerField],
    packages: [
      ['60 شدّة', '60 UC', 34, 30], ['325 شدّة', '325 UC', 170, 150], ['660 شدّة', '660 UC', 335, 296],
      ['1800 شدّة', '1800 UC', 840, 742, 'الأكثر مبيعًا'], ['3850 شدّة', '3850 UC', 1680, 1484], ['8100 شدّة', '8100 UC', 3350, 2962],
    ],
  },
  {
    slug: 'freefire-diamonds', nameAr: 'جواهر فري فاير', nameEn: 'Free Fire Diamonds', category: 'game', emoji: '🔥', color: '#ff5722', sort: 2,
    descriptionAr: 'جواهر فري فاير توصل لحسابك خلال دقائق برقم اللاعب.',
    descriptionEn: 'Free Fire diamonds delivered to your account in minutes with your Player ID.',
    providerKey: 'ff-diamonds', fields: [playerField],
    packages: [
      ['100 جوهرة', '100 Diamonds', 40, 35], ['310 جوهرة', '310 Diamonds', 115, 102], ['520 جوهرة', '520 Diamonds', 190, 168],
      ['1060 جوهرة', '1060 Diamonds', 380, 336, 'الأكثر مبيعًا'], ['2180 جوهرة', '2180 Diamonds', 760, 672],
    ],
  },
  {
    slug: 'mobile-legends', nameAr: 'موبايل ليجندز', nameEn: 'Mobile Legends', category: 'game', emoji: '⚔️', color: '#3f51b5', sort: 3,
    descriptionAr: 'دايموند موبايل ليجندز برقم اللاعب ورقم السيرفر.',
    descriptionEn: 'Mobile Legends diamonds with Player ID and Server ID.',
    providerKey: 'ml-diamonds', fields: playerServerFields,
    packages: [
      ['86 دايموند', '86 Diamonds', 55, 48], ['172 دايموند', '172 Diamonds', 108, 96], ['257 دايموند', '257 Diamonds', 160, 142],
      ['706 دايموند', '706 Diamonds', 425, 376, 'الأكثر مبيعًا'],
    ],
  },
  {
    slug: 'roblox-robux', nameAr: 'روبلوكس روبكس', nameEn: 'Roblox Robux', category: 'game', emoji: '🟥', color: '#e53935', sort: 4,
    descriptionAr: 'روبكس لحساب روبلوكس الخاص بك عبر باقات Game Pass.',
    descriptionEn: 'Robux for your Roblox account via Game Pass bundles.',
    providerKey: 'roblox-robux', fields: [playerField],
    packages: [
      ['400 روبكس', '400 Robux', 200, 177], ['800 روبكس', '800 Robux', 395, 350], ['1700 روبكس', '1700 Robux', 790, 700, 'الأكثر مبيعًا'],
    ],
  },
  {
    slug: 'google-play', nameAr: 'بطاقات جوجل بلاي', nameEn: 'Google Play Cards', category: 'app', emoji: '▶️', color: '#00897b', sort: 5,
    descriptionAr: 'رصيد جوجل بلاي (حساب أمريكي) يوصلك كود على بريدك.',
    descriptionEn: 'Google Play credit (US account), code delivered to your email.',
    providerKey: 'gplay-us', fields: [emailField],
    packages: [
      ['5 دولار', '$5', 250, 228], ['10 دولار', '$10', 495, 452, 'الأكثر مبيعًا'], ['25 دولار', '$25', 1235, 1130], ['50 دولار', '$50', 2460, 2250],
    ],
  },
  {
    slug: 'itunes', nameAr: 'بطاقات آيتونز', nameEn: 'iTunes Cards', category: 'app', emoji: '🍎', color: '#7b1fa2', sort: 6,
    descriptionAr: 'بطاقات آيتونز أمريكية، الكود يوصلك على بريدك خلال دقائق.',
    descriptionEn: 'US iTunes cards, code delivered to your email in minutes.',
    providerKey: 'itunes-us', fields: [emailField],
    packages: [
      ['5 دولار', '$5', 255, 233], ['10 دولار', '$10', 505, 462], ['15 دولار', '$15', 755, 690, 'الأكثر مبيعًا'], ['25 دولار', '$25', 1255, 1148],
    ],
  },
];

export async function seedIfEmpty() {
  const count = await User.countDocuments();
  if (count > 0) return false;

  const [demoPass, adminPass] = await Promise.all([bcrypt.hash('demo1234', 10), bcrypt.hash('admin1234', 10)]);
  const demo = await User.create({ name: 'عميل تجريبي', email: 'demo@topup.com', passwordHash: demoPass, role: 'customer' });
  await User.create({ name: 'المشرف', email: 'admin@topup.com', passwordHash: adminPass, role: 'admin' });
  console.log('[seed] users: demo@topup.com / demo1234 — admin@topup.com / admin1234');

  for (const p of products) {
    const { packages, ...data } = p;
    const product = await Product.create(data);
    for (let i = 0; i < packages.length; i++) {
      const [nameAr, nameEn, priceEgp, costEgp, badge] = packages[i];
      await Package.create({ product: product._id, nameAr, nameEn, priceEgp, costEgp, badge: badge || '', sort: i + 1 });
    }
  }
  console.log(`[seed] ${products.length} products with packages`);

  // طلبات تاريخية عشان لوحة المشرف تبان فيها أرقام
  const allProducts = await Product.find();
  const allPackages = await Package.find();
  const pick = (arr, i) => arr[i % arr.length];
  const names = ['كريم مصطفى', 'سارة أحمد', 'يوسف علي', 'مريم حسن', 'عميل تجريبي'];
  const users = [];
  for (const n of names.slice(0, 4)) {
    users.push(await User.create({ name: n, email: `${n.split(' ')[0]}@mail.com`.replace('كريم', 'karim').replace('سارة', 'sara').replace('يوسف', 'youssef').replace('مريم', 'mariam'), passwordHash: demoPass }));
  }
  users.push(demo);

  let seq = 1;
  for (let day = 21; day >= 1; day -= 2) {
    const pkg = pick(allPackages, day * 3);
    const product = allProducts.find((p) => p._id.toString() === pkg.product.toString());
    const user = pick(users, day);
    const status = day % 7 === 0 ? 'failed' : 'completed';
    const at = new Date(Date.now() - day * 24 * 3600 * 1000);
    await Order.create({
      orderNo: `TP-${String(at.getFullYear()).slice(2)}${String(at.getMonth() + 1).padStart(2, '0')}${String(at.getDate()).padStart(2, '0')}-${1000 + seq++}`,
      user: user._id, product: product._id, package: pkg._id,
      snapshot: {
        productSlug: product.slug, productNameAr: product.nameAr, productNameEn: product.nameEn,
        packageNameAr: pkg.nameAr, packageNameEn: pkg.nameEn, emoji: product.emoji,
        priceEgp: pkg.priceEgp, costEgp: pkg.costEgp,
      },
      accountData: product.fields.some((f) => f.type === 'email') ? { email: 'customer@gmail.com' } : { playerId: `51${10000000 + day * 137}` },
      status, refunded: status === 'failed',
      provider: 'mock', providerOrderId: `MOCK-SEED-${seq}`,
      providerNote: status === 'failed' ? 'رصيد اللعبة غير متاح حاليًا (محاكاة)' : '',
      timeline: [
        { status: 'pending', message: 'تم استلام الطلب', at },
        { status: 'processing', message: 'الطلب عند المزوّد، جاري التنفيذ', at },
        status === 'completed'
          ? { status: 'completed', message: 'تم شحن الطلب بنجاح', at }
          : { status: 'failed', message: 'فشل الشحن عند المزوّد، تم استرجاع المبلغ', at },
      ],
      createdAt: at, updatedAt: at,
    });
  }
  console.log('[seed] historical orders created');
  return true;
}
