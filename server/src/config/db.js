import mongoose from 'mongoose';
import { config } from './env.js';
export function connectDatabase() {
  return mongoose.connect(config.mongo);
}
