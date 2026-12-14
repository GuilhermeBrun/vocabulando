import Anthropic from '@anthropic-ai/sdk';
import {
  parseWordsJson,
  providerFailure,
  WordGenerationError,
  WORDS_INSTRUCTIONS,
  wordsRequest,
} from './words.js';

/** Modelo mais barato da Anthropic; a tarefa é curta e simples. */
export const CLAUDE_MODEL = 'claude-haiku-5-5';

const WORDS_SCHEMA = {
  type: 'object',
  properties: {
    words: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          word: { type: 'string' },
          translation: { type: 'string' },
          description: { type: 'string' },
          useCase: { type: 'string' },
        },
        required: ['word', 'translation', 'description', 'useCase'],
        additionalProperties: false,
      },
    },
  },
  required: ['words'],
  additionalProperties: false,
};

export async function generateWordsWithClaude(
  quantidade,
  { apiKey, client = new Anthropic({ apiKey }) },
) {
  try {
    const response = await client.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: 16000,
      // Sem raciocínio estendido e com esforço baixo: menos tokens, menor custo.
      thinking: { type: 'disabled' },
      output_config: {
        effort: 'low',
        format: { type: 'json_schema', schema: WORDS_SCHEMA },
      },
      system: WORDS_INSTRUCTIONS,
      messages: [{ role: 'user', content: wordsRequest(quantidade) }],
    });

    if (response.stop_reason === 'refusal') {
      throw new WordGenerationError(
        'A API de palavras recusou o pedido. Tente novamente.',
      );
    }

    const text = response.content
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('');

    return parseWordsJson(text, quantidade);
  } catch (error) {
    if (error instanceof WordGenerationError) {
      throw error;
    }

    if (error instanceof Anthropic.RateLimitError) {
      throw providerFailure(429);
    }

    throw providerFailure(error instanceof Anthropic.APIError ? error.status : undefined);
  }
}
