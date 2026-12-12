import { CardStatus, MemoryCard } from '@shared/game';

export interface GameTiming {
  /** Quanto tempo um par errado fica aberto antes de fechar sozinho. */
  readonly mismatchMs: number;
  /** Pausa depois do último par, para o jogador ver o tabuleiro completo. */
  readonly finishMs: number;
}

export interface BoardResult {
  readonly timeMs: number;
  readonly moves: number;
  readonly memoryErrors: number;
}

/** Aviso "Sequência ×N"; o `id` muda a cada aviso para a animação recomeçar. */
export interface StreakNotice {
  readonly id: number;
  readonly count: number;
}

export interface BoardCard {
  readonly card: MemoryCard;
  readonly status: CardStatus;
}
