/**
 * ينزّل نسخة MongoDB المؤقتة وقت البناء على Render عشان أول تشغيل ميلزقش في التحميل.
 * لو فشل، التطبيق بينزّلها عند أول تشغيل.
 */
try {
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const server = await MongoMemoryServer.create();
  console.log('[warm] mongod ready at', server.getUri());
  await server.stop();
  process.exit(0);
} catch (error) {
  console.warn('[warm] skipped:', error.message);
  process.exit(0);
}
