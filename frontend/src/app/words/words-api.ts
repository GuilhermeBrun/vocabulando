import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { environment } from '../../environments/environment';
import { parseWordsResponse } from './parse-words-response';
import { Word } from './word.model';

export const WORDS_URL = `${environment.apiBaseUrl}/ask`;

/**
 * Busca palavras em `GET /ask?quantidade=N`.
 * A API do grupo devolve exatamente N palavras. Enquanto ela não existe, `MockWordsApi` responde no lugar.
 */
@Service()
export class WordsApi {
  private readonly http = inject(HttpClient);

  fetchWords(quantidade: number): Observable<Word[]> {
    return this.http
      .get<unknown>(WORDS_URL, {
        params: { quantidade },
        timeout: environment.requestTimeoutMs,
      })
      .pipe(map(parseWordsResponse));
  }
}
