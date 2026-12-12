import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';

import { Pronunciation } from '../../audio/pronunciation/pronunciation';
import { Icon } from '../icon';
import { SPEAK_BUTTON_STYLES } from './speak-button.constants';
import { SpeakButtonAppearance } from './speak-button.types';

// Botão "ouvir": fala o texto em inglês. Sem suporte à voz no navegador, não aparece.
@Component({
  selector: 'app-speak-button',
  imports: [Icon],
  templateUrl: './speak-button.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex' },
})
export class SpeakButton {
  readonly text = input.required<string>();
  // Complemento do nome acessível em português (ex.: "a frase"); sem ele, o próprio texto.
  readonly label = input<string>();
  readonly appearance = input<SpeakButtonAppearance>('icon');

  protected readonly pronunciation = inject(Pronunciation);
  protected readonly styles = computed(() => SPEAK_BUTTON_STYLES[this.appearance()]);

  protected speak(): void {
    this.pronunciation.speak(this.text());
  }
}
