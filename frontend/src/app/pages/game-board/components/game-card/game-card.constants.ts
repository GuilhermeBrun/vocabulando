import { CardStatus } from '@shared/game';

import { CardFaceStyle, Spark } from './game-card.types';

const PAPER: CardFaceStyle = {
  face: 'ruled border-rule bg-card shadow-[0_3px_0_var(--color-rule-strong)]',
  header: 'border-margin-500 bg-card',
};

/** Cores da frente da carta: verde no par certo, vermelho no par errado, papel nas outras. */
export const CARD_FACE_STYLES: Readonly<Record<CardStatus, CardFaceStyle>> = {
  down: PAPER,
  up: PAPER,
  matched: {
    face: 'border-leaf-600 bg-leaf-50 shadow-[0_3px_0_var(--color-leaf-700)]',
    header: 'border-leaf-600',
  },
  wrong: {
    face: 'border-margin-500 bg-margin-50 shadow-[0_3px_0_var(--color-margin-700)]',
    header: 'border-margin-500',
  },
};

/** Direções das faíscas do par certo (em px, a partir do centro da carta). */
export const SPARKS: readonly Spark[] = [
  { x: 0, y: -70 },
  { x: 60, y: -38 },
  { x: 62, y: 36 },
  { x: 0, y: 72 },
  { x: -62, y: 36 },
  { x: -60, y: -38 },
];
