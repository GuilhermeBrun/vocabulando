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
import { GameSound, Pronunciation } from '@shared/audio';
import { Icon, StepProgress } from '@shared/components';
import { MOCK_WORDS, Word, WordNotebook } from '@shared/data-access';
import { DECK_RANDOM, meaningOf } from '@shared/game';

import { OPTION_LETTERS, OPTION_STYLES } from './quick-quiz.constants';
import { QuizOption, QuizQuestion } from './quick-quiz.types';
import { buildQuiz, isCorrect, optionState } from './quick-quiz.utils';

// Quiz rápido com as palavras do nível: uma pergunta por palavra, resposta na hora.
@Component({
  selector: 'app-quick-quiz',
  imports: [Icon, StepProgress],
  templateUrl: './quick-quiz.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuickQuiz {
  readonly words = input.required<readonly Word[]>();
  readonly levelNumber = input.required<number>();

  readonly closed = output();

  private readonly random = inject(DECK_RANDOM);
  private readonly notebook = inject(WordNotebook);
  private readonly sound = inject(GameSound);
  private readonly pronunciation = inject(Pronunciation);

  // Pedido de novo quiz: cada valor novo sorteia outra ordem e outras alternativas.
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

  protected readonly question = computed<QuizQuestion | undefined>(
    () => this.questions()[this.index()],
  );
  protected readonly answered = computed(() => this.chosen() !== null);
  protected readonly answeredCount = computed(() => this.index() + (this.answered() ? 1 : 0));
  protected readonly answerMeaning = computed(() => {
    const question = this.question();
    return question ? meaningOf(question.answer) : '';
  });
  protected readonly answeredRight = computed(() => {
    const question = this.question();
    const chosen = this.chosen();
    return question && chosen !== null ? isCorrect(question, chosen) : null;
  });
  protected readonly options = computed<QuizOption[]>(() => {
    const question = this.question();
    if (!question) {
      return [];
    }
    const chosen = this.chosen();
    return question.options.map((text, i) => ({
      text,
      letter: OPTION_LETTERS[i],
      state: optionState(question, text, chosen),
    }));
  });
  protected readonly optionStyles = OPTION_STYLES;
  protected readonly isLastQuestion = computed(() => this.index() + 1 === this.questions().length);
  protected readonly allRight = computed(() => this.score() === this.questions().length);

  private readonly nextButton = viewChild<ElementRef<HTMLButtonElement>>('proxima');

  constructor() {
    // Depois de responder, o foco vai para "Próxima pergunta" (as alternativas ficam desativadas).
    afterRenderEffect(() => {
      this.nextButton()?.nativeElement.focus();
    });
  }

  protected choose(option: string): void {
    const question = this.question();
    if (!question || this.answered()) {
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

  protected exit(): void {
    this.closed.emit();
  }
}
