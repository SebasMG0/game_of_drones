import mongoose from 'mongoose';
import { logger } from '../utils/logger';

export const connectDatabase = async (): Promise<void> => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/game_of_drones';
    
    await mongoose.connect(mongoUri);
    
    logger.info('Mongo connected');
  } catch (error) {
    logger.error('Mongo connection error', error);
    process.exit(1);
  }
};

// Handle connection events
mongoose.connection.on('disconnected', () => {
  logger.warn('Mongo disconnected');
});

mongoose.connection.on('error', (error) => {
  logger.error('Mongo error', error);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  try {
    await mongoose.connection.close();
    logger.info('Mongo connection closed');
    process.exit(0);
  } catch (error) {
    logger.error('Error closing Mongo connection', error);
    process.exit(1);
  }
});
