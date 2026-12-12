import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Icon } from '@shared/components';
import { WordsError } from '@shared/data-access';
import { Level } from '@shared/game';

// Falha ao buscar as palavras do nível: mensagem e o caminho para tentar de novo.
@Component({
  selector: 'app-error-screen',
  imports: [Icon],
  templateUrl: './error-screen.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorScreen {
  readonly level = input.required<Level>();
  readonly error = input.required<WordsError>();

  readonly retry = output();
  readonly menu = output();

  protected tryAgain(): void {
    this.retry.emit();
  }

  protected showLevels(): void {
    this.menu.emit();
  }
}
