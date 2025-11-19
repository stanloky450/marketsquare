import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config/env.js';
import { connectDB } from './config/db.js';
import { logger } from './utils/logger.js';
import corsOptions from './config/cors.js';
import { errorHandler, notFound, handleUnhandledRejection, handleUncaughtException } from './middleware/error.js';
import { parseSubdomain } from './middleware/subdomain.js';
import { generalLimiter } from './middleware/rateLimit.js';
import { sanitize } from './middleware/validate.js';

// Handle uncaught exceptions
handleUncaughtException();

// Create Express app
const app = express();

// Trust proxy (for rate limiting behind reverse proxy)
app.set('trust proxy', 1);

// Security middleware
app.use(helmet());

// CORS
app.use(cors(corsOptions));

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// HTTP request logger
if (config.env === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', {
    stream: {
      write: (message) => logger.info(message.trim()),
    },
  }));
}

// Sanitize input
app.use(sanitize);

// Rate limiting
app.use('/api/', generalLimiter);

// Parse subdomain
app.use(parseSubdomain);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    environment: config.env,
    timestamp: new Date().toISOString(),
  });
});

// API routes (to be added)
app.get('/api', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'MarketSquare API v1',
    version: '1.0.0',
    docs: '/api/docs',
  });
});

// 404 handler
app.use(notFound);

// Error handler
app.use(errorHandler);

// Start server
const PORT = config.port;

const server = app.listen(PORT, async () => {
  try {
    // Connect to database
    await connectDB();

    logger.info(`Server running in ${config.env} mode on port ${PORT}`);
    logger.info(`API URL: ${config.apiUrl}`);
    logger.info(`Client URL: ${config.clientUrl}`);
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
});

// Handle unhandled promise rejections
handleUnhandledRejection(server);

export default app;
