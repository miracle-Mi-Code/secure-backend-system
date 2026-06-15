const rateLimit = require('express-rate-limit');

const buildCustom429 = (metricContext) => ({
  status: 429,
  error: 'Too Many Requests',
  message: `Rate limit exceeded for ${metricContext}. Please try again later.`,
});

// Standard application access limit boundaries
exports.globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 Minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: buildCustom429('general endpoints'),
});

// Stricter boundaries applied directly to high-risk processing pathways
exports.authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 Hour window
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: buildCustom429('authentication paths (/login, /register, /password-reset)'),
});