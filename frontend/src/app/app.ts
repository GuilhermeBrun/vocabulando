import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { AppFooter, AppHeader } from '@core/layout';
import { PageTurn } from '@core/page-turn';
import { ErrorScreen } from '@pages/error-screen';
import { BoardResult, GameBoard } from '@pages/game-board';
import { Home, MenuTab } from '@pages/home';
import { LevelSummary } from '@pages/level-summary';
import { LoadingScreen } from '@pages/loading-screen';
import { QuickQuiz } from '@pages/quick-quiz';
import { StudyDeck } from '@pages/study-deck';
import { GameSound } from '@shared/audio';
import {
  GameProgress,
  WORDS_ERRORS,
  Word,
  WordNotebook,
  WordsApi,
  describeWordsError,
} from '@shared/data-access';
import { DECK_RANDOM, Level, createDeck, nextLevelOf, pickWords, starsFor } from '@shared/game';
import { Subscription } from 'rxjs';

import { SLOW_REQUEST_MS } from './app.constants';
import { FinishedScreen, Screen } from './app.types';
import { pageTurn } from './app.utils';

// Casca do app: cabeçalho, rodapé e o fluxo das telas
// (níveis/caderno → estudo → jogo → resultado → revisão/quiz).
@Component({
  selector: 'app-root',
  imports: [
    AppFooter,
    AppHeader,
    ErrorScreen,
    GameBoard,
    Home,
    LevelSummary,
    LoadingScreen,
    QuickQuiz,
    StudyDeck,
  ],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly wordsApi = inject(WordsApi);
  private readonly random = inject(DECK_RANDOM);
  private readonly sound = inject(GameSound);
  private readonly notebook = inject(WordNotebook);
  private readonly pageTurner = inject(PageTurn);
  protected readonly progress = inject(GameProgress);

  protected readonly screen = signal<Screen>({ name: 'menu', tab: 'levels' });
  protected readonly isSlow = signal(false);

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

  // Pede à API as palavras do nível (uma por par) e abre o estudo delas, antes do jogo.
  protected startLevel(level: Level): void {
    this.request?.unsubscribe();
    this.sound.preload();
    // Indo direto para outro nível, a animação de "nível liberado" na lista perde o sentido.
    this.progress.takeJustUnlocked();
    let answered = false;
    this.request = this.wordsApi.fetchWords(level.pairs).subscribe({
      next: (batch) => {
        answered = true;
        const words = pickWords(batch, level.pairs);
        if (!words) {
          this.go({ name: 'error', level, error: WORDS_ERRORS.tooFewWords });
          return;
        }
        this.notebook.add(words);
        this.go({ name: 'study', level, words });
      },
      error: (error: unknown) => {
        answered = true;
        this.go({ name: 'error', level, error: describeWordsError(error) });
      },
    });
    // Com o mock a resposta chega na hora e a folha vira direto da tela atual para o estudo.
    // Esperando a API, o "embaralhando" aparece sem transição e a folha vira quando ela responde.
    if (!answered) {
      this.screen.set({ name: 'loading', level });
    }
  }

  // Embaralha as cartas com as mesmas palavras que acabaram de ser estudadas.
  protected startGame(level: Level, words: readonly Word[]): void {
    this.go({ name: 'playing', level, words, deck: createDeck(words, this.random) });
  }

  protected finishLevel(level: Level, words: readonly Word[], board: BoardResult): void {
    const stars = starsFor(level.pairs, board.memoryErrors);
    const result = this.progress.saveResult(level.number, board.timeMs, board.moves, stars);
    this.sound.play(result.isRecord ? 'recorde' : 'nivel-concluido');
    this.go({
      name: 'finished',
      level,
      words,
      result,
      memoryErrors: board.memoryErrors,
      celebrate: true,
    });
  }

  protected review(from: FinishedScreen): void {
    this.go({ name: 'review', from });
  }

  protected quiz(from: FinishedScreen): void {
    this.go({ name: 'quiz', from });
  }

  protected backToResult(from: FinishedScreen): void {
    this.go({ ...from, celebrate: false });
  }

  protected nextLevel(level: Level): void {
    const next = nextLevelOf(level);
    if (next) {
      this.startLevel(next);
    }
  }

  protected showMenu(tab: MenuTab = 'levels'): void {
    this.request?.unsubscribe();
    this.go({ name: 'menu', tab });
  }

  private go(next: Screen): void {
    this.pageTurner.turn(pageTurn(this.screen(), next), () => this.screen.set(next));
  }
}
