import { Pipe, PipeTransform } from '@angular/core';

import { formatDuration } from '../../utils/duration/duration.utils';

/** Mostra milissegundos como `m:ss,d` (ex.: `1:05,3`). */
@Pipe({ name: 'duration' })
export class DurationPipe implements PipeTransform {
  /**
   * Formata a duração.
   * @param ms Duração em milissegundos.
   * @returns A duração em minutos, segundos e décimos.
   */
  transform(ms: number): string {
    return formatDuration(ms);
  }
}
