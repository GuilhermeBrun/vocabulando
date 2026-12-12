import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { ICONS } from './icon.constants';
import { IconName } from './icon.types';

// Decorativo: o nome acessível fica no botão ou no texto ao lado. O tamanho vem da classe do host.
@Component({
  selector: 'app-icon',
  template: `
    <svg class="block size-full" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path [attr.d]="shape().path" [attr.fill-rule]="rule()" [attr.clip-rule]="rule()" />
    </svg>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-block shrink-0', 'aria-hidden': 'true' },
})
export class Icon {
  readonly name = input.required<IconName>();

  protected readonly shape = computed(() => ICONS[this.name()]);
  protected readonly rule = computed(() => (this.shape().evenOdd ? 'evenodd' : null));
}
