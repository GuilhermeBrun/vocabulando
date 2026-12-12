import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  output,
} from '@angular/core';
import { GameSound } from '@shared/audio';
import { Icon, StarRating } from '@shared/components';
import { GameProgress, WordNotebook } from '@shared/data-access';
import { LEVELS, Level, MAX_STARS } from '@shared/game';
import { DurationPipe } from '@shared/pipes';

import { LEVEL_INKS, UNLOCK_SOUND_DELAY_MS } from './level-select.constants';
import { LevelRow } from './level-select.types';
import { levelStatus } from './level-select.utils';

@Component({
  selector: 'app-level-select',
  imports: [DurationPipe, Icon, StarRating],
  templateUrl: './level-select.html',
  styleUrl: './level-select.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LevelSelect {
  readonly levelChosen = output<Level>();

  protected readonly progress = inject(GameProgress);
  protected readonly notebook = inject(WordNotebook);
  protected readonly maxStars = LEVELS.length * MAX_STARS;
  protected readonly allDone = computed(() => this.progress.completedCount() === LEVELS.length);
  // Nível em destaque: o maior liberado (o próximo a vencer, ou o último se já venceu todos).
  protected readonly featured = computed(
    () => LEVELS.find((l) => l.number === this.progress.unlockedLevel()) ?? LEVELS[0],
  );
  // Nível liberado pela última vitória: anima uma vez, na primeira visita à lista.
  private readonly justUnlocked = this.progress.takeJustUnlocked();
  protected readonly rows = computed<LevelRow[]>(() => {
    const unlockedLevel = this.progress.unlockedLevel();
    const bestTimes = this.progress.bestTimes();
    const bestStars = this.progress.bestStars();
    return LEVELS.map((level) => ({
      level,
      cards: level.pairs * 2,
      status: levelStatus(level.number, unlockedLevel),
      bestMs: bestTimes[level.number],
      stars: bestStars[level.number],
      ink: LEVEL_INKS[level.number] ?? LEVEL_INKS[1],
      unlocking: level.number === this.justUnlocked,
    }));
  });

  constructor() {
    if (this.justUnlocked !== null) {
      const sound = inject(GameSound);
      const timer = setTimeout(() => sound.play('destravar'), UNLOCK_SOUND_DELAY_MS);
      inject(DestroyRef).onDestroy(() => clearTimeout(timer));
    }
  }

  protected startLevel(level: Level): void {
    this.levelChosen.emit(level);
  }
}
