import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { corsOptions } from './config/cors.js';
import { swaggerSpec } from './config/swagger.js';
import { createAskRouter } from './routes/ask.js';
import { WordGenerationError } from './services/openaiService.js';

export function createApp({ wordGenerator } = {}) {
  const app = express();

  app.use(cors(corsOptions));
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/ask', createAskRouter(wordGenerator));
  app.get('/api-docs/swagger.json', (_req, res) => {
    res.json(swaggerSpec);
  });
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  app.use((error, _req, res, _next) => {
    if (error instanceof WordGenerationError) {
      res.status(error.status).json({ error: error.message });
      return;
    }

    console.error('Erro inesperado na API:', error);
    res.status(500).json({ error: 'Ocorreu um erro interno. Tente novamente.' });
  });

  return app;
}
