import dotenv from 'dotenv';
import { createServer } from 'http';
import app from './app';
import { connectDatabase } from './config/database';
import { logger } from './utils/logger';
import { env } from './config/env';
import { SocketService } from './services/socketService';

// Load environment variables
dotenv.config();

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDatabase();

    // Create HTTP server
    const httpServer = createServer(app);

    // Initialize Socket.IO
    new SocketService(httpServer);
    logger.info('✅ WebSocket service initialized');

    // Start server
    httpServer.listen(env.PORT, () => {
      logger.info(`🚀 Server is running on port ${env.PORT}`);
      logger.info(`📍 Environment: ${env.NODE_ENV}`);
      logger.info(`📍 Health check: http://localhost:${env.PORT}/health`);
      logger.info(`📍 API base URL: http://localhost:${env.PORT}/api`);
      logger.info(`🔌 WebSockets enabled`);
      logger.info(`🤖 LLM features: ${env.OPENAI_API_KEY ? 'Enabled' : 'Disabled (set OPENAI_API_KEY to enable)'}`);
    });
  } catch (error) {
    logger.error('Failed to start server', error);
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason: any) => {
  logger.error('Unhandled Promise Rejection', reason);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
  logger.error('Uncaught Exception', error);
  process.exit(1);
});

startServer();
