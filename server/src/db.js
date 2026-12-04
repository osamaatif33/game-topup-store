import mongoose from 'mongoose';

let memoryServer = null;

export async function connectDb() {
  const uri = process.env.MONGODB_URI;
  if (uri) {
    await mongoose.connect(uri);
    console.log('[db] connected to MONGODB_URI');
    return;
  }
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create();
  await mongoose.connect(memoryServer.getUri());
  console.log('[db] MONGODB_URI is not set: started an in-memory MongoDB (demo mode).');
  console.log('[db] demo data is recreated on every restart.');
}

export async function disconnectDb() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}
