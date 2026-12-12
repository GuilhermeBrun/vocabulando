import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import { Pronunciation } from '../audio/pronunciation';
import { pictogramFor } from './word-icons';
import { WordNotes } from './word-notes';
import { Word } from './word.model';

/** Verbete do caderno de revisão: a palavra sublinhada à mão e as anotações embaixo. */
@Component({
  selector: 'app-word-card',
  templateUrl: './word-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WordNotes],
  host: { class: 'block' },
})
export class WordCard {
  readonly word = input.required<Word>();
  /** Número do verbete na lista (opcional). */
  readonly position = input<number>();
  /** Com valor, mostra o botão "Marcar como dominada" (usado no caderno). */
  readonly mastered = input<boolean>();

  readonly toggleMastered = output<void>();

  protected readonly pronunciation = inject(Pronunciation);
  protected readonly pictogram = computed(() => pictogramFor(this.word().word));
}
