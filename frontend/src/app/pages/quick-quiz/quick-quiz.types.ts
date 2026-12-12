import { Word } from '@shared/data-access';
import { TextPart } from '@shared/utils';

/**
 * Pergunta do quiz rápido. Duas formas, alternadas:
 * - `meaning`: mostra o significado e pede a palavra em inglês;
 * - `sentence`: mostra a frase de exemplo com uma lacuna no lugar da palavra.
 */
export type QuizQuestion =
  | {
      readonly kind: 'meaning';
      readonly answer: Word;
      readonly meaning: string;
      readonly options: readonly string[];
    }
  | {
      readonly kind: 'sentence';
      readonly answer: Word;
      /** Frase em trechos; os trechos com `match` viram a lacuna. */
      readonly sentence: readonly TextPart[];
      readonly options: readonly string[];
    };

/** Situação de uma alternativa depois da resposta. */
export type OptionState = 'open' | 'right' | 'wrong' | 'other';

export interface QuizOption {
  readonly text: string;
  readonly letter: string;
  readonly state: OptionState;
}
