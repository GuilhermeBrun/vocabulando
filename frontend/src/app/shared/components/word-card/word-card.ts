import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Word } from '../../data-access/words/word.types';
import { PictogramPipe } from '../../pipes/pictogram/pictogram-pipe';
import { SpeakButton } from '../speak-button';
import { WordNotes } from '../word-notes';

// Verbete do caderno de revisão: a palavra sublinhada à mão e as anotações embaixo.
@Component({
  selector: 'app-word-card',
  imports: [PictogramPipe, SpeakButton, WordNotes],
  templateUrl: './word-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class WordCard {
  readonly word = input.required<Word>();
  // Número do verbete na lista (opcional).
  readonly position = input<number>();
  // Com valor, mostra o botão "Marcar como dominada" (usado no caderno).
  readonly mastered = input<boolean>();

  readonly toggleMastered = output();

  protected onToggleMastered(): void {
    this.toggleMastered.emit();
  }
}
