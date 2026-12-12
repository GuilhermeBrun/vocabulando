import { HttpErrorResponse } from '@angular/common/http';

import { WordsError } from './word.types';
import { WORDS_ERRORS } from './words-error.constants';
import { InvalidWordsResponseError, isRecord } from './words-response.utils';

/**
 * Traduz a falha da busca de palavras para a mensagem da tela. Se o corpo do erro trouxer
 * `{ error: "mensagem" }` (formato de erro combinado com o back), mostra essa mensagem.
 * @param error Erro recebido da busca.
 * @returns Motivo, título e mensagem para a tela de erro.
 */
export function describeWordsError(error: unknown): WordsError {
  if (error instanceof InvalidWordsResponseError) {
    return WORDS_ERRORS.invalidResponse;
  }
  if (!(error instanceof HttpErrorResponse)) {
    return WORDS_ERRORS.unknown;
  }
  if (error.status === 0) {
    return isTimeout(error.error) ? WORDS_ERRORS.timeout : WORDS_ERRORS.network;
  }
  // Status 2xx com erro: o corpo não era JSON válido.
  if (error.status >= 200 && error.status < 300) {
    return WORDS_ERRORS.invalidResponse;
  }

  const apiMessage = readApiMessage(error.error);
  if (error.status === 429) {
    return withMessage(WORDS_ERRORS.rateLimit, apiMessage);
  }
  if (error.status >= 500) {
    return withMessage(WORDS_ERRORS.server, apiMessage);
  }
  return {
    ...WORDS_ERRORS.unknown,
    message: apiMessage ?? `A API respondeu com o erro ${error.status}.`,
  };
}

function withMessage(base: WordsError, apiMessage: string | undefined): WordsError {
  return apiMessage ? { ...base, message: apiMessage } : base;
}

function readApiMessage(body: unknown): string | undefined {
  const message = isRecord(body) ? body['error'] : undefined;
  return typeof message === 'string' && message.trim() ? message.trim() : undefined;
}

function isTimeout(cause: unknown): boolean {
  return isRecord(cause) && cause['name'] === 'TimeoutError';
}
