import { NotebookEntry } from '@shared/data-access';

import { plural, searchNotebook } from './notebook-view.utils';

const ENTRIES: NotebookEntry[] = [
  {
    word: {
      word: 'coffee',
      translation: 'café',
      description: 'Bebida.',
      useCase: 'I like coffee.',
    },
    mastered: false,
  },
  {
    word: { word: 'journey', description: 'Viagem longa.', useCase: 'A long journey.' },
    mastered: true,
  },
];

describe('busca no caderno', () => {
  it('sem busca, mostra todas as palavras', () => {
    expect(searchNotebook(ENTRIES, '  ')).toBe(ENTRIES);
  });

  it('acha pela palavra, pela tradução ou pela explicação, sem acentos', () => {
    expect(searchNotebook(ENTRIES, 'CAFE').map((e) => e.word.word)).toEqual(['coffee']);
    expect(searchNotebook(ENTRIES, 'viagem').map((e) => e.word.word)).toEqual(['journey']);
    expect(searchNotebook(ENTRIES, 'xyz')).toEqual([]);
  });

  it('escolhe singular ou plural', () => {
    expect(plural(1, 'palavra', 'palavras')).toBe('palavra');
    expect(plural(0, 'palavra', 'palavras')).toBe('palavras');
  });
});
