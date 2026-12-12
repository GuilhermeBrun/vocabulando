import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { Word } from '../../data-access/words/word.types';
import { highlightWord } from '../../utils/text/text.utils';
import { SpeakButton } from '../speak-button';

// O que se anota no caderno de revisão sobre uma palavra, em letra de mão e pousado na pauta:
// "→ tradução", "= significado" e "ex.:" com a frase de exemplo e a palavra no marca-texto.
@Component({
  selector: 'app-word-notes',
  imports: [SpeakButton],
  templateUrl: './word-notes.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class WordNotes {
  readonly word = input.required<Word>();
  // Letra maior, para a ficha de estudo.
  readonly large = input(false);

  protected readonly exampleParts = computed(() =>
    highlightWord(this.word().useCase, this.word().word),
  );
  protected readonly noteSize = computed(() =>
    this.large() ? 'text-[1.5rem]' : 'text-[1.375rem]',
  );
}
