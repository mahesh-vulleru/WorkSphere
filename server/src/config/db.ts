import mongoose from 'mongoose';
import { env } from './env';

export async function connectDatabase(): Promise<void> {
  try {
    const conn = await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[db] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error('[db] MongoDB connection failed:', (error as Error).message);
    if (env.nodeEnv === 'production') {
      process.exit(1);
    }
    console.warn('[db] Continuing in development mode without an active database connection.');
  }
}
