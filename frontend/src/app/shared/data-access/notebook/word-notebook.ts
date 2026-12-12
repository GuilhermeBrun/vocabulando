import { Service, computed, signal } from '@angular/core';

import { readJsonStorage, writeJsonStorage } from '../../utils/storage/storage.utils';
import { wordKey } from '../../utils/text/text.utils';
import { Word } from '../words/word.types';
import { NOTEBOOK_STORAGE_KEY } from './word-notebook.constants';
import { NotebookEntry } from './word-notebook.types';
import { addToNotebook, parseNotebook } from './word-notebook.utils';

/**
 * Caderno de palavras: toda palavra que já apareceu para estudo, guardada no `localStorage`.
 * As mais recentes ficam no topo; a marcação de "dominada" é do jogador e nunca se perde.
 */
@Service()
export class WordNotebook {
  private readonly data = signal<readonly NotebookEntry[]>(
    parseNotebook(readJsonStorage(NOTEBOOK_STORAGE_KEY)),
  );

  readonly entries = this.data.asReadonly();
  readonly count = computed(() => this.data().length);
  readonly masteredCount = computed(() => this.data().filter((entry) => entry.mastered).length);

  /**
   * Guarda as palavras de um nível.
   * @param words Palavras estudadas.
   */
  add(words: readonly Word[]): void {
    this.data.set(addToNotebook(this.data(), words));
    writeJsonStorage(NOTEBOOK_STORAGE_KEY, this.data());
  }

  /**
   * Marca ou desmarca a palavra como dominada.
   * @param word Palavra em inglês.
   */
  toggleMastered(word: string): void {
    const key = wordKey(word);
    this.data.update((entries) =>
      entries.map((entry) =>
        wordKey(entry.word.word) === key ? { ...entry, mastered: !entry.mastered } : entry,
      ),
    );
    writeJsonStorage(NOTEBOOK_STORAGE_KEY, this.data());
  }
}
