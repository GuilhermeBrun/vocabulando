import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Icon } from '@shared/components';
import { DurationPipe } from '@shared/pipes';

// Barra do jogo: sair, pares encontrados, tempo e jogadas.
@Component({
  selector: 'app-game-stats',
  imports: [DurationPipe, Icon],
  templateUrl: './game-stats.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex gap-3' },
})
export class GameStats {
  readonly matched = input.required<number>();
  readonly pairs = input.required<number>();
  readonly elapsedMs = input.required<number>();
  readonly moves = input.required<number>();

  readonly quit = output();

  protected readonly progressPercent = computed(() => (this.matched() / this.pairs()) * 100);

  protected onQuit(): void {
    this.quit.emit();
  }
}
