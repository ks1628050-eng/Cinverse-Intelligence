import mongoose from 'mongoose';
import { env } from './env.js';

let storageMode = 'initializing';
let connectionError = null;

export async function connectDatabase() {
  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 2500,
    });
    storageMode = 'mongodb';
    connectionError = null;
    console.log(`[db] Connected to MongoDB: ${env.mongodbUri}`);
    return true;
  } catch (err) {
    storageMode = 'demo-memory';
    connectionError = err.message;
    console.warn(
      `[db] MongoDB unavailable (${err.message}). Running in demo-memory fallback mode with verified starter dataset.`
    );
    return false;
  }
}

export function getStorageStatus() {
  return {
    storageMode,
    connected: storageMode === 'mongodb',
    error: connectionError,
  };
}
