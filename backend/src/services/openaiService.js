import OpenAI from 'openai';
import {
  parseWordsJson,
  providerFailure,
  WordGenerationError,
  WORDS_INSTRUCTIONS,
  wordsRequest,
} from './words.js';

export async function generateWordsWithOpenAI(quantidade, { apiKey }) {
  const client = new OpenAI({ apiKey });

  try {
    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      temperature: 0.8,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: WORDS_INSTRUCTIONS },
        { role: 'user', content: wordsRequest(quantidade) },
      ],
    });

    return parseWordsJson(completion.choices[0]?.message?.content, quantidade);
  } catch (error) {
    if (error instanceof WordGenerationError) {
      throw error;
    }

    throw providerFailure(error?.status);
  }
}
