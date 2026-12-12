import { HttpErrorResponse } from '@angular/common/http';

import { InvalidWordsResponseError, isRecord } from './parse-words-response';
import { WordsError } from './word.model';

/**
 * Traduz a falha da busca de palavras para a mensagem da tela.
 * Se o corpo do erro trouxer `{ error: "mensagem" }` (formato de erro combinado com o back), mostra essa mensagem.
 */
export function describeWordsError(error: unknown): WordsError {
  if (error instanceof InvalidWordsResponseError) {
    return invalidResponse();
  }
  if (!(error instanceof HttpErrorResponse)) {
    return {
      kind: 'unknown',
      title: 'Algo deu errado',
      message: 'Erro inesperado ao carregar as palavras. Tente de novo.',
    };
  }

  if (error.status === 0) {
    return isTimeout(error.error)
      ? {
          kind: 'timeout',
          title: 'A API demorou demais',
          message:
            'A API não respondeu a tempo. Ela pode estar acordando depois de um tempo parada; tente de novo.',
        }
      : {
          kind: 'network',
          title: 'Sem conexão com a API',
          message: 'Não foi possível falar com a API. Confira sua conexão e tente de novo.',
        };
  }

  // Status 2xx com erro: o corpo não era JSON válido.
  if (error.status >= 200 && error.status < 300) {
    return invalidResponse();
  }

  const apiMessage = readApiMessage(error.error);

  if (error.status === 429) {
    return {
      kind: 'rate-limit',
      title: 'Limite de pedidos atingido',
      message:
        apiMessage ??
        'Você pediu muitas palavras em pouco tempo. Aguarde alguns minutos e tente de novo.',
    };
  }

  if (error.status >= 500) {
    return {
      kind: 'server',
      title: 'A API não conseguiu gerar palavras',
      message: apiMessage ?? 'O serviço de palavras falhou. Tente de novo em instantes.',
    };
  }

  return {
    kind: 'unknown',
    title: 'Algo deu errado',
    message: apiMessage ?? `A API respondeu com o erro ${error.status}.`,
  };
}

function readApiMessage(body: unknown): string | undefined {
  const message = isRecord(body) ? body['error'] : undefined;
  return typeof message === 'string' && message.trim() ? message.trim() : undefined;
}

function isTimeout(cause: unknown): boolean {
  return (
    typeof cause === 'object' && cause !== null && 'name' in cause && cause.name === 'TimeoutError'
  );
}

function invalidResponse(): WordsError {
  return {
    kind: 'invalid-response',
    title: 'Resposta inesperada da API',
    message: 'A API respondeu num formato que o app não reconhece. Tente gerar de novo.',
  };
}
