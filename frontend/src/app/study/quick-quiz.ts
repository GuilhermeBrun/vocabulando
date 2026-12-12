import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';

import { GameSound } from '../audio/game-sound';
import { Pronunciation } from '../audio/pronunciation';
import { DECK_RANDOM, meaningOf } from '../game/memory-deck';
import { MOCK_WORDS } from '../words/mock-words';
import { Word } from '../words/word.model';
import { WordNotebook } from '../words/word-notebook';
import { QuizQuestion, buildQuiz, isCorrect } from './quiz';

/** Quiz rápido com as palavras do nível: uma pergunta por palavra, resposta na hora. */
@Component({
  selector: 'app-quick-quiz',
  templateUrl: './quick-quiz.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuickQuiz {
  readonly words = input.required<readonly Word[]>();
  readonly levelNumber = input.required<number>();

  readonly close = output<void>();

  private readonly random = inject(DECK_RANDOM);
  private readonly notebook = inject(WordNotebook);
  private readonly sound = inject(GameSound);
  private readonly pronunciation = inject(Pronunciation);

  /** Pedido de novo quiz: cada valor novo sorteia outra ordem e outras alternativas. */
  private readonly round = signal(0);
  protected readonly questions = linkedSignal({
    source: () => ({ words: this.words(), round: this.round() }),
    computation: ({ words }) =>
      buildQuiz(
        words,
        untracked(() => this.notebook.entries().map((e) => e.word)),
        this.random,
        MOCK_WORDS,
      ),
  });
  protected readonly index = linkedSignal({ source: this.questions, computation: () => 0 });
  protected readonly chosen = linkedSignal<number, string | null>({
    source: this.index,
    computation: () => null,
  });
  protected readonly score = linkedSignal({ source: this.questions, computation: () => 0 });

  protected readonly finished = computed(() => this.index() >= this.questions().length);
  protected readonly question = computed<QuizQuestion | undefined>(
    () => this.questions()[this.index()],
  );
  protected readonly answeredRight = computed(() => {
    const question = this.question();
    const chosen = this.chosen();
    return question && chosen !== null ? isCorrect(question, chosen) : null;
  });
  protected readonly meaningOf = meaningOf;
  protected readonly isCorrect = isCorrect;
  /** Letra de cada opção, como numa prova escrita. */
  protected readonly letters = ['a', 'b', 'c', 'd', 'e', 'f'] as const;

  private readonly nextButton = viewChild<ElementRef<HTMLButtonElement>>('proxima');

  constructor() {
    // Depois de responder, o foco vai para "Próxima pergunta" (as alternativas ficam desativadas).
    afterRenderEffect(() => {
      this.nextButton()?.nativeElement.focus();
    });
  }

  protected choose(option: string): void {
    const question = this.question();
    if (!question || this.chosen() !== null) {
      return;
    }
    this.chosen.set(option);
    const right = isCorrect(question, option);
    if (right) {
      this.score.update((s) => s + 1);
    }
    this.sound.play(right ? 'par' : 'erro');
    if (this.sound.enabled()) {
      this.pronunciation.speak(question.answer.word);
    }
  }

  protected next(): void {
    this.index.update((i) => i + 1);
  }

  protected restart(): void {
    this.round.update((r) => r + 1);
  }
}
