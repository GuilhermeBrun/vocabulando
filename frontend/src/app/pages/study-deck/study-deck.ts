import {
  AnimationCallbackEvent,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { Icon, SpeakButton, StepProgress, WordNotes } from '@shared/components';
import { Word } from '@shared/data-access';
import { PictogramPipe } from '@shared/pipes';

import { StudyCard, StudyDirection } from './study-deck.types';
import { isDeckKey, playOnce } from './study-deck.utils';

// Fichas de estudo: uma palavra por vez. Na frente, a palavra em inglês; no verso, tradução,
// explicação e frase de exemplo. Setas do teclado passam as fichas. A palavra só é falada no botão
// "Ouvir".
//
// As fichas passam como cartões de verdade: as que faltam ficam num monte embaixo da atual;
// avançando, a de cima sai para a esquerda e a próxima sobe do monte; voltando, a anterior volta
// da esquerda por cima e a atual desce para o monte.
@Component({
  selector: 'app-study-deck',
  imports: [Icon, PictogramPipe, SpeakButton, StepProgress, WordNotes],
  templateUrl: './study-deck.html',
  styleUrl: './study-deck.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown)': 'onKey($event)' },
})
export class StudyDeck {
  readonly words = input.required<readonly Word[]>();
  readonly heading = input.required<string>();
  // Texto do botão principal (ex.: "Começar o jogo").
  readonly doneLabel = input.required<string>();
  // Nome acessível do botão de fechar (ex.: "Sair do estudo").
  readonly closeLabel = input.required<string>();

  readonly done = output();
  readonly closed = output();

  protected readonly index = linkedSignal({ source: this.words, computation: () => 0 });
  // Para que lado a última passada foi (a primeira ficha aparece sem animação).
  private readonly direction = linkedSignal<readonly Word[], StudyDirection | null>({
    source: this.words,
    computation: () => null,
  });
  protected readonly flipped = linkedSignal({ source: this.index, computation: () => false });
  protected readonly isFirst = computed(() => this.index() === 0);
  protected readonly isLast = computed(() => this.index() === this.words().length - 1);
  // A chave do @for muda a cada palavra: a ficha anterior sai (e anima a saída) e uma nova entra.
  protected readonly onTable = computed<StudyCard[]>(() => {
    const position = this.index();
    return [
      {
        word: this.words()[position],
        position,
        label: String(position + 1).padStart(2, '0'),
      },
    ];
  });
  // Fichas do monte embaixo da atual (as próximas, no máximo duas aparecendo).
  protected readonly pile = computed(() => {
    const next = this.index() + 1;
    return Array.from({ length: Math.min(2, this.words().length - next) }, (_, i) => next + i);
  });

  protected flip(): void {
    this.flipped.update((up) => !up);
  }

  protected previous(): void {
    if (!this.isFirst()) {
      this.direction.set('previous');
      this.index.update((i) => i - 1);
    }
  }

  protected next(): void {
    if (!this.isLast()) {
      this.direction.set('next');
      this.index.update((i) => i + 1);
    }
  }

  protected finish(): void {
    this.done.emit();
  }

  protected exit(): void {
    this.closed.emit();
  }

  // Ficha chegando: sobe do monte (avançando) ou volta da esquerda (voltando).
  protected cardEnter(event: AnimationCallbackEvent): void {
    const direction = this.direction();
    if (!direction) {
      return;
    }
    const element = event.target;
    const name = direction === 'next' ? 'ficha-sobe' : 'ficha-volta';
    playOnce(element, name, () => element.classList.remove(name));
  }

  // Ficha saindo: vai para a esquerda (avançando) ou desce para o monte (voltando).
  protected cardLeave(event: AnimationCallbackEvent): void {
    const element = event.target;
    // Enquanto anima, a ficha que sai não conta para leitor de tela nem para o teclado.
    element.setAttribute('inert', '');
    const name = this.direction() === 'previous' ? 'ficha-desce' : 'ficha-sai';
    playOnce(element, name, event.animationComplete);
  }

  // Clique em qualquer parte da ficha vira; botões dentro dela fazem só o que dizem.
  protected flipFromCard(event: MouseEvent): void {
    if (!(event.target as Element).closest('button')) {
      this.flip();
    }
  }

  protected onKey(event: KeyboardEvent): void {
    if (!isDeckKey(event)) {
      return;
    }
    if (event.key === 'ArrowRight') {
      this.next();
    } else if (event.key === 'ArrowLeft') {
      this.previous();
    }
  }
}
