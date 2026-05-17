import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer = null;

const connectDB = async () => {
  try {
    // Try connecting to the configured MongoDB URI first
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/hostel-finder';

    try {
      const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
      console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
      return conn;
    } catch (primaryError) {
      // If primary connection fails, fall back to in-memory MongoDB for development
      if (process.env.NODE_ENV === 'production') {
        throw primaryError;
      }

      console.log('⚠️  Local/Atlas MongoDB not available. Starting in-memory MongoDB for development...');
      mongoServer = await MongoMemoryServer.create();
      const memUri = mongoServer.getUri();
      const conn = await mongoose.connect(memUri);
      console.log(`✅ In-Memory MongoDB Connected (dev mode)`);
      console.log('💡 Tip: Set MONGODB_URI in .env to a MongoDB Atlas URI for persistent data');
      return conn;
    }
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
  process.exit(0);
});

export default connectDB;
export { mongoServer };
