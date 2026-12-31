import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const rawJwtSecret = process.env.JWT_SECRET;

if (nodeEnv === 'production' && !rawJwtSecret) {
  throw new Error('JWT_SECRET environment variable must be set in production.');
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/worksphere',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret: rawJwtSecret || 'dev-only-change-me-in-production',
  jwtExpiresInSeconds: Number(process.env.JWT_EXPIRES_IN_SECONDS) || 60 * 60 * 24, // 24h
} as const;
