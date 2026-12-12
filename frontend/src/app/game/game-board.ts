import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  InjectionToken,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';

import { GameSound } from '../audio/game-sound';
import { Pronunciation } from '../audio/pronunciation';
import { pictogramFor } from '../words/word-icons';
import { formatDuration } from './format-duration';
import { LEVELS, Level, boardLayout } from './levels';
import { MemoryCard, elapsedMs, flipCard, hideMismatch, isMismatch, newGame } from './memory-deck';

export interface GameTiming {
  /** Quanto tempo um par errado fica aberto antes de fechar sozinho. */
  readonly mismatchMs: number;
  /** Pausa depois do último par, para o jogador ver o tabuleiro completo. */
  readonly finishMs: number;
}

export const GAME_TIMING = new InjectionToken<GameTiming>('GAME_TIMING', {
  factory: () => ({ mismatchMs: 900, finishMs: 700 }),
});

export interface BoardResult {
  readonly timeMs: number;
  readonly moves: number;
  readonly memoryErrors: number;
}

/** Espera do som de acerto/erro: toca quando a carta já está de frente, sem entregar o resultado. */
const REVEAL_MS = 220;
/** Quanto tempo o aviso de sequência fica na tela. */
const STREAK_NOTICE_MS = 1_300;

/** Direções das faíscas do par certo (em px, a partir do centro da carta). */
const SPARKS = [
  { x: 0, y: -70 },
  { x: 60, y: -38 },
  { x: 62, y: 36 },
  { x: 0, y: 72 },
  { x: -62, y: 36 },
  { x: -60, y: -38 },
];

