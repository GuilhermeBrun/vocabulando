import { BoardLayout, Level } from './levels.types';

/** Cada nível tem 2 cartas por par: 4, 6, 8 e 10 cartas. */
export const LEVELS: readonly Level[] = [
  { number: 1, pairs: 2 },
  { number: 2, pairs: 3 },
  { number: 3, pairs: 4 },
  { number: 4, pairs: 5 },
];

/** Estrelas possíveis em cada nível (de 1 a 3). */
export const MAX_STARS = 3;

/**
 * As larguras foram escolhidas para as cartas terem quase o mesmo tamanho (~150px) em todos os
 * níveis no desktop. No celular, a partir de 6 cartas a grade usa 3 colunas para caber na tela.
 */
export const BOARD_LAYOUTS: Readonly<Record<number, BoardLayout>> = {
  4: { columns: 'grid-cols-2 sm:grid-cols-4', width: 'max-w-2xl' },
  6: { columns: 'grid-cols-3', width: 'max-w-lg' },
  8: { columns: 'grid-cols-3 sm:grid-cols-4', width: 'max-w-2xl' },
  10: { columns: 'grid-cols-3 sm:grid-cols-5', width: 'max-w-3xl' },
};
