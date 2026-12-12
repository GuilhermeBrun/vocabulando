/** Palavra validada, pronta para a tela. Mesmos campos de `backend/mock/ask.json`. */
export interface Word {
  /** Palavra em inglês. */
  readonly word: string;
  /** Tradução curta em português. Opcional: sem ela, a carta usa `description`. */
  readonly translation?: string;
  /** Explicação do significado, em português. */
  readonly description: string;
  /** Frase de exemplo em inglês. */
  readonly useCase: string;
}

export type WordsErrorKind =
  'rate-limit' | 'timeout' | 'network' | 'server' | 'invalid-response' | 'unknown';

/** Erro da busca de palavras, já traduzido para a tela. */
export interface WordsError {
  readonly kind: WordsErrorKind;
  readonly title: string;
  readonly message: string;
}
