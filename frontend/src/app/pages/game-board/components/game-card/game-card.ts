import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Icon } from '@shared/components';
import { CardStatus, MemoryCard } from '@shared/game';
import { PictogramPipe } from '@shared/pipes';

import { CARD_FACE_STYLES, SPARKS } from './game-card.constants';
import { cardLabel, cardTextSize } from './game-card.utils';

// Uma carta do jogo: verso com "Aa"; frente como ficha, com a palavra ou o significado.
@Component({
  selector: 'app-game-card',
  imports: [Icon, PictogramPipe],
  templateUrl: './game-card.html',
  styleUrl: './game-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class GameCard {
  readonly card = input.required<MemoryCard>();
  readonly status = input.required<CardStatus>();
  // Posição na mesa, a partir de 0.
  readonly index = input.required<number>();

  readonly flip = output();

  protected readonly sparks = SPARKS;
  protected readonly faceUp = computed(() => this.status() !== 'down');
  protected readonly isWord = computed(() => this.card().kind === 'word');
  protected readonly faceStyle = computed(() => CARD_FACE_STYLES[this.status()]);
  protected readonly label = computed(() =>
    cardLabel(this.card(), this.status(), this.index() + 1),
  );
  protected readonly textClass = computed(
    () => `${cardTextSize(this.card().text)} ${this.isWord() ? 'text-pen-600' : 'text-ink'}`,
  );

  protected onFlip(): void {
    this.flip.emit();
  }
}
