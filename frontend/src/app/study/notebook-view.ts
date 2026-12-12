import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  output,
  signal,
} from '@angular/core';

import { OnLines } from '../on-lines';
import { WordCard } from '../words/word-card';
import { WordNotebook } from '../words/word-notebook';

/** Caderno de palavras: tudo o que já foi estudado, com busca e marcação de "dominada". */
@Component({
  selector: 'app-notebook-view',
  imports: [OnLines, WordCard],
  templateUrl: './notebook-view.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotebookView {
  readonly showLevels = output<void>();

  protected readonly notebook = inject(WordNotebook);
  protected readonly query = signal('');

  protected readonly results = computed(() => {
    const query = normalize(this.query());
    const entries = this.notebook.entries();
    if (!query) {
      return entries;
    }
    return entries.filter(({ word }) =>
      [word.word, word.translation ?? '', word.description].some((text) =>
        normalize(text).includes(query),
      ),
    );
  });

  protected search(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }
}

/** Busca sem diferenciar maiúsculas nem acentos ("cafe" acha "café"). */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}
