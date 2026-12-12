/**
 * Configuração de build do front.
 * Nada aqui é segredo: este arquivo vai inteiro para o navegador.
 */
export const environment = {
  /**
   * `true`: as palavras vêm do banco local (`src/app/words/mock-words.ts`), na hora e sem rede.
   * Quando o back do grupo estiver no ar, troque para `false` e preencha `apiBaseUrl`.
   */
  useMock: true,
  /** URL da API do grupo, sem barra no final (ex.: `https://api-do-grupo.exemplo.com`). */
  apiBaseUrl: '',
  /** Hospedagem gratuita pode levar perto de 1 minuto para acordar a API. */
  requestTimeoutMs: 60_000,
};
