import { DOCUMENT } from '@angular/common';
import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { Subscription } from 'rxjs';

import { GameSound } from './audio/game-sound';
import { BoardResult, GameBoard } from './game/game-board';
import { GameProgress, LevelResult } from './game/game-progress';
import { LevelSelect } from './game/level-select';
import { LevelSummary } from './game/level-summary';
import { LEVELS, Level, boardLayout } from './game/levels';
import { DECK_RANDOM, MemoryCard, createDeck, pickWords, starsFor } from './game/memory-deck';
import { describeWordsError } from './words/describe-words-error';
import { Word, WordsError } from './words/word.model';
import { WordsApi } from './words/words-api';

/** Depois desse tempo carregando, a tela avisa que a API pode estar acordando. */
export const SLOW_REQUEST_MS = 5_000;

type Screen =
  | { readonly name: 'menu' }
  | { readonly name: 'loading'; readonly level: Level }
  | { readonly name: 'error'; readonly level: Level; readonly error: WordsError }
  | {
      readonly name: 'playing';
      readonly level: Level;
      readonly words: readonly Word[];
      readonly deck: readonly MemoryCard[];
    }
  | {
      readonly name: 'finished';
      readonly level: Level;
      readonly words: readonly Word[];
      readonly result: LevelResult;
      readonly memoryErrors: number;
    };

const TOO_FEW_WORDS: WordsError = {
  kind: 'invalid-response',
  title: 'Poucas palavras para este nível',
  message: 'A API devolveu menos palavras do que o nível precisa. Tente de novo.',
};

@Component({
  selector: 'app-root',
  imports: [LevelSelect, GameBoard, LevelSummary],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly wordsApi = inject(WordsApi);
  private readonly random = inject(DECK_RANDOM);
  protected readonly progress = inject(GameProgress);
  protected readonly sound = inject(GameSound);
  private readonly document = inject(DOCUMENT);
  private readonly appRef = inject(ApplicationRef);

  protected readonly screen = signal<Screen>({ name: 'menu' });
  protected readonly isSlow = signal(false);
  protected readonly boardLayout = boardLayout;

  private readonly isLoading = computed(() => this.screen().name === 'loading');
  private request?: Subscription;

  constructor() {
    effect((onCleanup) => {
      if (!this.isLoading()) {
        this.isSlow.set(false);
        return;
      }
      const timer = setTimeout(() => this.isSlow.set(true), SLOW_REQUEST_MS);
      onCleanup(() => clearTimeout(timer));
    });

    inject(DestroyRef).onDestroy(() => this.request?.unsubscribe());
  }

  /** Pede à API as palavras do nível (uma por par) e monta o tabuleiro. */
  protected startLevel(level: Level): void {
    this.request?.unsubscribe();
    this.sound.preload();
    // Indo direto para outro nível, a animação de "nível liberado" na lista perde o sentido.
    this.progress.takeJustUnlocked();
    // Sem transição aqui: com o mock, o tabuleiro chega no mesmo instante e a transição vem nele.
    this.screen.set({ name: 'loading', level });

    this.request = this.wordsApi.fetchWords(level.pairs).subscribe({
      next: (batch) => {
        const words = pickWords(batch, level.pairs);
        this.go(
          words
            ? { name: 'playing', level, words, deck: createDeck(words, this.random) }
            : { name: 'error', level, error: TOO_FEW_WORDS },
        );
      },
      error: (error: unknown) =>
        this.go({ name: 'error', level, error: describeWordsError(error) }),
    });
  }

  protected finishLevel(level: Level, words: readonly Word[], board: BoardResult): void {
    const stars = starsFor(level.pairs, board.memoryErrors);
    const result = this.progress.saveResult(level.number, board.timeMs, board.moves, stars);
    this.sound.play(result.isRecord ? 'recorde' : 'nivel-concluido');
    this.go({ name: 'finished', level, words, result, memoryErrors: board.memoryErrors });
  }

  protected nextLevel(level: Level): void {
    const next = LEVELS.find((l) => l.number === level.number + 1);
    if (next) {
      this.startLevel(next);
    }
  }

  protected showMenu(): void {
    this.request?.unsubscribe();
    this.go({ name: 'menu' });
  }

  /**
   * Troca de tela com a View Transitions API, quando o navegador tem.
   * O `tick()` desenha a tela nova dentro da transição (o app não usa zone.js).
   */
  private go(next: Screen): void {
    if (typeof this.document.startViewTransition !== 'function') {
      this.screen.set(next);
      return;
    }
    this.document.startViewTransition(() => {
      this.screen.set(next);
      this.appRef.tick();
    });
  }

  protected skeletonCards(level: Level): number[] {
    return Array.from({ length: level.pairs * 2 }, (_, i) => i);
  }
}
