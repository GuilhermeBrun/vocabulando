import { LEVELS } from './levels.constants';
import { boardLayout, nextLevelOf } from './levels.utils';

describe('níveis', () => {
  it('usa uma grade própria para cada quantidade de cartas', () => {
    expect(boardLayout(6)).toEqual({ columns: 'grid-cols-3', width: 'max-w-lg' });
  });

  it('cai na grade de 4 cartas quando não há uma própria', () => {
    expect(boardLayout(12)).toEqual(boardLayout(4));
  });

  it('acha o próximo nível e para no último', () => {
    expect(nextLevelOf(LEVELS[0])).toBe(LEVELS[1]);
    expect(nextLevelOf(LEVELS[LEVELS.length - 1])).toBeUndefined();
  });
});
