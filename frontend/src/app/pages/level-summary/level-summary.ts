import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { StarRating, WordCard } from '@shared/components';
import { LevelResult, Word } from '@shared/data-access';
import { OnLines } from '@shared/directives';
import { LEVELS, Level } from '@shared/game';
import { DurationPipe } from '@shared/pipes';

import { Confetti } from './components';
import { COUNT_UP_MS } from './level-summary.constants';
import { canAnimate, easeOutCubic, memoryErrorsText } from './level-summary.utils';

@Component({
  selector: 'app-level-summary',
  imports: [Confetti, DurationPipe, OnLines, StarRating, WordCard],
  templateUrl: './level-summary.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LevelSummary {
  readonly level = input.required<Level>();
  readonly result = input.required<LevelResult>();
  readonly words = input.required<readonly Word[]>();
  // Pares errados com uma carta que já tinha sido vista; é o que tira estrelas.
  readonly memoryErrors = input.required<number>();
  // Comemoração (confete, carimbo, tempo contando). Fica desligada na volta do estudo.
  readonly celebrate = input(true);

  readonly next = output();
  readonly retry = output();
  readonly menu = output();
  // Continuar estudando: rever as fichas do nível ou fazer o quiz.
  readonly review = output();
  readonly quiz = output();

  protected readonly isLastLevel = computed(() => this.level().number === LEVELS.length);
  protected readonly bestMs = computed(() => {
    const { isRecord, timeMs, previousBestMs } = this.result();
    return isRecord ? timeMs : (previousBestMs ?? timeMs);
  });
  protected readonly errorsText = computed(() => memoryErrorsText(this.memoryErrors()));
  // Tempo exibido: começa no valor final e, se houver animação, conta de 0 até ele.
  protected readonly displayedMs = linkedSignal(() => this.result().timeMs);

  constructor() {
    effect((onCleanup) => {
      const target = this.result().timeMs;
      if (!this.celebrate() || !canAnimate()) {
        return;
      }
      const start = performance.now();
      const step = (now: number): void => {
        const progress = Math.min((now - start) / COUNT_UP_MS, 1);
        this.displayedMs.set(progress < 1 ? Math.round(target * easeOutCubic(progress)) : target);
        if (progress < 1) {
          frame = requestAnimationFrame(step);
        }
      };
      this.displayedMs.set(0);
      let frame = requestAnimationFrame(step);
      onCleanup(() => cancelAnimationFrame(frame));
    });
  }

  protected playAgainOrNext(): void {
    if (this.isLastLevel()) {
      this.retry.emit();
    } else {
      this.next.emit();
    }
  }

  protected playAgain(): void {
    this.retry.emit();
  }

  protected showLevels(): void {
    this.menu.emit();
  }

  protected reviewCards(): void {
    this.review.emit();
  }

  protected takeQuiz(): void {
    this.quiz.emit();
  }
}
