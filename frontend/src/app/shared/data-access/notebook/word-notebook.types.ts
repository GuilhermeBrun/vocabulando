import { Word } from '../words/word.types';

export interface NotebookEntry {
  readonly word: Word;
  /** O jogador marcou que já domina a palavra. */
  readonly mastered: boolean;
}
