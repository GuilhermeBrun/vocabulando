import OpenAI from 'openai';

export class WordGenerationError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.name = 'WordGenerationError';
    this.status = status;
  }
}

function normalized(value) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase();
}

function containsWord(sentence, word) {
  const escaped = word
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\s+/g, '\\s+');

  return new RegExp(`\\b${escaped}[a-z]*\\b`, 'i').test(sentence);
}

export function cleanWords(words, quantity) {
  if (!Array.isArray(words)) {
    throw new WordGenerationError('A API de palavras retornou uma resposta inválida.');
  }

  const accepted = [];
  const seenWords = new Set();
  const seenMeanings = new Set();

  for (const candidate of words) {
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
      continue;
    }

    const word = typeof candidate.word === 'string' ? candidate.word.trim() : '';
    const description =
      typeof candidate.description === 'string' ? candidate.description.trim() : '';
    const useCase = typeof candidate.useCase === 'string' ? candidate.useCase.trim() : '';
    const translation =
      typeof candidate.translation === 'string' ? candidate.translation.trim() : '';

    if (!word || !description || !useCase || !containsWord(useCase, word)) {
      continue;
    }

    const wordKey = normalized(word);
    const meaningKey = normalized(translation || description);
    if (seenWords.has(wordKey) || seenMeanings.has(meaningKey)) {
      continue;
    }

    seenWords.add(wordKey);
    seenMeanings.add(meaningKey);
    accepted.push({
      word,
      ...(translation ? { translation } : {}),
      description,
      useCase,
    });

    if (accepted.length === quantity) {
      return accepted;
    }
  }

  throw new WordGenerationError(
    'A API não conseguiu gerar palavras suficientes. Tente novamente.',
  );
}

export async function generateWords(quantidade) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new WordGenerationError('A API de palavras não está configurada.', 503);
  }

  const client = new OpenAI({ apiKey });

  try {
    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      temperature: 0.8,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'Gere palavras úteis em inglês para estudantes brasileiros. Responda somente JSON no formato {"words":[{"word":"...","translation":"...","description":"...","useCase":"..."}]}. translation e description devem estar em português do Brasil. Cada useCase deve ser uma frase natural em inglês que contém a palavra word, aceitando apenas sufixos simples. Não repita palavras nem significados.',
        },
        {
          role: 'user',
          content: `Gere exatamente ${quantidade} palavras. A tradução deve ser curta; a explicação deve ser clara.`,
        },
      ],
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new WordGenerationError('A API de palavras retornou uma resposta vazia.');
    }

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      throw new WordGenerationError('A API de palavras retornou uma resposta inválida.');
    }

    return cleanWords(parsed.words, quantidade);
  } catch (error) {
    if (error instanceof WordGenerationError) {
      throw error;
    }

    if (error?.status === 429) {
      throw new WordGenerationError(
        'Muitos pedidos em pouco tempo. Aguarde um minuto e tente de novo.',
        429,
      );
    }

    throw new WordGenerationError(
      'Não foi possível gerar as palavras agora. Tente novamente em instantes.',
      error?.status >= 500 ? 503 : 502,
    );
  }
}
