import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  output,
} from '@angular/core';

import { GameSound } from '../audio/game-sound';
import { WordNotebook } from '../words/word-notebook';
import { formatDuration } from './format-duration';
import { GameProgress } from './game-progress';
import { LEVELS, Level } from './levels';

type LevelStatus = 'done' | 'current' | 'locked';

/** O som de "liberado" toca quando o nó do nível está no auge da animação. */
const UNLOCK_SOUND_DELAY_MS = 600;

/** Cor da tinta do número de cada nível, escrito à mão no sumário. */
const LEVEL_INKS: Readonly<Record<number, string>> = {
  1: 'var(--color-leaf-700)',
  2: 'var(--color-pen-600)',
  3: 'var(--color-marker-800)',
  4: 'var(--color-margin-700)',
};

@Component({
  selector: 'app-level-select',
  templateUrl: './level-select.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LevelSelect {
  readonly play = output<Level>();

  protected readonly progress = inject(GameProgress);
  protected readonly notebook = inject(WordNotebook);
  protected readonly levels = LEVELS;
  protected readonly maxStars = LEVELS.length * 3;
  protected readonly totalStars = computed(() =>
    Object.values(this.progress.bestStars()).reduce((sum, stars) => sum + stars, 0),
  );
  protected readonly allDone = computed(() => this.progress.completedCount() === LEVELS.length);
  /** Nível em destaque: o maior liberado (o próximo a vencer, ou o último se já venceu todos). */
  protected readonly featured = computed(
    () => LEVELS.find((l) => l.number === this.progress.unlockedLevel()) ?? LEVELS[0],
  );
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

  protected inkOf(level: Level): string {
    return LEVEL_INKS[level.number] ?? LEVEL_INKS[1];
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
