import { secureRandom, shuffle } from './random.utils';

describe('secureRandom', () => {
  it('fica sempre entre 0 (inclusive) e 1 (exclusive)', () => {
    const values = Array.from({ length: 50 }, secureRandom);

    expect(values.every((value) => value >= 0 && value < 1)).toBe(true);
  });
});

describe('shuffle', () => {
  it('troca a ordem sem alterar a lista original', () => {
    const original = [1, 2, 3, 4];

    const shuffled = shuffle(original, () => 0);

    expect(shuffled).toEqual([2, 3, 4, 1]);
    expect(original).toEqual([1, 2, 3, 4]);
  });

  it('mantém a ordem quando o sorteio escolhe sempre a última posição', () => {
    expect(shuffle(['a', 'b', 'c'], () => 0.999)).toEqual(['a', 'b', 'c']);
  });
});
