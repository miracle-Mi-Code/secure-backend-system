const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const env = require('./config/env');
const { globalLimiter } = require('./config/rateLimiters');
const authRoutes = require('./routes/authRoutes');
const protectedRoutes = require('./routes/protectedRoutes');

const app = express();

// 1. Explicit Helmet Header Profiles Configuration
app.use(helmet({
  // Disable X-Powered-By completely
  hidePoweredBy: true,
  // Enforce frame restrictions against Clickjacking vectors
  frameguard: { action: 'deny' },
  // Maximize HTTPS transmission validation via strict transport configuration
  hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
  // Deep Content Security Policy structural constraints definitions
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      imgSrc: ["'self'", "data:"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: [],
    },
  },
}));

// 2. Strict Deterministic Sandbox CORS Rules Configuration
app.use(cors({
  origin: (origin, callback) => {
    // Permit server-side non-browser environments or specific dashboard client origins
    if (!origin || env.ALLOWED_ORIGINS.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Cross-Origin Resource Sharing constraint blockage applied.'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

app.use(express.json({ limit: '10kb' })); // Mitigate standard payload DOS limits
app.use(globalLimiter);

// Route Hooks mappings
app.use('/api/auth', authRoutes);
app.use('/api/secure', protectedRoutes);

// General Exception Interceptor boundary catch
app.use((err, req, res, next) => {
  if (err.message && err.message.includes('CORS')) {
    return res.status(403).json({ error: 'CORS Violation', message: err.message });
  }
  res.status(500).json({ error: 'Internal server fault operations logged.' });
});

module.exports = app;
