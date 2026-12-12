import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { WordNotebook } from '@shared/data-access';
import { Level } from '@shared/game';

import { LevelSelect, NotebookView } from './components';
import { MENU_TABS } from './home.constants';
import { MenuTab } from './home.types';

@Component({
  selector: 'app-home',
  imports: [LevelSelect, NotebookView],
  templateUrl: './home.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  readonly tab = input.required<MenuTab>();

  readonly tabChange = output<MenuTab>();
  readonly levelChosen = output<Level>();

  protected readonly notebook = inject(WordNotebook);
  protected readonly tabs = MENU_TABS;

  protected selectTab(tab: MenuTab): void {
    this.tabChange.emit(tab);
  }

  protected startLevel(level: Level): void {
    this.levelChosen.emit(level);
  }
}
