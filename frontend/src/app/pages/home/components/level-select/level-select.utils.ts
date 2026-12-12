import { LevelStatus } from './level-select.types';

/**
 * Situação de um nível no sumário: o atual é o maior liberado; os anteriores estão concluídos.
 * @param level Número do nível.
 * @param unlockedLevel Maior nível liberado.
 * @returns `current`, `done` ou `locked`.
 */
export function levelStatus(level: number, unlockedLevel: number): LevelStatus {
  if (level > unlockedLevel) {
    return 'locked';
  }
  return level === unlockedLevel ? 'current' : 'done';
}
