import { canAnimate, easeOutCubic, memoryErrorsText } from './level-summary.utils';

describe('resultado do nível', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('escreve os erros de memória no singular e no plural', () => {
    expect(memoryErrorsText(0)).toBe('Nenhum erro com carta já vista');
    expect(memoryErrorsText(1)).toBe('1 erro com carta já vista');
    expect(memoryErrorsText(3)).toBe('3 erros com cartas já vistas');
  });

  it('suaviza o fim da contagem do tempo', () => {
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(0.5)).toBe(0.875);
    expect(easeOutCubic(1)).toBe(1);
  });

  it('só anima sem "reduzir movimento" e com as APIs do navegador', () => {
    vi.stubGlobal('requestAnimationFrame', () => 0);
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    expect(canAnimate()).toBe(true);

    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    expect(canAnimate()).toBe(false);
  });
});
