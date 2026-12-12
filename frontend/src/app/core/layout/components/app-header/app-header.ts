import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { GameSound } from '@shared/audio';
import { Icon } from '@shared/components';

import { ColorTheme } from '../../../theme';

@Component({
  selector: 'app-header',
  imports: [Icon],
  templateUrl: './app-header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppHeader {
  protected readonly theme = inject(ColorTheme);
  protected readonly sound = inject(GameSound);

  protected toggleTheme(): void {
    this.theme.toggle();
  }

  protected toggleSound(): void {
    this.sound.toggle();
  }
}
