import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  documentId: mongoose.Schema.Types.ObjectId,
  versionId: mongoose.Schema.Types.ObjectId,
  ordinal: Number,
  text: String,
  embedding: [Number],
});
schema.index({ versionId: 1, ordinal: 1 }, { unique: true });
export const Chunk = mongoose.model('Chunk', schema);
