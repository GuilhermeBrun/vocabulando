import { Level } from '@shared/game';

export type LevelStatus = 'done' | 'current' | 'locked';

/** Uma linha do sumário de níveis, pronta para a tela. */
export interface LevelRow {
  readonly level: Level;
  readonly cards: number;
  readonly status: LevelStatus;
  readonly bestMs: number | undefined;
  readonly stars: number | undefined;
  readonly ink: string;
  readonly unlocking: boolean;
}
