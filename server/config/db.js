const mongoose = require('mongoose');

const connectDB = async (uri = process.env.MONGO_URI, options = {}) => {
  if (!uri) throw new Error('MONGO_URI is not set. Add it to your .env file.');
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000, ...options });
  return mongoose.connection;
};

module.exports = { connectDB, disconnectDB: () => mongoose.disconnect() };
