const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

const connectDB = async () => {
  try {
    let uri = process.env.MONGO_URI;

    // 1. Try connecting to the primary MONGO_URI if provided
    if (uri && !uri.includes('localhost') && !uri.includes('127.0.0.1')) {
      try {
        console.log('🔄 Attempting to connect to MongoDB Atlas...');
        // Set a short timeout for the initial connection attempt to avoid hanging
        const conn = await mongoose.connect(uri, { 
          serverSelectionTimeoutMS: 5000,
          connectTimeoutMS: 10000 
        });
        console.log(`✅ MongoDB Connected to Atlas: ${conn.connection.host}`);
        process.env.MONGO_URI_ACTIVE = uri;
        return uri;
      } catch (err) {
        console.error(`⚠️ Could not connect to MongoDB Atlas: ${err.message}`);
        console.log('🔄 Falling back to in-memory MongoDB for development...');
      }
    }

    // 2. Fallback to Memory Server (used if no URI, local URI, or Atlas connection failed)
    if (!mongoServer) {
      console.log('📦 Initializing in-memory MongoDB server...');
      mongoServer = await MongoMemoryServer.create();
      uri = mongoServer.getUri();
      process.env.MONGO_URI_MEM = uri;
    } else {
      uri = mongoServer.getUri();
    }

    const conn = await mongoose.connect(uri);
    console.log(`✅ MongoDB Connected (In-Memory): ${conn.connection.host}`);
    process.env.MONGO_URI_ACTIVE = uri;
    return uri;
  } catch (error) {
    console.error(`❌ Critical MongoDB Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
