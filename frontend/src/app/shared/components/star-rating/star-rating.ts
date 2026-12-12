import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { MAX_STARS } from '../../game/levels/levels.constants';
import { STAR_CLASSES, STAR_DELAY_MS, STAR_PATH } from './star-rating.constants';
import { StarSlot } from './star-rating.types';

@Component({
  selector: 'app-star-rating',
  templateUrl: './star-rating.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'img', '[attr.aria-label]': 'label()' },
})
export class StarRating {
  readonly stars = input.required<number>();
  // Estrelas grandes, do resultado do nível.
  readonly large = input(false);
  // Comemoração: as estrelas acesas entram uma depois da outra.
  readonly animate = input(false);

  protected readonly starPath = STAR_PATH;
  protected readonly label = computed(() => `${this.stars()} de ${MAX_STARS} estrelas`);
  private readonly classes = computed(() =>
    this.large() ? STAR_CLASSES.large : STAR_CLASSES.small,
  );
  protected readonly filledClass = computed(() =>
    this.animate() ? `${this.classes().filled} ${STAR_CLASSES.animated}` : this.classes().filled,
  );
  protected readonly emptyClass = computed(() => this.classes().empty);
  protected readonly starSlots = computed<StarSlot[]>(() =>
    Array.from({ length: MAX_STARS }, (_, i) => {
      const slot = i + 1;
      const filled = slot <= this.stars();
      return {
        slot,
        filled,
        delayMs: this.large() ? STAR_DELAY_MS.start + slot * STAR_DELAY_MS.step : null,
      };
    }),
  );
}
