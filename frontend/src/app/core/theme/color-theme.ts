import { DOCUMENT } from '@angular/common';
import { Service, computed, effect, inject, signal } from '@angular/core';
import { writeStorage } from '@shared/utils';

import { BROWSER_BAR_COLORS, THEME_STORAGE_KEY } from './color-theme.constants';
import { ThemeName } from './color-theme.types';
import { savedTheme } from './color-theme.utils';

/**
 * Tema claro (caderno de dia) ou escuro (caderno à noite). Sem escolha salva, segue o modo do
 * sistema; depois do botão do topo, vale a escolha da pessoa, guardada no navegador.
 * Marca o tema em `<html data-theme>`, que troca os tokens de cor em styles.css.
 */
@Service()
export class ColorTheme {
  private readonly document = inject(DOCUMENT);
  private readonly chosen = signal(savedTheme());
  private readonly systemDark = signal(false);

  readonly theme = computed<ThemeName>(
    () => this.chosen() ?? (this.systemDark() ? 'escuro' : 'claro'),
  );
  readonly dark = computed(() => this.theme() === 'escuro');

  constructor() {
    const query = this.document.defaultView?.matchMedia?.('(prefers-color-scheme: dark)');
    if (query) {
      this.systemDark.set(query.matches);
      query.addEventListener('change', (event) => this.systemDark.set(event.matches));
    }

    effect(() => {
      const theme = this.theme();
      const root = this.document.documentElement;
      root.dataset['theme'] = theme === 'escuro' ? 'dark' : 'light';
      root
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', BROWSER_BAR_COLORS[theme]);
    });
  }

  /** Troca o tema e guarda a escolha. */
  toggle(): void {
    const next: ThemeName = this.dark() ? 'claro' : 'escuro';
    this.chosen.set(next);
    writeStorage(THEME_STORAGE_KEY, next);
  }
}
