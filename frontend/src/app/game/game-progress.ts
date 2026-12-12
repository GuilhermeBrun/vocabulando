import { Service, computed, signal } from '@angular/core';

import { LEVELS } from './levels';
import { Stars } from './memory-deck';

export const PROGRESS_STORAGE_KEY = 'vocabulando:progresso:v1';

interface ProgressData {
  /** Maior nível liberado para jogar. */
  readonly unlockedLevel: number;
  /** Melhor tempo, em ms, por número do nível. */
  readonly bestTimes: Readonly<Record<number, number>>;
  /** Mais estrelas já conseguidas, por número do nível. */
  readonly bestStars: Readonly<Record<number, Stars>>;
}

export interface LevelResult {
  readonly timeMs: number;
  readonly moves: number;
  readonly stars: Stars;
  readonly isRecord: boolean;
  /** Recorde anterior, quando havia um. */
  readonly previousBestMs?: number;
}

const INITIAL: ProgressData = { unlockedLevel: 1, bestTimes: {}, bestStars: {} };

/** Recordes e níveis liberados, guardados no `localStorage` do navegador. */
@Service()
export class GameProgress {
  private readonly data = signal<ProgressData>(load());

  readonly unlockedLevel = computed(() => this.data().unlockedLevel);
  readonly bestTimes = computed(() => this.data().bestTimes);
  readonly bestStars = computed(() => this.data().bestStars);
  /** Níveis vencidos ao menos uma vez (têm recorde). */
  readonly completedCount = computed(() => Object.keys(this.data().bestTimes).length);
  /** Soma dos recordes de todos os níveis vencidos. */
  readonly totalBestMs = computed(() =>
    Object.values(this.data().bestTimes).reduce((sum, ms) => sum + ms, 0),
  );

  /** Nível liberado na última vitória, para a lista de níveis animar o cadeado abrindo. */
  private justUnlocked: number | null = null;

  isUnlocked(level: number): boolean {
    return level <= this.unlockedLevel();
  }

  /** Devolve o nível recém-liberado uma única vez (a animação não se repete). */
  takeJustUnlocked(): number | null {
    const level = this.justUnlocked;
    this.justUnlocked = null;
    return level;
  }

  /** Registra o fim de um nível: guarda recorde e estrelas e libera o próximo. */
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
    save(this.data());

    return { timeMs, moves, stars, isRecord, previousBestMs };
  }
}

function load(): ProgressData {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(PROGRESS_STORAGE_KEY) ?? 'null');
    if (typeof raw !== 'object' || raw === null) {
      return INITIAL;
    }
    const { unlockedLevel, bestTimes, bestStars } = raw as Partial<
      Record<keyof ProgressData, unknown>
    >;
    return {
      unlockedLevel:
        typeof unlockedLevel === 'number' && unlockedLevel >= 1 && unlockedLevel <= LEVELS.length
          ? Math.floor(unlockedLevel)
          : 1,
      bestTimes: validTimes(bestTimes),
      bestStars: validStars(bestStars),
    };
  } catch {
    return INITIAL;
  }
}

function validTimes(value: unknown): Record<number, number> {
  if (typeof value !== 'object' || value === null) {
    return {};
  }
  const times: Record<number, number> = {};
  for (const level of LEVELS) {
    const time = (value as Record<string, unknown>)[level.number];
    if (typeof time === 'number' && Number.isFinite(time) && time > 0) {
      times[level.number] = time;
    }
  }
  return times;
}

function validStars(value: unknown): Record<number, Stars> {
  if (typeof value !== 'object' || value === null) {
    return {};
  }
  const stars: Record<number, Stars> = {};
  for (const level of LEVELS) {
    const count = (value as Record<string, unknown>)[level.number];
    if (count === 1 || count === 2 || count === 3) {
      stars[level.number] = count;
    }
  }
  return stars;
}

function save(data: ProgressData): void {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Navegação privada ou armazenamento cheio: o progresso vale só nesta aba.
  }
}
