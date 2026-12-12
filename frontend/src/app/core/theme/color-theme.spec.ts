import { TestBed } from '@angular/core/testing';

import { ColorTheme } from './color-theme';
import { THEME_STORAGE_KEY } from './color-theme.constants';

describe('ColorTheme', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.unstubAllGlobals();
    delete document.documentElement.dataset['theme'];
  });

  /** Modo do sistema: `matches` diz se o celular ou computador está no modo escuro. */
  function systemMode(dark: boolean) {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: dark && query === '(prefers-color-scheme: dark)',
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));
  }

  function create(): ColorTheme {
    TestBed.resetTestingModule();
    const theme = TestBed.inject(ColorTheme);
    TestBed.tick();
    return theme;
  }

  it('sem escolha salva, segue o modo escuro do sistema', () => {
    systemMode(true);

    const theme = create();

    expect(theme.dark()).toBe(true);
    expect(document.documentElement.dataset['theme']).toBe('dark');
  });

  it('sem escolha salva e com o sistema claro, fica no caderno claro', () => {
    systemMode(false);

    const theme = create();

    expect(theme.dark()).toBe(false);
    expect(document.documentElement.dataset['theme']).toBe('light');
  });

  it('o botão troca o tema e guarda a escolha no navegador', () => {
    systemMode(false);
    const theme = create();

    theme.toggle();
    TestBed.tick();
    expect(theme.dark()).toBe(true);
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('escuro');

    theme.toggle();
    TestBed.tick();
    expect(document.documentElement.dataset['theme']).toBe('light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('claro');
  });

  it('a escolha salva vale mais que o modo do sistema', () => {
    systemMode(true);
    localStorage.setItem(THEME_STORAGE_KEY, 'claro');

    expect(create().dark()).toBe(false);
  });
});
