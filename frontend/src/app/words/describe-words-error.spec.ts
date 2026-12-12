import { HttpErrorResponse } from '@angular/common/http';

import { describeWordsError } from './describe-words-error';
import { InvalidWordsResponseError } from './parse-words-response';

function httpError(status: number, error: unknown) {
  return new HttpErrorResponse({ status, error });
}

describe('describeWordsError', () => {
  it('429 com { error } mostra a mensagem da API', () => {
    const result = describeWordsError(
      httpError(429, { error: 'Muitas requisições. Tente novamente mais tarde.' }),
    );

    expect(result).toEqual({
      kind: 'rate-limit',
      title: 'Limite de pedidos atingido',
      message: 'Muitas requisições. Tente novamente mais tarde.',
    });
  });

  it('429 sem corpo usa a mensagem padrão', () => {
    expect(describeWordsError(httpError(429, null)).message).toBe(
      'Você pediu muitas palavras em pouco tempo. Aguarde alguns minutos e tente de novo.',
    );
  });

  it('500 com { error } vira erro de servidor com a mensagem da API', () => {
    const result = describeWordsError(httpError(500, { error: 'Erro ao consultar o OpenAI' }));

    expect(result.kind).toBe('server');
    expect(result.message).toBe('Erro ao consultar o OpenAI');
  });

  it('502 sem corpo usa a mensagem padrão', () => {
    expect(describeWordsError(httpError(502, 'Bad Gateway'))).toEqual({
      kind: 'server',
      title: 'A API não conseguiu gerar palavras',
      message: 'O serviço de palavras falhou. Tente de novo em instantes.',
    });
  });

  it('status 0 com TimeoutError vira timeout', () => {
    const timeout = new DOMException('signal timed out', 'TimeoutError');

    expect(describeWordsError(httpError(0, timeout)).kind).toBe('timeout');
  });

  it('status 0 sem timeout vira falha de rede', () => {
    expect(describeWordsError(httpError(0, new ProgressEvent('error'))).kind).toBe('network');
  });

  it('JSON inválido com status 200 vira resposta inesperada', () => {
    expect(describeWordsError(httpError(200, new SyntaxError('Unexpected token'))).kind).toBe(
      'invalid-response',
    );
  });

  it('erro de validação do parse vira resposta inesperada', () => {
    expect(describeWordsError(new InvalidWordsResponseError('sem lista')).kind).toBe(
      'invalid-response',
    );
  });

  it('outros 4xx mostram o status', () => {
    expect(describeWordsError(httpError(404, 'Not Found')).message).toBe(
      'A API respondeu com o erro 404.',
    );
  });

  it('erro desconhecido não quebra a tela', () => {
    expect(describeWordsError('boom').kind).toBe('unknown');
  });
});
