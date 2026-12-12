import { ChangeDetectionStrategy, Component, DestroyRef, inject, output } from '@angular/core';

import { GameSound } from '../audio/game-sound';

import { formatDuration } from './format-duration';
import { GameProgress } from './game-progress';
import { LEVELS, Level } from './levels';

type LevelStatus = 'done' | 'current' | 'locked';

/** O som de "liberado" toca quando o nó do nível está no auge da animação. */
const UNLOCK_SOUND_DELAY_MS = 600;

@Component({
  selector: 'app-level-select',
  templateUrl: './level-select.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LevelSelect {
  readonly play = output<Level>();

  protected readonly progress = inject(GameProgress);
  protected readonly levels = LEVELS;
  protected readonly formatDuration = formatDuration;
  protected readonly starSlots = [1, 2, 3] as const;
  /** Nível liberado pela última vitória: anima uma vez, na primeira visita à lista. */
  protected readonly justUnlocked = this.progress.takeJustUnlocked();

  constructor() {
    if (this.justUnlocked !== null) {
      const sound = inject(GameSound);
      const timer = setTimeout(() => sound.play('destravar'), UNLOCK_SOUND_DELAY_MS);
      inject(DestroyRef).onDestroy(() => clearTimeout(timer));
    }
  }

  /** Atual = o maior nível liberado; os anteriores com recorde estão concluídos. */
  protected status(level: Level): LevelStatus {
    if (!this.progress.isUnlocked(level.number)) {
      return 'locked';
    }
    if (level.number === this.progress.unlockedLevel()) {
      return 'current';
    }
    return 'done';
  }
}
