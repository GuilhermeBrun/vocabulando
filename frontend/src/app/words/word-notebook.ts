import { Service, computed, signal } from '@angular/core';

import { isRecord, parseWordsResponse } from './parse-words-response';
import { Word } from './word.model';

export const NOTEBOOK_STORAGE_KEY = 'vocabulando:caderno:v1';

export interface NotebookEntry {
  readonly word: Word;
  /** O jogador marcou que já domina a palavra. */
  readonly mastered: boolean;
}

/**
 * Caderno de palavras: toda palavra que já apareceu para estudo, guardada no `localStorage`.
 * As mais recentes ficam no topo; a marcação de "dominada" é do jogador e nunca se perde.
 */
@Service()
export class WordNotebook {
  private readonly data = signal<readonly NotebookEntry[]>(load());

  readonly entries = this.data.asReadonly();
  readonly count = computed(() => this.data().length);
  readonly masteredCount = computed(() => this.data().filter((e) => e.mastered).length);

  /** Guarda as palavras de um nível. As novas entram no topo; as que já existiam são atualizadas. */
  add(words: readonly Word[]): void {
    const incoming = new Map(words.map((w) => [keyOf(w.word), w]));
    const current = this.data();
    const known = new Set(current.map((e) => keyOf(e.word.word)));
    const fresh = [...incoming.values()]
      .filter((w) => !known.has(keyOf(w.word)))
      .map((word) => ({ word, mastered: false }));
    const updated = current.map((e) => {
      const word = incoming.get(keyOf(e.word.word));
      return word ? { ...e, word } : e;
    });
    this.data.set([...fresh, ...updated]);
    save(this.data());
  }

  toggleMastered(word: string): void {
    const key = keyOf(word);
    this.data.update((entries) =>
      entries.map((e) => (keyOf(e.word.word) === key ? { ...e, mastered: !e.mastered } : e)),
    );
    save(this.data());
  }
}

function keyOf(word: string): string {
  return word.trim().toLowerCase();
}

function load(): NotebookEntry[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(NOTEBOOK_STORAGE_KEY) ?? '[]');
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
  } catch {
    return [];
  }
}

/** Uma entrada inválida é descartada sozinha, sem levar o resto do caderno junto. */
function toWord(value: unknown): Word | null {
  try {
    return parseWordsResponse([value])[0] ?? null;
  } catch {
    return null;
  }
}

function save(entries: readonly NotebookEntry[]): void {
  try {
    localStorage.setItem(NOTEBOOK_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Sem armazenamento (modo privado, cota cheia): o caderno vale só nesta aba.
  }
}
