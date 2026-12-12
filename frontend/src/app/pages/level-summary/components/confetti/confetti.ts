import { ChangeDetectionStrategy, Component } from '@angular/core';

import { CONFETTI } from './confetti.constants';

@Component({
  selector: 'app-confetti',
  template: `
    @for (piece of pieces; track $index) {
      <span
        class="absolute top-0 block animate-confetti opacity-0"
        [class]="piece.round ? 'size-2.5 rounded-full' : 'h-3 w-2 rounded-xs'"
        [style.left.%]="piece.left"
        [style.background-color]="piece.color"
        [style.animation-delay.ms]="piece.delayMs"
        [style.--drift]="piece.drift + 'px'"
      ></span>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'pointer-events-none fixed inset-0 z-10 overflow-hidden motion-reduce:hidden',
    'aria-hidden': 'true',
  },
})
export class Confetti {
  protected readonly pieces = CONFETTI;
}
