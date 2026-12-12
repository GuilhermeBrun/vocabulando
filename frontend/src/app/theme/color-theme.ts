import { DOCUMENT } from '@angular/common';
import { Service, computed, effect, inject, signal } from '@angular/core';

export type ThemeName = 'claro' | 'escuro';

/** Mesma chave lida pelo script do index.html, que aplica o tema antes de a página aparecer. */
export const THEME_STORAGE_KEY = 'vocabulando:tema:v1';

/** Cor da barra do navegador no celular: a cor do papel de cada tema. */
const BROWSER_BAR: Readonly<Record<ThemeName, string>> = {
  claro: '#fffdf6',
  escuro: '#161b26',
};

/**
 * Tema claro (caderno de dia) ou escuro (caderno à noite). Sem escolha salva, segue o modo do
 * sistema; depois do botão do topo, vale a escolha da pessoa, guardada no navegador.
 * Marca o tema em `<html data-theme>`, que troca os tokens de cor em styles.css.
 */
@Service()
export class ColorTheme {
  private readonly document = inject(DOCUMENT);
  private readonly chosen = signal(loadChoice());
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
      root.querySelector('meta[name="theme-color"]')?.setAttribute('content', BROWSER_BAR[theme]);
    });
  }

  toggle(): void {
    const next: ThemeName = this.dark() ? 'claro' : 'escuro';
    this.chosen.set(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Sem armazenamento: a escolha vale só nesta aba.
    }
  }
}

function loadChoice(): ThemeName | null {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'claro' || saved === 'escuro' ? saved : null;
  } catch {
    return null;
  }
}
