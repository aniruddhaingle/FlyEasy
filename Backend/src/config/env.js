require('dotenv').config();

const parseOrigins = value => (value || '')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

const nodeEnv = process.env.NODE_ENV || 'development';
const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
const allowedOrigins = [
  clientUrl,
  ...parseOrigins(process.env.ALLOWED_ORIGINS),
  ...(nodeEnv === 'development' ? ['http://localhost:5173', 'http://localhost:5174'] : []),
];

if (nodeEnv === 'production') {
  const required = ['MONGO_URI', 'JWT_SECRET', 'CLIENT_URL', 'RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET', 'RAZORPAY_WEBHOOK_SECRET'];
  const missing = required.filter(key => !process.env[key] || String(process.env[key]).includes('placeholder'));
  if (missing.length) {
    throw new Error(`Missing required production environment variables: ${missing.join(', ')}`);
  }
}

const env = {
  nodeEnv,
  port: Number(process.env.PORT) || 5000,
  clientUrl,
  allowedOrigins,
  apiVersion: '1.0.0',
};

module.exports = env;
