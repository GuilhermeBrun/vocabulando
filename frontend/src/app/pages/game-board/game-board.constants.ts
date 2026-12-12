import { InjectionToken } from '@angular/core';

import { GameTiming } from './game-board.types';

export const GAME_TIMING = new InjectionToken<GameTiming>('GAME_TIMING', {
  factory: () => ({ mismatchMs: 900, finishMs: 700 }),
});

/** Espera do som de acerto/erro: toca quando a carta já está de frente, sem entregar o resultado. */
export const REVEAL_MS = 220;

/** Quanto tempo o aviso de sequência fica na tela. */
export const STREAK_NOTICE_MS = 1_300;

/** Intervalo de atualização do cronômetro na tela. */
export const CLOCK_TICK_MS = 100;

/** O tom do acerto sobe a cada par seguido, até um limite. */
export const STREAK_PITCH = { step: 0.08, max: 1.4 } as const;
