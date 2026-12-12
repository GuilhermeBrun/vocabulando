import { readStorage } from '@shared/utils';

import { THEME_STORAGE_KEY } from './color-theme.constants';
import { ThemeName } from './color-theme.types';

/**
 * Tema escolhido pela pessoa e guardado no navegador.
 * @returns `claro`, `escuro` ou `null` quando ainda não houve escolha.
 */
export function savedTheme(): ThemeName | null {
  const saved = readStorage(THEME_STORAGE_KEY);
  return saved === 'claro' || saved === 'escuro' ? saved : null;
}
