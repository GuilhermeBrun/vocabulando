import { createRequire } from 'node:module';

import { createApp } from '../../backend/src/index.js';

// A Vercel só leva para a função os arquivos que ela referencia. Sem o backend/package.json
// ("type": "module"), o Node lê o código de backend/ como CommonJS e a função não carrega.
const require = createRequire(import.meta.url);
require('../../backend/package.json');

// A API de palavras (backend/) publicada como função da Vercel, no mesmo domínio do front.
// O vercel.json manda GET /ask para cá; a chave da IA vem de AI_API_KEY, nas variáveis da Vercel.
const app = createApp();

export default function handler(req, res) {
  // Chamada direta em /api/ask: a rota do Express é /ask.
  req.url = req.url.replace(/^\/api\/ask/, '/ask');
  return app(req, res);
}
