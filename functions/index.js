// functions/index.js
const { onRequest } = require('firebase-functions/v2/https');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

// Import routes
const driverRoutes = require('./routes/driverRoutes');
const userRoutes = require('./routes/userRoutes');
const customerRoutes = require('./routes/customerRoutes');
const rideRoutes = require('./routes/rideRoutes');

// Import the scheduled WhatsApp handler
const { sendScheduledWhatsApp } = require('./sendScheduledWhatsApp');
const { sendDailyActivation } = require('./sendDailyActivation');

// ============================================
// Main API Cloud Function
// ============================================

// Set environment variables for Cloud Tasks
process.env.CLOUDTASKS_PROJECT = 'taxiproject-8f586';
process.env.CLOUDTASKS_LOCATION = 'europe-west1';
process.env.CLOUDTASKS_QUEUE = 'whatsapp-notifications';
process.env.CLOUDTASKS_FUNCTION_URL = 'https://europe-west1-taxiproject-8f586.cloudfunctions.net';
process.env.CLOUDTASKS_SECRET = 'fcZjQWnCRXisPoAL5eUuTbJ2mpB1Kv7y';

const app = express();

// CORS configuration - Fixed for Cloud Functions v2
const allowedOrigins = [
  'https://taxisfreressok.com',
  'https://www.taxisfreressok.com',
  'http://localhost:3000'
];

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl)
    if (!origin) return callback(null, true);
    
    // Check if origin is in allowed list or is localhost with any port
    if (allowedOrigins.includes(origin) || /^http:\/\/localhost:\d+$/.test(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  credentials: true,
  optionsSuccessStatus: 200
};

// Apply CORS middleware
app.use(cors(corsOptions));

// Handle preflight requests explicitly
app.options('*', cors(corsOptions));

// Middleware
app.use(express.json());
app.use(morgan('dev'));

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    timezone: 'Europe/Paris'
  });
});

// API Routes
app.use('/users', userRoutes);
app.use('/user', driverRoutes);
app.use('/customer', customerRoutes);
app.use('/ride', rideRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    path: req.path 
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ============================================
// Export Cloud Functions
// ============================================

// Main API function - CORS is handled by Express middleware, not by the function config
exports.api = onRequest(
  {
    region: 'europe-west1',
    timeoutSeconds: 60,
    memory: '512MiB',
    invoker: 'public' // Allow unauthenticated access
    // REMOVED: cors parameter - let Express handle it
  },
  app
);

// Scheduled WhatsApp message handler (called by Cloud Tasks)
//exports.sendWhatsApp = sendScheduledWhatsApp;
//exports.sendDailyActivation = sendDailyActivation;
