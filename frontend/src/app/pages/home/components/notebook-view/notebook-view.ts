import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  output,
  signal,
} from '@angular/core';
import { Icon, WordCard } from '@shared/components';
import { WordNotebook } from '@shared/data-access';
import { OnLines } from '@shared/directives';

import { plural, searchNotebook } from './notebook-view.utils';

// Caderno de palavras: tudo o que já foi estudado, com busca e marcação de "dominada".
@Component({
  selector: 'app-notebook-view',
  imports: [Icon, OnLines, WordCard],
  templateUrl: './notebook-view.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotebookView {
  readonly showLevels = output();

  protected readonly notebook = inject(WordNotebook);
  protected readonly query = signal('');
  protected readonly results = computed(() =>
    searchNotebook(this.notebook.entries(), this.query()),
  );
  protected readonly summary = computed(() => {
    const count = this.notebook.count();
    const mastered = this.notebook.masteredCount();
    return `${count} ${plural(count, 'palavra', 'palavras')} · ${mastered} ${plural(mastered, 'dominada', 'dominadas')}`;
  });
  protected readonly resultsText = computed(() => {
    const count = this.results().length;
    return `${count} ${plural(count, 'palavra', 'palavras')}`;
  });

  protected search(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected chooseLevel(): void {
    this.showLevels.emit();
  }

  protected toggleMastered(word: string): void {
    this.notebook.toggleMastered(word);
  }
}
