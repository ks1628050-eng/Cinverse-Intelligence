import mongoose from 'mongoose';
import { stringIdField } from './common.js';

const userSchema = new mongoose.Schema(
  {
    ...stringIdField,
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['guest', 'user', 'creator', 'admin'],
      default: 'user',
    },
    bio: { type: String, default: '' },
    preferences: {
      theme: { type: String, default: 'dark' },
      defaultUniverseSlug: { type: String, default: 'mcu' },
      showSpeculativeLinks: { type: Boolean, default: true },
    },
    recentlyExploredSlugs: { type: [String], default: [] },
  },
  { timestamps: true }
);

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: String(this._id),
    name: this.name,
    email: this.email,
    role: this.role,
    bio: this.bio,
    preferences: this.preferences,
    recentlyExploredSlugs: this.recentlyExploredSlugs,
    createdAt: this.createdAt,
  };
};

export const User = mongoose.model('User', userSchema);
