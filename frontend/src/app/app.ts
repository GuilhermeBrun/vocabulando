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
import { RULE_HEIGHT_PX } from './on-lines';
import { NotebookView } from './study/notebook-view';
import { QuickQuiz } from './study/quick-quiz';
import { StudyDeck } from './study/study-deck';
import { ColorTheme } from './theme/color-theme';
import { describeWordsError } from './words/describe-words-error';
import { Word, WordsError } from './words/word.model';
import { WordNotebook } from './words/word-notebook';
import { WordsApi } from './words/words-api';

/** Depois desse tempo carregando, a tela avisa que a API pode estar acordando. */
export const SLOW_REQUEST_MS = 5_000;

export type MenuTab = 'levels' | 'notebook';

export interface FinishedScreen {
  readonly name: 'finished';
  readonly level: Level;
  readonly words: readonly Word[];
  readonly result: LevelResult;
  readonly memoryErrors: number;
  /** Na primeira vez comemora (confete, carimbo); na volta do estudo, não. */
  readonly celebrate: boolean;
}

export type Screen =
  | { readonly name: 'menu'; readonly tab: MenuTab }
  | { readonly name: 'loading'; readonly level: Level }
  | { readonly name: 'error'; readonly level: Level; readonly error: WordsError }
  /** Estudo das palavras do nível, antes de jogar. */
  | { readonly name: 'study'; readonly level: Level; readonly words: readonly Word[] }
  | {
      readonly name: 'playing';
      readonly level: Level;
      readonly words: readonly Word[];
      readonly deck: readonly MemoryCard[];
    }
  | FinishedScreen
  /** Continuar estudando depois do nível: rever as fichas ou fazer o quiz. */
  | { readonly name: 'review'; readonly from: FinishedScreen }
  | { readonly name: 'quiz'; readonly from: FinishedScreen };

/** Para que lado a folha do caderno vira na troca de tela (ver styles.css). */
type PageTurn = 'forward' | 'back';

/**
 * Avançar vira a folha para a esquerda (nível → estudo → jogo → resultado → revisão);
 * voltar traz a folha anterior de volta (para os níveis ou da revisão para o resultado).
 * Entre as abas, Caderno fica depois de Níveis.
 */
export function pageTurn(from: Screen, to: Screen): PageTurn {
  if (to.name === 'menu') {
    return from.name === 'menu' && from.tab === 'levels' && to.tab === 'notebook'
      ? 'forward'
      : 'back';
  }
  if (to.name === 'finished' && (from.name === 'review' || from.name === 'quiz')) {
    return 'back';
  }
  return 'forward';
}

const TOO_FEW_WORDS: WordsError = {
  kind: 'invalid-response',
  title: 'Poucas palavras para este nível',
  message: 'A API devolveu menos palavras do que o nível precisa. Tente de novo.',
};

@Component({
  selector: 'app-root',
  imports: [LevelSelect, GameBoard, LevelSummary, StudyDeck, QuickQuiz, NotebookView],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly wordsApi = inject(WordsApi);
  private readonly random = inject(DECK_RANDOM);
  protected readonly progress = inject(GameProgress);
  protected readonly sound = inject(GameSound);
  protected readonly theme = inject(ColorTheme);
  protected readonly notebook = inject(WordNotebook);
  private readonly document = inject(DOCUMENT);
  private readonly appRef = inject(ApplicationRef);

  protected readonly screen = signal<Screen>({ name: 'menu', tab: 'levels' });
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

  /** Pede à API as palavras do nível (uma por par) e abre o estudo delas, antes do jogo. */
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
          this.go({ name: 'error', level, error: TOO_FEW_WORDS });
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

  /** Embaralha as cartas com as mesmas palavras que acabaram de ser estudadas. */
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
    const next = LEVELS.find((l) => l.number === level.number + 1);
    if (next) {
      this.startLevel(next);
    }
  }

  protected showMenu(tab: MenuTab = 'levels'): void {
    this.request?.unsubscribe();
    this.go({ name: 'menu', tab });
  }

  /**
   * Troca de tela virando a página do caderno (View Transitions API), quando o navegador tem.
   * O lado da virada vai em `data-turn` no <html>, e `--pauta-y` põe a pauta do verso na altura
   * das linhas da página rolada; o `tick()` desenha a tela nova dentro da transição (o app não usa
   * zone.js).
   */
  private go(next: Screen): void {
    if (typeof this.document.startViewTransition !== 'function') {
      this.screen.set(next);
      return;
    }
    const root = this.document.documentElement;
    root.dataset['turn'] = pageTurn(this.screen(), next);
    const scrollY = this.document.defaultView?.scrollY ?? 0;
    root.style.setProperty('--pauta-y', `${-(scrollY % RULE_HEIGHT_PX)}px`);
    const transition = this.document.startViewTransition(() => {
      this.screen.set(next);
      this.appRef.tick();
    });
    // Se o navegador pular a animação (ex.: a tela girou no meio), a troca de tela já aconteceu.
    transition.ready.catch(() => undefined);
  }

  protected skeletonCards(level: Level): number[] {
    return Array.from({ length: level.pairs * 2 }, (_, i) => i);
  }
}
