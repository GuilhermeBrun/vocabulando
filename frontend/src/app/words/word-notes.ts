import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';

import { Pronunciation } from '../audio/pronunciation';
import { highlightWord } from './highlight-word';
import { Word } from './word.model';

/**
 * O que se anota no caderno de revisão sobre uma palavra, em letra de mão e pousado na pauta:
 * "→ tradução", "= significado" e "ex.:" com a frase de exemplo e a palavra no marca-texto.
 */
@Component({
  selector: 'app-word-notes',
  templateUrl: './word-notes.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class WordNotes {
  readonly word = input.required<Word>();
  /** Letra maior, para a ficha de estudo. */
  readonly large = input(false);

  protected readonly pronunciation = inject(Pronunciation);
  protected readonly exampleParts = computed(() =>
    highlightWord(this.word().useCase, this.word().word),
  );
}
