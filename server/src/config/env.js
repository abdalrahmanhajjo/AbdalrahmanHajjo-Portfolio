import dotenv from 'dotenv';

dotenv.config();

// Centralised, validated config. Reading process.env once here keeps the rest
// of the codebase free of scattered `process.env.X || fallback` noise.

const isProd = (process.env.NODE_ENV || 'development') === 'production';

/**
 * Secrets must never fall back to a literal in production.
 *
 * `JWT_SECRET` previously defaulted to the string 'dev-only-insecure-secret'.
 * That default is committed to a public repository, and it signs the owner
 * session cookie — so anyone who read this file could mint a valid admin token
 * for any deployment that forgot to set the variable, and edit the live site.
 * Convenience in development is not worth a silent authentication bypass in
 * production, so this refuses to boot instead.
 */
const requiredInProd = (key, devFallback) => {
  const value = process.env[key];
  if (value) return value;
  if (isProd) {
    throw new Error(
      `[env] ${key} is required when NODE_ENV=production. ` +
        `Refusing to start with an insecure default. Generate one with: openssl rand -base64 48`
    );
  }
  console.warn(`[env] ${key} not set — using an insecure development default.`);
  return devFallback;
};

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,

  mongoUri: requiredInProd('MONGODB_URI', 'mongodb://127.0.0.1:27017/portfolio'),

  jwtSecret: requiredInProd('JWT_SECRET', 'dev-only-insecure-secret'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'portfolio_token',

  ownerEmail: process.env.OWNER_EMAIL || '',
  ownerPassword: process.env.OWNER_PASSWORD || '',

  clientOrigins: (process.env.CLIENT_ORIGINS || 'http://localhost:3000')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),

  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
    folder: process.env.CLOUDINARY_FOLDER || 'portfolio',
  },
};
