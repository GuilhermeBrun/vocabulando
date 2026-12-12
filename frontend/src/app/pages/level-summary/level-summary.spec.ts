import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LevelResult } from '@shared/data-access';
import { LEVELS } from '@shared/game';

import { LevelSummary } from './level-summary';

const RESULT: LevelResult = { timeMs: 7_000, moves: 4, stars: 3, isRecord: true };

describe('LevelSummary', () => {
  let fixture: ComponentFixture<LevelSummary>;
  let frames: FrameRequestCallback[];

  function time(): string {
    const term = [...fixture.nativeElement.querySelectorAll('dt')].find(
      (dt: Element) => dt.textContent?.trim() === 'Tempo',
    );
    return term.nextElementSibling.textContent.trim();
  }

  // O Angular também agenda quadros (detecção de mudanças sem zone.js): roda todos os pendentes.
  async function runFrames(elapsedMs: number): Promise<void> {
    const now = performance.now() + elapsedMs;
    for (const frame of frames.splice(0)) {
      frame(now);
    }
    await fixture.whenStable();
  }

  async function render(result: LevelResult, celebrate: boolean): Promise<void> {
    fixture = TestBed.createComponent(LevelSummary);
    fixture.componentRef.setInput('level', LEVELS[0]);
    fixture.componentRef.setInput('result', result);
    fixture.componentRef.setInput('words', []);
    fixture.componentRef.setInput('memoryErrors', 0);
    fixture.componentRef.setInput('celebrate', celebrate);
    await fixture.whenStable();
  }

  beforeEach(() => {
    frames = [];
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      frames.push(callback);
      return frames.length;
    });
    vi.stubGlobal('cancelAnimationFrame', () => undefined);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('na comemoração, o tempo conta de zero até o valor final', async () => {
    await render(RESULT, true);
    expect(time()).toBe('0:00,0');

    await runFrames(350);
    expect(time()).not.toBe('0:00,0');

    await runFrames(10_000);
    expect(time()).toBe('0:07,0');
  });

  it('na volta do estudo, mostra o tempo final direto e o recorde que ficou', async () => {
    await render({ ...RESULT, isRecord: false, previousBestMs: 5_000 }, false);

    expect(time()).toBe('0:07,0');
    expect(fixture.nativeElement.textContent).toContain('Seu recorde');
    expect(fixture.nativeElement.textContent).toContain('0:05,0');
  });
});
