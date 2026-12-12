import { Pipe, PipeTransform } from '@angular/core';

import { pictogramFor } from '../../data-access/words/word-pictogram.utils';

/** Caminho do pictograma (OpenMoji) de uma palavra do banco local. */
@Pipe({ name: 'pictogram' })
export class PictogramPipe implements PipeTransform {
  /**
   * Acha o pictograma da palavra.
   * @param word Palavra em inglês.
   * @returns O caminho do SVG, ou `null` se a palavra não tiver um.
   */
  transform(word: string): string | null {
    return pictogramFor(word);
  }
}
