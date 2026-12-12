import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { LEVELS } from '../../game/levels';
import { DECK_RANDOM, pickWords } from '../../game/memory-deck';
import { highlightWord } from '../../utils/text';
import { MockWordsApi } from './mock-words-api';
import { MOCK_WORDS } from './mock-words.constants';
import { parseWordsResponse } from './words-response.utils';

function setup(random: () => number = Math.random): MockWordsApi {
  TestBed.configureTestingModule({ providers: [{ provide: DECK_RANDOM, useValue: random }] });
  return TestBed.inject(MockWordsApi);
}

describe('MockWordsApi (banco de palavras local)', () => {
  it('devolve exatamente N palavras diferentes, para cada nível', async () => {
    const api = setup();

    for (const level of LEVELS) {
      const words = await firstValueFrom(api.fetchWords(level.pairs));
      expect(words).toHaveLength(level.pairs);
      expect(new Set(words.map((w) => w.word)).size).toBe(level.pairs);
    }
  });

  it('responde na hora, sem esperar rede', () => {
    const api = setup();
    let received: unknown;

    api.fetchWords(3).subscribe((words) => (received = words));

    expect(received).toHaveLength(3);
  });

  it('sorteia palavras diferentes conforme o embaralhamento', async () => {
    const first = await firstValueFrom(setup(() => 0).fetchWords(2));
    TestBed.resetTestingModule();
    const last = await firstValueFrom(setup(() => 0.999).fetchWords(2));

    expect(first.map((w) => w.word)).toEqual(['curious', 'improve']);
    expect(last.map((w) => w.word)).not.toEqual(['curious', 'improve']);
  });

  it('o banco segue o contrato de GET /ask, sem repetir palavra nem tradução', () => {
    expect(parseWordsResponse(MOCK_WORDS)).toEqual(MOCK_WORDS);
    expect(pickWords(MOCK_WORDS, MOCK_WORDS.length)).toHaveLength(MOCK_WORDS.length);
    expect(MOCK_WORDS.every((w) => w.translation)).toBe(true);
  });

  it('cada frase de exemplo contém a própria palavra', () => {
    const missing = MOCK_WORDS.filter(
      (w) => !highlightWord(w.useCase, w.word).some((part) => part.match),
    );
    expect(missing).toEqual([]);
  });
});
