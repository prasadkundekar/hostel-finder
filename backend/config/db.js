import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import env from './env.js';
import logger from '../utils/logger.js';

let mongoServer = null;

const connectDB = async () => {
  try {
    try {
      const conn = await mongoose.connect(env.mongodbUri, { serverSelectionTimeoutMS: 3000 });
      logger.info('MongoDB connected', { host: conn.connection.host, dbName: conn.connection.name });
      return conn;
    } catch (primaryError) {
      if (!env.allowInMemoryDb || env.isProduction) {
        throw primaryError;
      }

      logger.warn('Primary MongoDB unavailable; starting in-memory MongoDB for development');
      mongoServer = await MongoMemoryServer.create();
      const memUri = mongoServer.getUri();
      const conn = await mongoose.connect(memUri);
      logger.info('In-memory MongoDB connected (dev mode)');
      return conn;
    }
  } catch (error) {
    logger.error('MongoDB connection failed', { error: error.message });
    throw error;
  }
};

export const closeDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (mongoServer) {
    await mongoServer.stop();
    mongoServer = null;
  }
};

export const getDbStatus = () => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return {
    readyState: mongoose.connection.readyState,
    state: states[mongoose.connection.readyState] || 'unknown',
    inMemory: Boolean(mongoServer),
  };
};

export default connectDB;
export { mongoServer };
