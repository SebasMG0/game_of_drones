import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import playerRoutes from './routes/playerRoutes';
import matchRoutes from './routes/matchRoutes';
import llmRoutes from './routes/llmRoutes';
import { errorHandler } from './utils/errorHandler';

const app: Application = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'success',
    message: 'Service running!',
    timestamp: new Date().toISOString(),
    features: {
      websockets: true,
      llm: !!process.env.OPENAI_API_KEY,
    },
  });
});

// API Routes
app.use('/api/players', playerRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/summary', llmRoutes);

// 404 handler
app.all('*', (req: Request, res: Response) => {
  res.status(404).json({
    status: 'error',
    message: `Route ${req.originalUrl} not found`,
  });
});

// Global error handler
app.use(errorHandler);

export default app;
