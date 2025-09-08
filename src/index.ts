import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import dotenv from 'dotenv';
import path from 'path';
import { MusicService } from './services/music.service';
import { createChatRoutes } from './routes/chat.routes';
import { createMusicRoutes } from './routes/music.routes';
import { errorHandler } from './middleware/error.middleware';
import { swaggerSpec } from './config/swagger.config';
import { logger } from './utils/logger';

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (Frontend)
app.use(express.static(path.join(__dirname, '..', 'public')));

// Initialize Music Service
const musicService = new MusicService();

// API Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'Music Recommendation Chatbot',
  });
});

// Routes
app.use('/api/chat', createChatRoutes(musicService));
app.use('/api/music', createMusicRoutes(musicService));

// Serve Frontend on root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Error handling middleware
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    app.listen(PORT, () => {
      logger.info(`🎵 Music Chatbot Server running on port ${PORT}`);
      logger.info(`🌐 Frontend available at http://localhost:${PORT}`);
      logger.info(`📚 API Documentation available at http://localhost:${PORT}/api-docs`);
      logger.info(`🎶 Ready to recommend amazing music!`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

// Graceful shutdown
process.on('SIGINT', () => {
  logger.info('Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  logger.info('Shutting down gracefully...');
  process.exit(0);
});
