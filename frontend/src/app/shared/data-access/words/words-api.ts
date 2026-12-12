import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { environment } from '@env/environment';
import { WORDS_URL } from './words-api.constants';
import { Word } from './word.types';
import { parseWordsResponse } from './words-response.utils';

/**
 * Busca palavras em `GET /ask?quantidade=N`. A API do grupo devolve exatamente N palavras.
 * Enquanto ela não existe, `MockWordsApi` responde no lugar.
 */
@Service()
export class WordsApi {
  private readonly http = inject(HttpClient);

  /**
   * Pede as palavras de um nível.
   * @param quantidade Quantidade de palavras (uma por par do nível).
   * @returns As palavras válidas da resposta.
   */
  fetchWords(quantidade: number): Observable<Word[]> {
    return this.http
      .get<unknown>(WORDS_URL, {
        params: { quantidade },
        timeout: environment.requestTimeoutMs,
      })
      .pipe(map(parseWordsResponse));
  }
}
