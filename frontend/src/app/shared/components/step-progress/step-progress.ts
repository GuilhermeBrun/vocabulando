import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

// Barrinhas de progresso (fichas estudadas, perguntas respondidas). A posição em texto fica ao lado.
@Component({
  selector: 'app-step-progress',
  template: `
    @for (step of steps(); track $index) {
      <span
        class="h-2 flex-1 rounded-full transition-colors duration-300"
        [class]="step ? 'bg-leaf-600' : 'bg-rule'"
      ></span>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex gap-1', 'aria-hidden': 'true' },
})
export class StepProgress {
  readonly total = input.required<number>();
  readonly done = input.required<number>();

  protected readonly steps = computed(() =>
    Array.from({ length: this.total() }, (_, i) => i < this.done()),
  );
}
