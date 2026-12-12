import { PageTurnDirection } from '@core/page-turn';

import { Screen } from './app.types';

/**
 * Para que lado a folha vira na troca de tela. Avançar vira a folha para a esquerda (nível →
 * estudo → jogo → resultado → revisão); voltar traz a folha anterior de volta (para os níveis ou
 * da revisão para o resultado). Entre as abas, Caderno fica depois de Níveis.
 * @param from Tela atual.
 * @param to Próxima tela.
 * @returns `forward` ou `back`.
 */
export function pageTurn(from: Screen, to: Screen): PageTurnDirection {
  if (to.name === 'menu') {
    return from.name === 'menu' && from.tab === 'levels' && to.tab === 'notebook'
      ? 'forward'
      : 'back';
  }
  if (to.name === 'finished' && (from.name === 'review' || from.name === 'quiz')) {
    return 'back';
  }
  return 'forward';
}
