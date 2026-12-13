import swaggerJSDoc from 'swagger-jsdoc';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const configDirectory = path.dirname(fileURLToPath(import.meta.url));

export const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'API Vocabulando',
      version: '1.0.0',
      description: 'API de palavras em inglês para o jogo Vocabulando.',
    },
    servers: [{ url: '/' }],
  },
  apis: [path.join(configDirectory, '../routes/*.js')],
});
