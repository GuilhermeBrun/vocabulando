export interface MemoryCard {
  readonly id: number;
  /** Índice da palavra no lote: a carta da palavra e a do significado têm o mesmo `pairId`. */
  readonly pairId: number;
  readonly kind: 'word' | 'meaning';
  readonly text: string;
}

export interface MemoryGameState {
  readonly cards: readonly MemoryCard[];
  /** Cartas viradas para cima que ainda não formaram par (no máximo 2). */
  readonly faceUp: readonly number[];
  readonly matchedPairs: readonly number[];
  /** Cada tentativa de par (duas cartas viradas) conta uma jogada. */
  readonly moves: number;
  readonly startedAt: number | null;
  readonly finishedAt: number | null;
  /** Cartas que já ficaram para cima alguma vez. */
  readonly seen: readonly number[];
  /** Pares errados em que o jogador já tinha visto a carta certa ou a carta que virou. */
  readonly memoryErrors: number;
  /** Pares certos seguidos, sem erro no meio. */
  readonly streak: number;
}

/** Estado visual de uma carta na mesa. */
export type CardStatus = 'down' | 'up' | 'matched' | 'wrong';

export type Stars = 1 | 2 | 3;
