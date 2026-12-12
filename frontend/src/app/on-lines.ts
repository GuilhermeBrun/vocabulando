import { DestroyRef, Directive, ElementRef, afterNextRender, inject, signal } from '@angular/core';

/** Altura de cada linha da pauta da folha (a mesma do fundo do body em styles.css). */
export const RULE_HEIGHT_PX = 28;

/**
 * Faz o bloco começar numa linha da pauta da página: soma ao topo o espaço até a próxima linha.
 * Assim as anotações à mão (.note, linhas de 28px) ficam pousadas nas linhas da folha.
 * Mede de novo quando o layout muda (fontes carregadas, conteúdo acima, largura da janela).
 */
@Directive({
  selector: '[appOnLines]',
  host: { '[style.padding-top.px]': 'offset()' },
})
export class OnLines {
  protected readonly offset = signal(0);

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const measure = () => {
        const top = Math.round(host.getBoundingClientRect().top + window.scrollY);
        this.offset.set((RULE_HEIGHT_PX - (top % RULE_HEIGHT_PX)) % RULE_HEIGHT_PX);
      };
      measure();
      void document.fonts?.ready.then(measure);
      if (typeof ResizeObserver === 'undefined') {
        return;
      }
      const observer = new ResizeObserver(measure);
      observer.observe(document.body);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
