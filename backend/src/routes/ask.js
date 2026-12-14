import { Router } from 'express';
import { validateQuantity } from '../middleware/validation.js';
import { generateWords } from '../services/wordGenerator.js';

/**
 * @openapi
 * /ask:
 *   get:
 *     summary: Gera palavras para um nível do jogo
 *     parameters:
 *       - in: query
 *         name: quantidade
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 2
 *           maximum: 10
 *         description: Quantidade de palavras a gerar.
 *     responses:
 *       200:
 *         description: Array direto com a quantidade solicitada de palavras.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 required: [word, description, useCase]
 *                 properties:
 *                   word:
 *                     type: string
 *                   translation:
 *                     type: string
 *                   description:
 *                     type: string
 *                   useCase:
 *                     type: string
 *       400:
 *         description: Parâmetro quantidade ausente ou inválido.
 *       429:
 *         description: Limite de pedidos atingido.
 *       502:
 *         description: Falha ao gerar palavras.
 *       503:
 *         description: API sem chave da IA configurada ou provedor de IA indisponível.
 */
export function createAskRouter(wordGenerator = generateWords) {
  const router = Router();

  router.get('/', validateQuantity, async (req, res, next) => {
    try {
      const words = await wordGenerator(req.quantidade);
      res.json(words);
    } catch (error) {
      next(error);
    }
  });

  return router;
}
