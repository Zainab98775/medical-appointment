const mongoose = require('mongoose');

// Disable strictQuery deprecation warning for Mongoose 7+ if desired
if (typeof mongoose.set === 'function') {
  mongoose.set('strictQuery', false);
}

const mongoURI = process.env.MONGODB_URI;

const connectDB = async () => {
  if (!mongoURI) {
    console.error('MONGODB_URI is not defined in environment variables');
    process.exit(1);
  }

  try {
    const opts = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      // keepAlive options and other settings can be added here
    };

    await mongoose.connect(mongoURI, opts);
    console.log(`MongoDB: connected to ${mongoose.connection.host}/${mongoose.connection.name}`);

    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('MongoDB reconnected');
    });

    return mongoose.connection;
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error.message);
    process.exit(1);
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.connection.close(true);
    console.log('MongoDB connection closed');
  } catch (error) {
    console.error('Error while closing MongoDB connection:', error.message);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('SIGINT received: closing MongoDB connection');
  await disconnectDB();
  process.exit(0);
});

module.exports = {
  connectDB,
  disconnectDB,
};
