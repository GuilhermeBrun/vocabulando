import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';

import { Pronunciation } from '../audio/pronunciation';
import { highlightWord } from './highlight-word';
import { pictogramFor } from './word-icons';
import { Word } from './word.model';

@Component({
  selector: 'app-word-card',
  templateUrl: './word-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class WordCard {
  readonly word = input.required<Word>();
  readonly position = input.required<number>();

  protected readonly pronunciation = inject(Pronunciation);
  protected readonly pictogram = computed(() => pictogramFor(this.word().word));
  protected readonly number = computed(() => String(this.position()).padStart(2, '0'));
  protected readonly exampleParts = computed(() =>
    highlightWord(this.word().useCase, this.word().word),
  );
}
