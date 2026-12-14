import { generateWordsWithClaude } from './claudeService.js';
import { generateWordsWithOpenAI } from './openaiService.js';
import { WordGenerationError } from './words.js';

/** Chaves da Anthropic começam com `sk-ant-`; qualquer outra chave vai para a OpenAI. */
export function providerFor(apiKey) {
  return apiKey.startsWith('sk-ant-') ? 'claude' : 'openai';
}

/**
 * Gera as palavras com o provedor da chave em `AI_API_KEY` (Claude ou OpenAI).
 */
export async function generateWords(quantidade, apiKey = process.env.AI_API_KEY?.trim()) {
  if (!apiKey) {
    throw new WordGenerationError('A API de palavras não está configurada.', 503);
  }

  return providerFor(apiKey) === 'claude'
    ? generateWordsWithClaude(quantidade, { apiKey })
    : generateWordsWithOpenAI(quantidade, { apiKey });
}
