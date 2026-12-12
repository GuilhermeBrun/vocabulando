import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  template: `
    <footer>
      <p class="mx-auto max-w-6xl py-6 pr-4 pl-7 text-center text-sm text-muted sm:px-6">
        FIAP 11AOJR · Pictogramas
        <a
          class="underline hover:text-ink"
          href="https://openmoji.org"
          rel="noopener noreferrer"
          target="_blank"
          >OpenMoji</a
        >
        (CC BY-SA 4.0) · Sons Kenney (CC0)
      </p>
    </footer>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppFooter {}
