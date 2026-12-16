const mongoose = require('mongoose');

let memoryServer = null;

const connectDB = async () => {
  let uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/arogyacare_hms';

  try {
    if (process.env.USE_MEMORY_DB === 'true') {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create({
        binary: { version: process.env.MONGOMS_VERSION || '7.0.14' },
      });
      uri = memoryServer.getUri('arogyacare_hms');
      console.log('Started in-memory MongoDB server for local development.');
    }

    const conn = await mongoose.connect(uri);
    console.log(`MongoDB Connected: ${conn.connection.host} (${conn.connection.name})`);
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    if (memoryServer) {
      await memoryServer.stop().catch(() => {});
    }
    process.exit(1);
  }
};

module.exports = connectDB;
