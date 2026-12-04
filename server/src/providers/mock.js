/**
 * مزوّد وهمي للتطوير والديمو.
 * بيحاكي دورة حياة الطلب: processing ثم completed (90%) أو failed (10%).
 * النتيجة ثابتة لنفس الطلب (مشتقة من رقم الطلب) عشان الاختبارات تبقى قابلة للتكرار.
 */

function hash(str) {
  let h = 0;
  for (const ch of String(str)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

export const mockProvider = {
  name: 'mock',

  async createOrder({ order, product, pkg }) {
    // في المزوّد الحقيقي هنا يتم نداء POST على API المزوّد برقم اللاعب والباقة.
    return {
      providerOrderId: `MOCK-${order.orderNo}`,
      status: 'processing',
    };
  },

  async getStatus(providerOrderId) {
    const seq = Number(String(providerOrderId).replace(/\D/g, '').slice(-4)) || 0;
    // أي طلب أقدم من ~8 ثواني بيتحسم: 10% فشل والباقي نجاح (ثابت لكل طلب).
    const willFail = hash(providerOrderId) % 10 === 0;
    return {
      status: willFail ? 'failed' : 'completed',
      note: willFail ? 'رصيد اللعبة غير متاح حاليًا (محاكاة)' : 'تم الشحن بنجاح (محاكاة)',
      settled: true,
    };
  },
};
