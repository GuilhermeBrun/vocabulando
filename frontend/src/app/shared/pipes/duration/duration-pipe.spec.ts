import { DurationPipe } from './duration-pipe';

describe('DurationPipe', () => {
  it('mostra minutos, segundos e décimos', () => {
    expect(new DurationPipe().transform(65_300)).toBe('1:05,3');
  });
});
