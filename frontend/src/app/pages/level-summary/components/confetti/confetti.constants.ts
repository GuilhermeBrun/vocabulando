import { ConfettiPiece } from './confetti.types';

const CONFETTI_COLORS = ['#2f5bd3', '#ffd84d', '#d64545', '#2e8b57', '#9fb4ea'];

/** Confetes da comemoração de recorde: posições fixas para não depender de sorteio. */
export const CONFETTI: readonly ConfettiPiece[] = Array.from({ length: 20 }, (_, i) => ({
  left: (i * 47 + 5) % 100,
  delayMs: (i * 113) % 900,
  drift: ((i * 53) % 120) - 60,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  round: i % 3 === 0,
}));
