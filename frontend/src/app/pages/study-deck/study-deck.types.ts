import { Word } from '@shared/data-access';

export type StudyDirection = 'next' | 'previous';

/** A ficha na mesa, com a própria posição no monte. */
export interface StudyCard {
  readonly word: Word;
  readonly position: number;
  // Número da ficha com dois dígitos ("01").
  readonly label: string;
}
