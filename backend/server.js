require('dotenv').config();

const express = require('express');
const cors = require('cors');

const { testConnection } = require('./config/db');
const { getFirebaseStatus, initializeFirebase } = require('./config/firebase');
const authRoutes = require('./routes/authRoutes');

const app = express();

const allowedOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';

app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '10kb' }));

// Initialize Firebase Admin SDK on startup if credentials are configured
initializeFirebase();

app.get('/api/health', async (req, res) => {
  const [dbStatus, firebaseStatus] = await Promise.all([
    testConnection(),
    Promise.resolve(getFirebaseStatus()),
  ]);

  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'mediconnect-backend',
    timestamp: new Date().toISOString(),
    dependencies: {
      mysql: dbStatus.connected ? 'connected' : 'not_configured_or_unreachable',
      firebase: firebaseStatus.initialized ? 'initialized' : 'not_configured',
    },
  });
});

app.use('/api/auth', authRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Centralized error handler
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload',
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode >= 500 && process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message || 'Internal server error';

  return res.status(statusCode).json({
    success: false,
    message,
  });
});

const PORT = Number(process.env.PORT) || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`MediConnect backend server running on port ${PORT}`);
  });
}

module.exports = app;
