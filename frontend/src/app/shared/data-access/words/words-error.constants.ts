import { WordsError } from './word.types';

/** Mensagens de erro da busca de palavras, por motivo. */
export const WORDS_ERRORS = {
  unknown: {
    kind: 'unknown',
    title: 'Algo deu errado',
    message: 'Erro inesperado ao carregar as palavras. Tente de novo.',
  },
  timeout: {
    kind: 'timeout',
    title: 'A API demorou demais',
    message:
      'A API não respondeu a tempo. Ela pode estar acordando depois de um tempo parada; tente de novo.',
  },
  network: {
    kind: 'network',
    title: 'Sem conexão com a API',
    message: 'Não foi possível falar com a API. Confira sua conexão e tente de novo.',
  },
  rateLimit: {
    kind: 'rate-limit',
    title: 'Limite de pedidos atingido',
    message: 'Você pediu muitas palavras em pouco tempo. Aguarde alguns minutos e tente de novo.',
  },
  server: {
    kind: 'server',
    title: 'A API não conseguiu gerar palavras',
    message: 'O serviço de palavras falhou. Tente de novo em instantes.',
  },
  invalidResponse: {
    kind: 'invalid-response',
    title: 'Resposta inesperada da API',
    message: 'A API respondeu num formato que o app não reconhece. Tente gerar de novo.',
  },
  tooFewWords: {
    kind: 'invalid-response',
    title: 'Poucas palavras para este nível',
    message: 'A API devolveu menos palavras do que o nível precisa. Tente de novo.',
  },
} as const satisfies Record<string, WordsError>;
