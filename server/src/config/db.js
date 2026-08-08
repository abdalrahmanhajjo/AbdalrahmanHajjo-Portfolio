import mongoose from 'mongoose';
import { env } from './env.js';

// Connect once at boot. Mongoose buffers queries until the connection is ready,
// so models can be imported eagerly without ordering concerns.
export async function connectDB() {
  mongoose.set('strictQuery', true);
  try {
    await mongoose.connect(env.mongoUri);
    console.log('[db] Connected to MongoDB');
  } catch (err) {
    console.error('[db] Connection error:', err.message);
    process.exit(1);
  }
}
