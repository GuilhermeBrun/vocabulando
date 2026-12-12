import { Service, inject } from '@angular/core';
import { Observable, of } from 'rxjs';

import { DECK_RANDOM } from '../game/memory-deck';
import { MOCK_WORDS } from './mock-words';
import { Word } from './word.model';
import { WordsApi } from './words-api';

/**
 * Substitui a API enquanto o back do grupo não existe: sorteia `quantidade` palavras do banco
 * local e responde na hora, sem rede. Mesmo contrato de `GET /ask?quantidade=N`.
 */
@Service()
export class MockWordsApi implements Pick<WordsApi, 'fetchWords'> {
  private readonly random = inject(DECK_RANDOM);

  fetchWords(quantidade: number): Observable<Word[]> {
    const words = [...MOCK_WORDS];
    const count = Math.min(quantidade, words.length);
    // Fisher-Yates parcial: só embaralha as posições que serão devolvidas.
    for (let i = 0; i < count; i++) {
      const j = i + Math.floor(this.random() * (words.length - i));
      [words[i], words[j]] = [words[j], words[i]];
    }
    return of(words.slice(0, count));
  }
}
