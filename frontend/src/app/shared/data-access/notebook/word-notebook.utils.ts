import { wordKey } from '../../utils/text/text.utils';
import { Word } from '../words/word.types';
import { isRecord, parseWordsResponse } from '../words/words-response.utils';
import { NotebookEntry } from './word-notebook.types';

/**
 * Valida o caderno lido do navegador. Uma entrada inválida é descartada sozinha, sem levar o
 * resto do caderno junto.
 * @param raw Valor guardado, ainda sem tipo.
 * @returns As entradas válidas, na ordem guardada.
 */
export function parseNotebook(raw: unknown): NotebookEntry[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.flatMap((item): NotebookEntry[] => {
    if (!isRecord(item)) {
      return [];
    }
    const word = toWord(item['word']);
    return word ? [{ word, mastered: item['mastered'] === true }] : [];
  });
}

/**
 * Junta as palavras de um nível ao caderno. As novas entram no topo; as que já existiam são
 * atualizadas sem perder a marcação de "dominada".
 * @param entries Caderno atual.
 * @param words Palavras estudadas no nível.
 * @returns O caderno atualizado.
 */
export function addToNotebook(
  entries: readonly NotebookEntry[],
  words: readonly Word[],
): NotebookEntry[] {
  const incoming = new Map(words.map((word) => [wordKey(word.word), word]));
  const known = new Set(entries.map((entry) => wordKey(entry.word.word)));
  const fresh = [...incoming.values()]
    .filter((word) => !known.has(wordKey(word.word)))
    .map((word) => ({ word, mastered: false }));
  const updated = entries.map((entry) => {
    const word = incoming.get(wordKey(entry.word.word));
    return word ? { ...entry, word } : entry;
  });
  return [...fresh, ...updated];
}

function toWord(value: unknown): Word | null {
  try {
    return parseWordsResponse([value])[0] ?? null;
  } catch {
    return null;
  }
}
