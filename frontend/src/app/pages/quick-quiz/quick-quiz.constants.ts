import { OptionState } from './quick-quiz.types';

/** Quantas alternativas cada pergunta tem, no máximo. */
export const OPTION_COUNT = 4;

/** Letra de cada alternativa, como numa prova escrita. */
export const OPTION_LETTERS = ['a', 'b', 'c', 'd'] as const;

export const OPTION_STYLES: Readonly<Record<OptionState, string>> = {
  open: 'text-ink',
  right: 'text-leaf-700 [--pen-color:var(--color-leaf-600)] motion-safe:animate-correct',
  wrong: 'text-margin-700 motion-safe:animate-shake',
  other: 'text-muted opacity-60',
};
