const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');

const env = require('./config/env');
const apiRoutes = require('./routes');
const apiDocs = require('./docs/apiDocs');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const createApp = () => {
  const app = express();

  if (env.nodeEnv === 'production') {
    app.set('trust proxy', 1);
  }

  app.use(helmet());
  app.use(cors({
    origin: env.allowedOrigins,
    credentials: true,
  }));
  app.use(compression());
  app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  if (env.nodeEnv === 'development') {
    app.use(morgan('dev'));
  }

  app.use('/api/', rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    message: { success: false, message: 'Too many requests, please try again later' },
  }));

  app.get('/api/health', (req, res) => {
    res.json({
      success: true,
      status: 'running',
      timestamp: new Date().toISOString(),
      environment: env.nodeEnv,
      version: env.apiVersion,
    });
  });

  app.use('/api', apiRoutes);

  app.get('/', (req, res) => {
    res.json(apiDocs);
  });

  app.use(notFound);
  app.use(errorHandler);

  return app;
};

module.exports = createApp;
