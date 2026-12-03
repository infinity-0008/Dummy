import path from 'node:path';
export const config = {
  mongo: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/documenthub',
  redis: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
  storage: path.resolve(process.env.UPLOAD_DIR || './data/uploads'),
  origin: process.env.APP_ORIGIN || 'http://localhost:3000',
  production: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT || 3000),
};
