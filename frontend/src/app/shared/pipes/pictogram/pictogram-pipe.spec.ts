import { PictogramPipe } from './pictogram-pipe';

describe('PictogramPipe', () => {
  it('acha o desenho da palavra ou devolve null', () => {
    expect(new PictogramPipe().transform('curious')).toBe('pictogramas/1F9D0.svg');
    expect(new PictogramPipe().transform('xyz')).toBeNull();
  });
});
