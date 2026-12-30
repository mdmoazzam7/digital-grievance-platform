const app = require('./app');
const { port, nodeEnv, jwtSecret } = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const { startScheduler } = require('./services/escalationService');

(async () => {
  if (!jwtSecret || jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be set to at least 32 characters');
  }
  await connectDB();
  console.log('MongoDB connected');

  const server = app.listen(port, (error) => {
    if (error) {
      console.error('Failed to start server:', error.message);
      process.exit(1);
    }
    console.log(`Server running on port ${port} (${nodeEnv})`);
  });

  const stopScheduler = startScheduler();

  server.on('close', stopScheduler);
  const shutdown = () => server.close(async () => {
    await disconnectDB();
    process.exit(0);
  });
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
})().catch((error) => {
  console.error('Startup failed:', error.message);
  process.exit(1);
});
