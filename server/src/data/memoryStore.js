import crypto from 'crypto';
import { buildSeedData } from './seedData.js';

let store = null;

export function getMemoryStore() {
  if (!store) {
    store = buildSeedData();
  }
  return store;
}

export function resetMemoryStore() {
  store = buildSeedData();
  return store;
}

export function generateId(prefix = 'id') {
  return `${prefix}-${crypto.randomBytes(6).toString('hex')}`;
}
