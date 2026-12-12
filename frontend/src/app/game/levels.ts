export interface Level {
  readonly number: number;
  readonly pairs: number;
}

/** Cada nível tem 2 cartas por par: 4, 6, 8 e 10 cartas. */
export const LEVELS: readonly Level[] = [
  { number: 1, pairs: 2 },
  { number: 2, pairs: 3 },
  { number: 3, pairs: 4 },
  { number: 4, pairs: 5 },
];

/** Grade de cartas: colunas e largura máxima da tela de jogo. */
export interface BoardLayout {
  readonly columns: string;
  readonly width: string;
}

/**
 * As larguras foram escolhidas para as cartas terem quase o mesmo tamanho (~150px) em todos os
 * níveis no desktop. No celular, a partir de 6 cartas a grade usa 3 colunas para caber na tela.
 */
const BOARD_LAYOUTS: Readonly<Record<number, BoardLayout>> = {
  4: { columns: 'grid-cols-2 sm:grid-cols-4', width: 'max-w-2xl' },
  6: { columns: 'grid-cols-3', width: 'max-w-lg' },
  8: { columns: 'grid-cols-3 sm:grid-cols-4', width: 'max-w-2xl' },
  10: { columns: 'grid-cols-3 sm:grid-cols-5', width: 'max-w-3xl' },
};

export function boardLayout(cardCount: number): BoardLayout {
  return BOARD_LAYOUTS[cardCount] ?? BOARD_LAYOUTS[4];
}
