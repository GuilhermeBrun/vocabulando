import { createApp } from '../../backend/src/index.js';

// A API de palavras (backend/) publicada como função da Vercel, no mesmo domínio do front.
// O vercel.json manda GET /ask para cá; a chave da IA vem de AI_API_KEY, nas variáveis da Vercel.
//
// O "type": "module" do frontend/package.json é o que faz isto funcionar: o builder da Vercel
// procura o package.json do backend a partir de frontend/ e, sem esse campo, converte os
// arquivos de backend/ para CommonJS, que o Node lê como ESM e não acha o createApp.
const app = createApp();

export default function handler(req, res) {
  // Chamada direta em /api/ask: a rota do Express é /ask.
  req.url = req.url.replace(/^\/api\/ask/, '/ask');
  return app(req, res);
}
