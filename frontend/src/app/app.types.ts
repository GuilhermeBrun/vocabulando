import { LevelResult, Word, WordsError } from '@shared/data-access';
import { Level, MemoryCard } from '@shared/game';
import { MenuTab } from '@pages/home';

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
