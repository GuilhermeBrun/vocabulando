/**
 * Configuração de build do front.
 * Nada aqui é segredo: este arquivo vai inteiro para o navegador.
 */
export const environment = {
  /**
   * URL da API de palavras, sem barra no final. Vazio: mesma origem do front. Na Vercel, `/ask`
   * é a função de `api/ask.mjs`; no `ng serve`, o `proxy.conf.json` manda `/ask` para a API local
   * (`http://localhost:3000`).
   */
  apiBaseUrl: '',
  /** A IA costuma responder em poucos segundos; o limite folgado cobre uma resposta mais lenta. */
  requestTimeoutMs: 60_000,
};
