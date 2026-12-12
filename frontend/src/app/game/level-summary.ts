import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  linkedSignal,
  output,
} from '@angular/core';

import { OnLines } from '../on-lines';
import { WordCard } from '../words/word-card';
import { Word } from '../words/word.model';
import { formatDuration } from './format-duration';
import { LevelResult } from './game-progress';
import { LEVELS, Level } from './levels';

const CONFETTI_COLORS = ['#2f5bd3', '#ffd84d', '#d64545', '#2e8b57', '#9fb4ea'];

interface ConfettiPiece {
  readonly left: number;
  readonly delayMs: number;
  readonly drift: number;
  readonly color: string;
  readonly round: boolean;
}

const CONFETTI: readonly ConfettiPiece[] = Array.from({ length: 20 }, (_, i) => ({
  left: (i * 47 + 5) % 100,
  delayMs: (i * 113) % 900,
  drift: ((i * 53) % 120) - 60,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  round: i % 3 === 0,
}));

/** Duração do tempo "contando" até o valor final na tela de resultado. */
const COUNT_UP_MS = 700;

/** Com movimento reduzido (ou sem as APIs, como nos testes), o tempo aparece direto. */
function canAnimate(): boolean {
  return (
    typeof requestAnimationFrame === 'function' &&
    typeof matchMedia === 'function' &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

@Component({
  selector: 'app-level-summary',
  imports: [OnLines, WordCard],
  templateUrl: './level-summary.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LevelSummary {
  readonly level = input.required<Level>();
  readonly result = input.required<LevelResult>();
  readonly words = input.required<readonly Word[]>();
  /** Pares errados com uma carta que já tinha sido vista; é o que tira estrelas. */
  readonly memoryErrors = input.required<number>();
  /** Comemoração (confete, carimbo, tempo contando). Fica desligada na volta do estudo. */
  readonly celebrate = input(true);

  readonly next = output<void>();
  readonly retry = output<void>();
  readonly menu = output<void>();
  /** Continuar estudando: rever as fichas do nível ou fazer o quiz. */
  readonly review = output<void>();
  readonly quiz = output<void>();

  protected readonly formatDuration = formatDuration;
  protected readonly isLastLevel = computed(() => this.level().number === LEVELS.length);
  /** Confetes da comemoração de recorde: posições fixas para não depender de sorteio. */
  protected readonly confetti = CONFETTI;
  protected readonly bestMs = computed(() => {
    const { isRecord, timeMs, previousBestMs } = this.result();
    return isRecord ? timeMs : (previousBestMs ?? timeMs);
  });
  protected readonly starSlots = [1, 2, 3] as const;
  protected readonly errorsText = computed(() => {
    const errors = this.memoryErrors();
    if (errors === 0) {
      return 'Nenhum erro com carta já vista';
    }
    return errors === 1 ? '1 erro com carta já vista' : `${errors} erros com cartas já vistas`;
  });

  /** Tempo exibido: começa no valor final e, se houver animação, conta de 0 até ele. */
  protected readonly displayedMs = linkedSignal(() => this.result().timeMs);

  constructor() {
    effect((onCleanup) => {
      const target = this.result().timeMs;
      if (!this.celebrate() || !canAnimate()) {
        return;
      }
      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.min((now - start) / COUNT_UP_MS, 1);
        const eased = 1 - (1 - progress) ** 3;
        this.displayedMs.set(progress < 1 ? Math.round(target * eased) : target);
        if (progress < 1) {
          frame = requestAnimationFrame(step);
        }
      };
      this.displayedMs.set(0);
      let frame = requestAnimationFrame(step);
      onCleanup(() => cancelAnimationFrame(frame));
    });
  }
}
