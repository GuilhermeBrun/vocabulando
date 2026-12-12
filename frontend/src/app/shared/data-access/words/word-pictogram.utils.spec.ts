import { MOCK_WORDS } from './mock-words.constants';
import { pictogramFor } from './word-pictogram.utils';

describe('pictogramFor', () => {
  it('aponta para o SVG do OpenMoji pelo código do emoji', () => {
    expect(pictogramFor('curious')).toBe('pictogramas/1F9D0.svg');
    expect(pictogramFor('explain')).toBe('pictogramas/1F9D1-200D-1F3EB.svg');
  });

  it('ignora maiúsculas e espaços nas pontas', () => {
    expect(pictogramFor(' Figure Out ')).toBe('pictogramas/1F9E9.svg');
  });

  it('palavra sem pictograma fica sem imagem', () => {
    expect(pictogramFor('enough')).toBeNull();
    expect(pictogramFor('serendipity')).toBeNull();
  });

  it('só "enough" fica sem pictograma no banco local', () => {
    expect(MOCK_WORDS.filter((w) => !pictogramFor(w.word)).map((w) => w.word)).toEqual(['enough']);
  });
});
