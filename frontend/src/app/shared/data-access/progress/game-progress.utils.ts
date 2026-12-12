import { LEVELS } from '../../game/levels/levels.constants';
import { Stars } from '../../game/memory-deck/memory-deck.types';
import { isRecord } from '../words/words-response.utils';
import { INITIAL_PROGRESS } from './game-progress.constants';
import { ProgressData } from './game-progress.types';

/**
 * Valida o progresso lido do navegador, descartando o que estiver fora do formato.
 * @param raw Valor guardado, ainda sem tipo.
 * @returns O progresso válido, ou o inicial quando não há nada aproveitável.
 */
export function parseProgress(raw: unknown): ProgressData {
  if (!isRecord(raw)) {
    return INITIAL_PROGRESS;
  }
  const { unlockedLevel, bestTimes, bestStars } = raw;
  return {
    unlockedLevel: isLevelNumber(unlockedLevel) ? Math.floor(unlockedLevel) : 1,
    bestTimes: perLevel(bestTimes, isValidTime),
    bestStars: perLevel(bestStars, isStars),
  };
}

function isLevelNumber(value: unknown): value is number {
  return typeof value === 'number' && value >= 1 && value <= LEVELS.length;
}

function isValidTime(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function isStars(value: unknown): value is Stars {
  return value === 1 || value === 2 || value === 3;
}

function perLevel<T>(value: unknown, isValid: (item: unknown) => item is T): Record<number, T> {
  if (!isRecord(value)) {
    return {};
  }
  const result: Record<number, T> = {};
  for (const level of LEVELS) {
    const item = value[level.number];
    if (isValid(item)) {
      result[level.number] = item;
    }
  }
  return result;
}
