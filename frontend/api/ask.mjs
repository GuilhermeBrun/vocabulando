import { createApp } from '../../backend/src/index.js';

// A API de palavras (backend/) publicada como função da Vercel, no mesmo domínio do front.
// O vercel.json manda GET /ask para cá; a chave da IA vem de AI_API_KEY, nas variáveis da Vercel.
const app = createApp();

export default function handler(req, res) {
  // Chamada direta em /api/ask: a rota do Express é /ask.
  req.url = req.url.replace(/^\/api\/ask/, '/ask');
  return app(req, res);
}
