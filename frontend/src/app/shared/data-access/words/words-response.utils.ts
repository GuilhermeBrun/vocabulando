import { Word } from './word.types';

/** A resposta de `GET /ask` não trouxe uma lista de palavras utilizável. */
export class InvalidWordsResponseError extends Error {
  override readonly name = 'InvalidWordsResponseError';
}

/**
 * Valida a resposta de `GET /ask` e devolve só as palavras completas.
 * A resposta é um array direto (ver `backend/mock/ask.json`). Itens sem `word`, `description`
 * ou `useCase` são descartados; `translation` é opcional.
 * @param body Corpo da resposta, ainda sem tipo.
 * @returns As palavras válidas, sem espaços nas pontas.
 */
export function parseWordsResponse(body: unknown): Word[] {
  if (!Array.isArray(body)) {
    throw new InvalidWordsResponseError('A resposta da API não é uma lista de palavras.');
  }

  const words = body.flatMap(toWord);
  if (body.length > 0 && words.length === 0) {
    throw new InvalidWordsResponseError('Nenhum item da resposta tem word, description e useCase.');
  }
  return words;
}

/**
 * Confere se um valor é um objeto simples (não nulo e não array).
 * @param value Valor ainda sem tipo.
 * @returns `true` quando dá para ler campos do valor.
 */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toWord(item: unknown): Word[] {
  if (!isRecord(item)) {
    return [];
  }
  const word = trimmed(item['word']);
  const description = trimmed(item['description']);
  const useCase = trimmed(item['useCase']);
  if (!word || !description || !useCase) {
    return [];
  }
  const translation = trimmed(item['translation']);
  return [
    translation ? { word, translation, description, useCase } : { word, description, useCase },
  ];
}

function trimmed(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}
