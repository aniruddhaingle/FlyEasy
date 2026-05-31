const createApp = require('./app');
const connectDB = require('./config/db');
const env = require('./config/env');
const seedDB = require('./seed');
const logger = require('./config/logger');

const app = createApp();

const shouldAutoSeed = (uri) =>
  uri && (
    uri.includes('localhost') ||
    uri.includes('127.0.0.1') ||
    process.env.MONGO_URI_MEM
  );

const startServer = async () => {
  const uri = await connectDB();

  // Run auto-seed if it's local OR if the database is empty (no users or cabs found)
  if (shouldAutoSeed(uri)) {
    logger.info('Automatically seeding development database...');
    await seedDB();
  } else {
    try {
      const User = require('./models/User');
      const Cab = require('./models/Cab');
      const userCount = await User.countDocuments();
      const cabCount = await Cab.countDocuments();
      if (userCount === 0 || cabCount === 0) {
        logger.info('Database appears empty (no users or cabs). Automatically seeding Atlas database...');
        await seedDB();
      }
    } catch (seedErr) {
      logger.error('Failed to run automatic seeding check:', seedErr.message);
    }
  }

  app.listen(env.port, () => {
    logger.info(`FlyEasy API running on http://localhost:${env.port}`);
    logger.info(`Environment: ${env.nodeEnv}`);
    logger.info(`Frontend: ${env.clientUrl}`);
  });
};

startServer().catch((error) => {
  logger.error('Failed to start FlyEasy API:', error);
  process.exit(1);
});

module.exports = app;
