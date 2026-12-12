import { TestBed } from '@angular/core/testing';

import { GameProgress, PROGRESS_STORAGE_KEY } from './game-progress';

describe('GameProgress', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  function create(): GameProgress {
    TestBed.resetTestingModule();
    return TestBed.inject(GameProgress);
  }

  it('começa só com o nível 1 liberado e sem recordes', () => {
    const progress = create();

    expect(progress.unlockedLevel()).toBe(1);
    expect(progress.isUnlocked(2)).toBe(false);
    expect(progress.bestTimes()).toEqual({});
  });

  it('primeiro resultado é recorde e libera o próximo nível', () => {
    const progress = create();

    expect(progress.saveResult(1, 12_300, 4, 2)).toEqual({
      timeMs: 12_300,
      moves: 4,
      stars: 2,
      isRecord: true,
      previousBestMs: undefined,
    });
    expect(progress.bestTimes()[1]).toBe(12_300);
    expect(progress.isUnlocked(2)).toBe(true);
  });

  it('só troca o recorde quando o tempo é menor', () => {
    const progress = create();
    progress.saveResult(1, 10_000, 3, 2);

    expect(progress.saveResult(1, 11_000, 3, 2)).toMatchObject({
      isRecord: false,
      previousBestMs: 10_000,
    });
    expect(progress.bestTimes()[1]).toBe(10_000);

    expect(progress.saveResult(1, 9_000, 3, 2)).toMatchObject({
      isRecord: true,
      previousBestMs: 10_000,
    });
    expect(progress.bestTimes()[1]).toBe(9_000);
  });

  it('não libera além do último nível nem volta atrás', () => {
    const progress = create();
    progress.saveResult(4, 30_000, 8, 2);
    progress.saveResult(1, 5_000, 2, 2);

    expect(progress.unlockedLevel()).toBe(4);
  });

  it('guarda o máximo de estrelas de cada nível', () => {
    const progress = create();
    progress.saveResult(1, 10_000, 3, 2);
    progress.saveResult(1, 12_000, 3, 3);
    progress.saveResult(1, 8_000, 5, 1);

    expect(progress.bestStars()).toEqual({ 1: 3 });
    expect(create().bestStars()).toEqual({ 1: 3 });
  });

  it('avisa uma única vez qual nível acabou de ser liberado', () => {
    const progress = create();
    progress.saveResult(1, 10_000, 3, 3);

    expect(progress.takeJustUnlocked()).toBe(2);
    expect(progress.takeJustUnlocked()).toBeNull();

    progress.saveResult(1, 9_000, 3, 3);
    expect(progress.takeJustUnlocked()).toBeNull();
  });

  it('guarda no localStorage e recarrega', () => {
    create().saveResult(1, 8_000, 2, 2);

    const reloaded = create();
    expect(reloaded.bestTimes()[1]).toBe(8_000);
    expect(reloaded.unlockedLevel()).toBe(2);
  });

  it('ignora dado salvo inválido', () => {
    localStorage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({
        unlockedLevel: 99,
        bestTimes: { 1: -5, 2: 'rápido', 3: 7_000 },
        bestStars: { 1: 4, 2: 2, 3: '3' },
      }),
    );

    const progress = create();
    expect(progress.unlockedLevel()).toBe(1);
    expect(progress.bestTimes()).toEqual({ 3: 7_000 });
    expect(progress.bestStars()).toEqual({ 2: 2 });
  });

  it('ignora JSON corrompido', () => {
    localStorage.setItem(PROGRESS_STORAGE_KEY, '{quebrado');

    expect(create().unlockedLevel()).toBe(1);
  });

  it('continua funcionando quando o navegador bloqueia o armazenamento', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('cheio', 'QuotaExceededError');
    });
    const progress = create();

    expect(progress.saveResult(1, 6_000, 2, 2).isRecord).toBe(true);
    expect(progress.isUnlocked(2)).toBe(true);
  });
});
