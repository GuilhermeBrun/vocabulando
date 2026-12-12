import { TestBed } from '@angular/core/testing';

import { Icon } from './icon';

describe('Icon', () => {
  async function render(name: string): Promise<SVGPathElement> {
    const fixture = TestBed.createComponent(Icon);
    fixture.componentRef.setInput('name', name);
    await fixture.whenStable();
    return fixture.nativeElement.querySelector('path');
  }

  it('desenha o ícone pedido, escondido do leitor de tela', async () => {
    const path = await render('close');

    expect(path.getAttribute('d')).toMatch(/^M6\.28 5\.22/);
    expect(path.getAttribute('fill-rule')).toBeNull();
    expect(path.closest('svg')!.getAttribute('aria-hidden')).toBe('true');
  });

  it('usa a regra evenodd nos ícones com furo', async () => {
    const path = await render('lock');

    expect(path.getAttribute('fill-rule')).toBe('evenodd');
    expect(path.getAttribute('clip-rule')).toBe('evenodd');
  });
});
