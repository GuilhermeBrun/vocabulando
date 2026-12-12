import { levelStatus } from './level-select.utils';

describe('levelStatus', () => {
  it('o maior nível liberado é o atual; os anteriores, concluídos; os seguintes, bloqueados', () => {
    expect(levelStatus(1, 2)).toBe('done');
    expect(levelStatus(2, 2)).toBe('current');
    expect(levelStatus(3, 2)).toBe('locked');
  });
});
