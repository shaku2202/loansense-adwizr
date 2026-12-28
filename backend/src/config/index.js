const crypto = require('crypto');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env'), quiet: true });

const isProduction = process.env.NODE_ENV === 'production';

if (isProduction && !process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET must be set in production.');
}

module.exports = {
    isProduction,
    port: Number(process.env.PORT) || 4000,
    // 'require' already verifies the certificate in this driver; saying so explicitly avoids its deprecation warning.
    databaseUrl: (process.env.DATABASE_URL || '').replace('sslmode=require', 'sslmode=verify-full'),
    sqliteStorage: process.env.SQLITE_STORAGE || path.join(__dirname, '../../data.sqlite'),
    // A random development secret means sessions end when the server restarts.
    jwtSecret: process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex'),
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
    corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:3000').split(',').map((origin) => origin.trim()),
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    // Tried in order. The fast model is listed twice to ride out a brief "busy" reply.
    geminiModels: (process.env.GEMINI_MODELS || 'gemini-3.5-flash-lite,gemini-3.5-flash-lite,gemini-3.8-flash').split(',').map((model) => model.trim()),
    geminiTimeoutMs: Number(process.env.GEMINI_TIMEOUT_MS) || 10000,
    reviewerEmail: (process.env.REVIEWER_EMAIL || '').toLowerCase(),
    reviewerPassword: process.env.REVIEWER_PASSWORD || ''
};
