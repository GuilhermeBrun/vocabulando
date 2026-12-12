import { DOCUMENT } from '@angular/common';
import { ApplicationRef, Service, inject } from '@angular/core';
import { RULE_HEIGHT_PX } from '@shared/directives';

import { PageTurnDirection } from './page-turn.types';

/**
 * Troca de tela virando a página do caderno (View Transitions API), quando o navegador tem.
 * O lado da virada vai em `data-turn` no <html>, e `--pauta-y` põe a pauta do verso na altura das
 * linhas da página rolada. O `tick()` desenha a tela nova dentro da transição (o app não usa
 * zone.js).
 */
@Service()
export class PageTurn {
  private readonly document = inject(DOCUMENT);
  private readonly appRef = inject(ApplicationRef);

  /**
   * Aplica a troca de tela com a animação da folha virando.
   * @param direction Lado para onde a folha vira.
   * @param update Troca o estado da tela.
   */
  turn(direction: PageTurnDirection, update: () => void): void {
    if (typeof this.document.startViewTransition !== 'function') {
      update();
      return;
    }
    const root = this.document.documentElement;
    root.dataset['turn'] = direction;
    const scrollY = this.document.defaultView?.scrollY ?? 0;
    root.style.setProperty('--pauta-y', `${-(scrollY % RULE_HEIGHT_PX)}px`);
    const transition = this.document.startViewTransition(() => {
      update();
      this.appRef.tick();
    });
    // Se o navegador pular a animação (ex.: a tela girou no meio), a troca de tela já aconteceu.
    transition.ready.catch(() => undefined);
  }
}
