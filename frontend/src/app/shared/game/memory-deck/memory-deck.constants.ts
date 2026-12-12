import { InjectionToken } from '@angular/core';

import { secureRandom } from '../../utils';

/** Fonte de aleatoriedade do embaralhamento. Os testes trocam por uma função fixa. */
export const DECK_RANDOM = new InjectionToken<() => number>('DECK_RANDOM', {
  factory: () => secureRandom,
});
