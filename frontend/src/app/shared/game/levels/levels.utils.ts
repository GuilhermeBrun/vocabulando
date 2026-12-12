import { BOARD_LAYOUTS, LEVELS } from './levels.constants';
import { BoardLayout, Level } from './levels.types';

/**
 * Grade do tabuleiro para uma quantidade de cartas.
 * @param cardCount Total de cartas na mesa.
 * @returns As classes de colunas e de largura; sem grade própria, usa a de 4 cartas.
 */
export function boardLayout(cardCount: number): BoardLayout {
  return BOARD_LAYOUTS[cardCount] ?? BOARD_LAYOUTS[4];
}

/**
 * Nível seguinte da lista.
 * @param level Nível atual.
 * @returns O próximo nível, ou `undefined` no último.
 */
export function nextLevelOf(level: Level): Level | undefined {
  return LEVELS.find((candidate) => candidate.number === level.number + 1);
}
