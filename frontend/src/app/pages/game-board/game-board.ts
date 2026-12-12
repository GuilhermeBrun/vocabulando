import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { GameSound, Pronunciation } from '@shared/audio';
import { pictogramFor } from '@shared/data-access';
import {
  LEVELS,
  Level,
  MemoryCard,
  MemoryGameState,
  boardLayout,
  cardStatus,
  elapsedMs,
  flipCard,
  hideMismatch,
  isMismatch,
  newGame,
} from '@shared/game';
import { DurationPipe } from '@shared/pipes';

import { GameCard, GameStats } from './components';
import {
  CLOCK_TICK_MS,
  GAME_TIMING,
  REVEAL_MS,
  STREAK_NOTICE_MS,
  STREAK_PITCH,
} from './game-board.constants';
import { BoardCard, BoardResult, StreakNotice } from './game-board.types';

@Component({
  selector: 'app-game-board',
  imports: [DurationPipe, GameCard, GameStats],
  templateUrl: './game-board.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameBoard {
  readonly level = input.required<Level>();
  readonly deck = input.required<readonly MemoryCard[]>();
  readonly bestMs = input<number>();

  readonly completed = output<BoardResult>();
  readonly quit = output();

  private readonly timing = inject(GAME_TIMING);
  private readonly sound = inject(GameSound);
  private readonly pronunciation = inject(Pronunciation);
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();

  protected readonly state = linkedSignal(() => newGame(this.deck()));
  private readonly now = signal(Date.now());

  protected readonly totalLevels = LEVELS.length;
  protected readonly layout = computed(() => boardLayout(this.deck().length));
  protected readonly elapsed = computed(() => elapsedMs(this.state(), this.now()));
  protected readonly cards = computed<BoardCard[]>(() => {
    const state = this.state();
    return state.cards.map((card) => ({ card, status: cardStatus(state, card) }));
  });
  protected readonly announcement = signal('');
  protected readonly streakNotice = signal<StreakNotice | null>(null);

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
      const interval = setInterval(() => this.now.set(Date.now()), CLOCK_TICK_MS);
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
      this.onMismatch(next);
    } else if (next.matchedPairs.length > before.matchedPairs.length) {
      this.onMatch(card, next, now);
    }
    if (next.finishedAt !== null) {
      this.onFinish(next, now);
    }
  }

  protected leave(): void {
    this.quit.emit();
  }

  private onMismatch(state: MemoryGameState): void {
    const pending = state.faceUp;
    this.announcement.set('Não formam par.');
    this.later(REVEAL_MS, () => this.sound.play('erro'));
    this.later(this.timing.mismatchMs, () => this.state.update((s) => hideMismatch(s, pending)));
  }

  private onMatch(card: MemoryCard, state: MemoryGameState, now: number): void {
    const word =
      state.cards.find((c) => c.pairId === card.pairId && c.kind === 'word')?.text ?? card.text;
    const streak = state.streak;
    const pitch = Math.min(1 + (streak - 1) * STREAK_PITCH.step, STREAK_PITCH.max);
    this.later(REVEAL_MS, () => this.sound.play('par', pitch));
    if (card.kind === 'meaning') {
      this.later(REVEAL_MS, () => this.sayAutomatically(word));
    }
    if (streak < 2) {
      this.announcement.set(`Par encontrado: ${word}.`);
      return;
    }
    this.announcement.set(`Par encontrado: ${word}. Sequência de ${streak}.`);
    this.streakNotice.set({ id: now, count: streak });
    this.later(STREAK_NOTICE_MS, () =>
      this.streakNotice.update((notice) => (notice?.id === now ? null : notice)),
    );
  }

  private onFinish(state: MemoryGameState, now: number): void {
    const result: BoardResult = {
      timeMs: elapsedMs(state, now),
      moves: state.moves,
      memoryErrors: state.memoryErrors,
    };
    this.announcement.set('Nível concluído!');
    this.later(this.timing.finishMs, () => this.completed.emit(result));
  }

  // Pronúncia automática segue o botão de som: som desligado, nada é falado.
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
