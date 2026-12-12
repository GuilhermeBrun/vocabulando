import { ThemeName } from './color-theme.types';

/** Mesma chave lida pelo script do index.html, que aplica o tema antes de a página aparecer. */
export const THEME_STORAGE_KEY = 'vocabulando:tema:v1';

/** Cor da barra do navegador no celular: a cor do papel de cada tema. */
export const BROWSER_BAR_COLORS: Readonly<Record<ThemeName, string>> = {
  claro: '#fffdf6',
  escuro: '#161b26',
};
