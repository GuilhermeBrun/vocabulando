import { TestBed } from '@angular/core/testing';

import { Word } from '../words/word.types';
import { WordNotebook } from './word-notebook';
import { NOTEBOOK_STORAGE_KEY } from './word-notebook.constants';

const CURIOUS: Word = {
  word: 'curious',
  translation: 'curioso',
  description: 'Curioso.',
  useCase: 'She is curious.',
};
const BRAVE: Word = { word: 'brave', description: 'Corajoso.', useCase: 'Be brave.' };

describe('WordNotebook', () => {
  beforeEach(() => localStorage.clear());

  function create(): WordNotebook {
    TestBed.resetTestingModule();
    return TestBed.inject(WordNotebook);
  }

  it('começa vazio', () => {
    const notebook = create();

    expect(notebook.entries()).toEqual([]);
    expect(notebook.count()).toBe(0);
  });

  it('guarda as palavras novas no topo, sem repetir as que já estão lá', () => {
    const notebook = create();
    notebook.add([CURIOUS]);
    notebook.add([BRAVE, { ...CURIOUS, word: 'Curious ' }]);

    expect(notebook.entries().map((e) => e.word.word)).toEqual(['brave', 'Curious ']);
    expect(notebook.count()).toBe(2);
  });

  it('marca e desmarca como dominada, e a marcação sobrevive a novas adições', () => {
    const notebook = create();
    notebook.add([CURIOUS, BRAVE]);

    notebook.toggleMastered('CURIOUS');
    notebook.add([CURIOUS]);
    expect(notebook.entries().find((e) => e.word.word === 'curious')?.mastered).toBe(true);
    expect(notebook.masteredCount()).toBe(1);

    notebook.toggleMastered('curious');
    expect(notebook.masteredCount()).toBe(0);
  });

  it('salva no navegador e carrega de volta', () => {
    create().add([CURIOUS]);
    create().toggleMastered('curious');

    const reloaded = create();
    expect(reloaded.entries()).toEqual([{ word: CURIOUS, mastered: true }]);
  });

  it('ignora dados salvos inválidos', () => {
    localStorage.setItem(
      NOTEBOOK_STORAGE_KEY,
      JSON.stringify([{ word: { word: 'x' } }, 'lixo', { word: BRAVE, mastered: 'sim' }]),
    );

    expect(create().entries()).toEqual([{ word: BRAVE, mastered: false }]);

    localStorage.setItem(NOTEBOOK_STORAGE_KEY, '{quebrado');
    expect(create().entries()).toEqual([]);
  });
});
