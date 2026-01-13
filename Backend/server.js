const express = require('express');
const compression = require('compression');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const connectDatabase = require('./config/database');
require('dotenv').config();

const { apiLimiter, authLimiter } = require('./middleware/rateLimiter');
const { cacheMiddleware } = require('./middleware/cache');
const performanceMiddleware = require('./middleware/performanceTracking');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Performance optimizations
app.use(compression()); // Gzip compression
app.use(helmet()); // Security headers
app.use(cors({
  origin: (origin, callback) => {
    const allowedOrigins = [
      'http://localhost:5173',
      'http://localhost:5174',
      'http://127.0.0.1:5173',
      'http://127.0.0.1:5174'
    ];
    const frontendUrl = process.env.FRONTEND_URL;
    
    if (frontendUrl && !allowedOrigins.includes(frontendUrl)) {
      allowedOrigins.push(frontendUrl);
    }
    
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
app.use(morgan('combined')); // Detailed logging
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Performance tracking
app.use(performanceMiddleware);

// Rate limiting
app.use('/api/', apiLimiter);
app.use('/api/auth/', authLimiter);

// Health check with cache
app.get('/health', cacheMiddleware(60), async (req, res) => {
  const mongoose = require('mongoose');
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    memory: process.memoryUsage()
  });
});

// Metrics endpoint (protected in production)
app.get('/metrics', (req, res) => {
  const performanceMonitor = require('./utils/performanceMonitor');
  res.json(performanceMonitor.getMetrics());
});

// Connect to MongoDB and seed database
const seedDatabase = require('./config/seedDatabase');
connectDatabase().then(() => {
  seedDatabase().catch(err => console.error('Seeding error:', err));
});

// API routes with caching where appropriate
const authRoutes = require('./routes/auth.simple');
const tenderRoutes = require('./routes/tender.simple');
const proposalRoutes = require('./routes/proposals.simple');
const aiRoutes = require('./routes/ai');

app.use('/api/auth', authRoutes);
app.use('/api/tenders', tenderRoutes);
app.use('/api/proposals', proposalRoutes);
app.use('/api/ai', aiRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`
═══════════════════════════════════════════════════
  🚀 TENDERFLOW AI - HIGH PERFORMANCE MODE
═══════════════════════════════════════════════════
  📍 Server:      http://localhost:${PORT}
  🌍 Environment: ${process.env.NODE_ENV || 'development'}
  📊 Metrics:     http://localhost:${PORT}/metrics
  ⚡ Optimized:   Caching, Compression, Rate Limiting
═══════════════════════════════════════════════════
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Closing HTTP server...');
  server.close(() => {
    console.log('HTTP server closed');
    mongoose.connection.close(false, () => {
      console.log('MongoDB connection closed');
      process.exit(0);
    });
  });
});

module.exports = app;