import { wordKey } from '../../utils';
import { WORD_PICTOGRAMS } from './word-pictogram.constants';

/**
 * Caminho do pictograma de uma palavra do banco local.
 * @param word Palavra em inglês.
 * @returns O caminho do SVG em `public/pictogramas/`, ou `null` se a palavra não tiver um.
 */
export function pictogramFor(word: string): string | null {
  const code = WORD_PICTOGRAMS[wordKey(word)];
  return code ? `pictogramas/${code}.svg` : null;
}
