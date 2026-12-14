import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Level, boardLayout } from '@shared/game';

// Esqueleto do tabuleiro enquanto as palavras do nível chegam da API.
@Component({
  selector: 'app-loading-screen',
  templateUrl: './loading-screen.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoadingScreen {
  readonly level = input.required<Level>();
  // A resposta passou do tempo normal: a IA costuma responder em poucos segundos.
  readonly slow = input(false);

  protected readonly layout = computed(() => boardLayout(this.level().pairs * 2));
  protected readonly skeletonCards = computed(() =>
    Array.from({ length: this.level().pairs * 2 }, (_, i) => i),
  );
}
