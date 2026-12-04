import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const dict = {
  ar: {
    brand: 'شحنة', tagline: 'شحن ألعاب وتطبيقات في دقائق',
    heroTitle: 'اشحن لعبتك في أقل من دقيقة',
    heroSub: 'شدات ببجي، جواهر فري فاير، بطاقات جوجل بلاي وآيتونز — بأفضل سعر وتسليم فوري.',
    all: 'الكل', games: 'ألعاب', apps: 'تطبيقات',
    from: 'يبدأ من', egp: 'ج.م', packages: 'باقات', orderNow: 'اطلب الآن',
    myOrders: 'طلباتي', admin: 'لوحة المشرف', login: 'دخول', register: 'حساب جديد', logout: 'خروج',
    email: 'البريد الإلكتروني', password: 'كلمة السر', name: 'الاسم',
    loginTitle: 'تسجيل الدخول', registerTitle: 'إنشاء حساب',
    noAccount: 'ماعندكش حساب؟', haveAccount: 'عندك حساب بالفعل؟',
    demoHint: 'جرّب بالحساب التجريبي', useDemo: 'استخدام الحساب التجريبي',
    choosePackage: 'اختر الباقة', accountData: 'بيانات الحساب',
    total: 'الإجمالي', confirmOrder: 'تأكيد الطلب', ordering: 'جاري إرسال الطلب...',
    orderNo: 'رقم الطلب', status: 'الحالة', date: 'التاريخ', details: 'التفاصيل',
    pending: 'قيد الاستلام', processing: 'جاري التنفيذ', completed: 'مكتمل', failed: 'فشل', refund: 'استرجاع',
    refundedNote: 'تم استرجاع المبلغ كاملًا', bestSeller: 'الأكثر مبيعًا',
    orderSuccess: 'طلبك اتسجل بنجاح', tracking: 'متابعة الطلب',
    emptyOrders: 'لسه مفيش طلبات. اطلب أول شحنة من المتجر.',
    overview: 'نظرة عامة', ordersTab: 'الطلبات', productsTab: 'الألعاب والباقات',
    revenue: 'الإيرادات', cost: 'التكلفة', profit: 'صافي الربح', totalOrders: 'إجمالي الطلبات',
    customer: 'العميل', product: 'المنتج', package: 'الباقة', price: 'السعر', actions: 'إجراءات',
    addProduct: 'إضافة لعبة/تطبيق', addPackage: 'إضافة باقة', save: 'حفظ', cancel: 'إلغاء',
    active: 'نشط', inactive: 'متوقف', edit: 'تعديل', slug: 'المعرف (slug)',
    loginRequired: 'سجّل الدخول الأول عشان تكمل الطلب',
    footerNote: 'ديمو — كل الطلبات بتتنفذ على مزوّد وهمي',
    loading: 'جاري التحميل...', back: 'رجوع', perEmail: 'الكود بيوصل على بريدك',
  },
  en: {
    brand: 'Shahna', tagline: 'Game & app top-ups in minutes',
    heroTitle: 'Top up your game in under a minute',
    heroSub: 'PUBG UC, Free Fire diamonds, Google Play and iTunes cards — best prices, instant delivery.',
    all: 'All', games: 'Games', apps: 'Apps',
    from: 'From', egp: 'EGP', packages: 'Packages', orderNow: 'Order now',
    myOrders: 'My orders', admin: 'Admin', login: 'Log in', register: 'Sign up', logout: 'Log out',
    email: 'Email', password: 'Password', name: 'Name',
    loginTitle: 'Log in', registerTitle: 'Create account',
    noAccount: "Don't have an account?", haveAccount: 'Already have an account?',
    demoHint: 'Try the demo account', useDemo: 'Use demo account',
    choosePackage: 'Choose a package', accountData: 'Account details',
    total: 'Total', confirmOrder: 'Confirm order', ordering: 'Placing order...',
    orderNo: 'Order #', status: 'Status', date: 'Date', details: 'Details',
    pending: 'Received', processing: 'Processing', completed: 'Completed', failed: 'Failed', refund: 'Refund',
    refundedNote: 'Fully refunded', bestSeller: 'Best seller',
    orderSuccess: 'Your order was placed', tracking: 'Order tracking',
    emptyOrders: 'No orders yet. Place your first top-up from the store.',
    overview: 'Overview', ordersTab: 'Orders', productsTab: 'Products & packages',
    revenue: 'Revenue', cost: 'Cost', profit: 'Profit', totalOrders: 'Total orders',
    customer: 'Customer', product: 'Product', package: 'Package', price: 'Price', actions: 'Actions',
    addProduct: 'Add product', addPackage: 'Add package', save: 'Save', cancel: 'Cancel',
    active: 'Active', inactive: 'Disabled', edit: 'Edit', slug: 'Slug',
    loginRequired: 'Log in first to place your order',
    footerNote: 'Demo — all orders run against a mock provider',
    loading: 'Loading...', back: 'Back', perEmail: 'Code is delivered to your email',
  },
};

const LangContext = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'ar');
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('lang', lang);
  }, [lang]);
  const value = useMemo(() => {
    const t = (key) => dict[lang][key] ?? dict.ar[key] ?? key;
    return { lang, setLang, t, isAr: lang === 'ar' };
  }, [lang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

export function money(amount, lang) {
  const unit = lang === 'ar' ? 'ج.م' : 'EGP';
  return `\u2066${Number(amount).toLocaleString('en-US')} ${unit}\u2069`;
}
