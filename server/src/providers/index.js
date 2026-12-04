/**
 * طبقة تكامل المزوّد (Provider Layer)
 * ------------------------------------
 * كل مزوّد حقيقي يعمل ملف في نفس المجلد وينفّذ نفس الواجهة:
 *
 *   name: string
 *   async createOrder({ order, product, pkg }) → { providerOrderId, status }
 *   async getStatus(providerOrderId) → { status, note? }
 *
 * status يكون واحد من: 'processing' | 'completed' | 'failed'
 *
 * التبديل بين المزوّدين يكون بمتغير البيئة PROVIDER فقط.
 * لإضافة مزوّد حقيقي: انسخ mock.js، غيّر النداءات لـ API المزوّد،
 * وسجّله في الـ registry تحت.
 */
import { mockProvider } from './mock.js';

const registry = {
  mock: mockProvider,
  // 'digiflazz': digiflazzProvider,   ← مثال لمزوّد حقيقي
};

export function getProvider() {
  const name = (process.env.PROVIDER || 'mock').toLowerCase();
  const provider = registry[name];
  if (!provider) {
    throw new Error(`Unknown provider "${name}". Available: ${Object.keys(registry).join(', ')}`);
  }
  return provider;
}