@Component({
  selector: 'app-game-board',
  templateUrl: './game-board.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameBoard {
  readonly level = input.required<Level>();
  readonly deck = input.required<readonly MemoryCard[]>();
  readonly bestMs = input<number>();

  readonly completed = output<BoardResult>();
  readonly quit = output<void>();

  private readonly timing = inject(GAME_TIMING);
  private readonly sound = inject(GameSound);
  private readonly pronunciation = inject(Pronunciation);
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();

  protected readonly state = linkedSignal(() => newGame(this.deck()));
  private readonly now = signal(Date.now());

  protected readonly totalLevels = LEVELS.length;
  protected readonly formatDuration = formatDuration;
  protected readonly layout = computed(() => boardLayout(this.deck().length));
  protected readonly elapsed = computed(() => elapsedMs(this.state(), this.now()));
  protected readonly mismatch = computed(() => isMismatch(this.state()));
  protected readonly announcement = signal('');
  protected readonly sparks = SPARKS;
  protected readonly pictogramFor = pictogramFor;
  /** Aviso "Sequência ×N"; o `id` muda a cada aviso para a animação recomeçar. */
  protected readonly streakNotice = signal<{ readonly id: number; readonly count: number } | null>(
    null,
  );
  /** Largura da barra de progresso dos pares, em %. */
  protected readonly progressPercent = computed(
    () => (this.state().matchedPairs.length / this.level().pairs) * 100,
  );

  private readonly running = computed(() => {
    const { startedAt, finishedAt } = this.state();
    return startedAt !== null && finishedAt === null;
  });

  constructor() {
    // Cronômetro: atualiza a tela a cada décimo de segundo enquanto o nível está em andamento.
    effect((onCleanup) => {
      if (!this.running()) {
        return;
      }
      const interval = setInterval(() => this.now.set(Date.now()), 100);
      onCleanup(() => clearInterval(interval));
    });

    // Carrega os pictogramas antes de as cartas virarem, para a imagem não aparecer atrasada.
    effect(() => {
      for (const card of this.deck()) {
        const src = card.kind === 'word' ? pictogramFor(card.text) : null;
        if (src && typeof Image !== 'undefined') {
          new Image().src = src;
        }
      }
    });

    inject(DestroyRef).onDestroy(() => this.timers.forEach(clearTimeout));
  }

  protected isFaceUp(card: MemoryCard): boolean {
    return this.state().faceUp.includes(card.id) || this.isMatched(card);
  }

  protected isMatched(card: MemoryCard): boolean {
    return this.state().matchedPairs.includes(card.pairId);
  }

  protected isWrong(card: MemoryCard): boolean {
    return this.mismatch() && this.state().faceUp.includes(card.id);
  }

  /** Estado visual da carta (vira atributo `data-state` para as animações). */
  protected cardState(card: MemoryCard): 'down' | 'up' | 'matched' | 'wrong' {
    if (this.isMatched(card)) {
      return 'matched';
    }
    if (this.isWrong(card)) {
      return 'wrong';
    }
    return this.isFaceUp(card) ? 'up' : 'down';
  }

  /**
   * Tamanho do texto da carta pela largura da própria carta (container query).
   * Palavra e tradução curta aparecem grandes; explicação longa usa letra menor.
   */
  protected textSize(card: MemoryCard): string {
    if (card.text.length <= 11) {
      return 'text-sm font-extrabold @min-[8rem]:text-lg @min-[10rem]:text-xl';
    }
    if (card.text.length <= 30) {
      return 'text-sm font-extrabold @min-[10rem]:text-lg';
    }
    return card.text.length > 70
      ? 'text-[0.6875rem] font-semibold @min-[10rem]:text-xs'
      : 'text-xs font-semibold @min-[10rem]:text-sm';
  }

  protected cardLabel(card: MemoryCard, position: number): string {
    const prefix = `Carta ${position}`;
    if (!this.isFaceUp(card)) {
      return `${prefix}, virada para baixo`;
    }
    const kind = card.kind === 'word' ? 'inglês' : 'português';
    const suffix = this.isMatched(card) ? ', par encontrado' : '';
    return `${prefix}, ${kind}: ${card.text}${suffix}`;
  }

  protected flip(card: MemoryCard): void {
    const now = Date.now();
    const before = this.state();
    const next = flipCard(before, card.id, now);
    if (next === before) {
      return;
    }
    this.now.set(now);
    this.state.set(next);
    this.sound.play('virar');
    if (card.kind === 'word') {
      this.sayAutomatically(card.text);
    }

    if (isMismatch(next)) {
      const pending = next.faceUp;
      this.announcement.set('Não formam par.');
      this.later(REVEAL_MS, () => this.sound.play('erro'));
      this.later(this.timing.mismatchMs, () => this.state.update((s) => hideMismatch(s, pending)));
      return;
    }

    if (next.matchedPairs.length > before.matchedPairs.length) {
      const word = next.cards.find((c) => c.pairId === card.pairId && c.kind === 'word')!;
      const streak = next.streak;
      // O tom do acerto sobe a cada par seguido (até um limite).
      this.later(REVEAL_MS, () => this.sound.play('par', Math.min(1 + (streak - 1) * 0.08, 1.4)));
      if (card.kind === 'meaning') {
        this.later(REVEAL_MS, () => this.sayAutomatically(word.text));
      }
      if (streak >= 2) {
        this.streakNotice.set({ id: now, count: streak });
        this.later(STREAK_NOTICE_MS, () =>
          this.streakNotice.update((n) => (n?.id === now ? null : n)),
        );
      }
      this.announcement.set(
        `Par encontrado: ${word.text}.${streak >= 2 ? ` Sequência de ${streak}.` : ''}`,
      );
    }

    if (next.finishedAt !== null) {
      const result = {
        timeMs: elapsedMs(next, now),
        moves: next.moves,
        memoryErrors: next.memoryErrors,
      };
      this.announcement.set('Nível concluído!');
      this.later(this.timing.finishMs, () => this.completed.emit(result));
    }
  }

  /** Pronúncia automática segue o botão de som: som desligado, nada é falado. */
  private sayAutomatically(text: string): void {
    if (this.sound.enabled()) {
      this.pronunciation.speak(text);
    }
  }

  private later(ms: number, action: () => void): void {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      action();
    }, ms);
    this.timers.add(timer);
  }
}
