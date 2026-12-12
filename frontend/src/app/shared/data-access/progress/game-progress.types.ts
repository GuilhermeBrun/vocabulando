import { Stars } from '../../game/memory-deck/memory-deck.types';

export interface ProgressData {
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
