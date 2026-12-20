import mongoose from 'mongoose';

export const stringIdField = {
  _id: {
    type: String,
    default: () => new mongoose.Types.ObjectId().toString(),
  },
};

export const sourceRefSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    url: { type: String, default: '', trim: true },
    sourceType: {
      type: String,
      enum: ['official', 'encyclopedia', 'interview', 'database', 'creator_note', 'user_upload', 'secondary'],
      default: 'encyclopedia',
    },
    lastChecked: { type: Date, default: Date.now },
  },
  { _id: false }
);

export const provenanceFields = {
  verificationStatus: {
    type: String,
    enum: ['verified', 'partial', 'unverified', 'hypothetical'],
    default: 'verified',
  },
  canonStatus: {
    type: String,
    enum: ['canon', 'alternate', 'non-canon', 'original', 'disputed'],
    default: 'canon',
  },
  confidenceLevel: {
    type: String,
    enum: ['high', 'medium', 'low'],
    default: 'high',
  },
  sources: { type: [sourceRefSchema], default: [] },
};
