import { TestBed } from '@angular/core/testing';
import { DECK_RANDOM } from '@shared/game';

import { GAME_TIMING } from './game-board.constants';

describe('padrões do jogo', () => {
  it('par errado fecha em menos de 1 segundo e o fim espera um instante', () => {
    expect(TestBed.inject(GAME_TIMING)).toEqual({ mismatchMs: 900, finishMs: 700 });
  });

  it('o embaralhamento usa números entre 0 e 1', () => {
    const value = TestBed.inject(DECK_RANDOM)();

    expect(value).toBeGreaterThanOrEqual(0);
    expect(value).toBeLessThan(1);
  });
});
