import { Service, computed, signal } from '@angular/core';

import { LEVELS } from '../../game/levels/levels.constants';
import { Stars } from '../../game/memory-deck/memory-deck.types';
import { readJsonStorage, writeJsonStorage } from '../../utils/storage/storage.utils';
import { PROGRESS_STORAGE_KEY } from './game-progress.constants';
import { LevelResult, ProgressData } from './game-progress.types';
import { parseProgress } from './game-progress.utils';

/** Recordes e níveis liberados, guardados no `localStorage` do navegador. */
@Service()
export class GameProgress {
  private readonly data = signal<ProgressData>(
    parseProgress(readJsonStorage(PROGRESS_STORAGE_KEY)),
  );

  readonly unlockedLevel = computed(() => this.data().unlockedLevel);
  readonly bestTimes = computed(() => this.data().bestTimes);
  readonly bestStars = computed(() => this.data().bestStars);
  // Níveis vencidos ao menos uma vez (têm recorde).
  readonly completedCount = computed(() => Object.keys(this.data().bestTimes).length);
  readonly totalBestMs = computed(() =>
    Object.values(this.data().bestTimes).reduce((sum, ms) => sum + ms, 0),
  );
  readonly totalStars = computed(() =>
    Object.values(this.data().bestStars).reduce((sum, stars) => sum + stars, 0),
  );

  // Nível liberado na última vitória, para a lista de níveis animar o número aparecendo.
  private justUnlocked: number | null = null;

  /**
   * Devolve o nível recém-liberado uma única vez (a animação não se repete).
   * @returns O número do nível liberado na última vitória, ou `null`.
   */
  takeJustUnlocked(): number | null {
    const level = this.justUnlocked;
    this.justUnlocked = null;
    return level;
  }

  /**
   * Registra o fim de um nível: guarda recorde e estrelas e libera o próximo.
   * @param level Número do nível vencido.
   * @param timeMs Tempo da partida.
   * @param moves Jogadas da partida.
   * @param stars Estrelas da partida.
   * @returns O resultado, dizendo se foi recorde e qual era o recorde anterior.
   */
  saveResult(level: number, timeMs: number, moves: number, stars: Stars): LevelResult {
    const current = this.data();
    const previousBestMs = current.bestTimes[level];
    const isRecord = previousBestMs === undefined || timeMs < previousBestMs;
    const unlockedLevel = Math.min(Math.max(current.unlockedLevel, level + 1), LEVELS.length);
    this.justUnlocked = unlockedLevel > current.unlockedLevel ? unlockedLevel : null;

    this.data.set({
      unlockedLevel,
      bestTimes: isRecord ? { ...current.bestTimes, [level]: timeMs } : current.bestTimes,
      bestStars:
        stars > (current.bestStars[level] ?? 0)
          ? { ...current.bestStars, [level]: stars }
          : current.bestStars,
    });
    writeJsonStorage(PROGRESS_STORAGE_KEY, this.data());

    return { timeMs, moves, stars, isRecord, previousBestMs };
  }
}
