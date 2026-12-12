import { TestBed } from '@angular/core/testing';

import { GameSound } from './game-sound';
import { SOUND_STORAGE_KEY } from './game-sound.constants';

describe('GameSound', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.unstubAllGlobals());

  function create(): GameSound {
    TestBed.resetTestingModule();
    return TestBed.inject(GameSound);
  }

  it('começa ligado e guarda no navegador a escolha de ligar ou desligar', () => {
    const sound = create();
    expect(sound.enabled()).toBe(true);

    sound.toggle();
    expect(sound.enabled()).toBe(false);
    expect(localStorage.getItem(SOUND_STORAGE_KEY)).toBe('desligado');

    sound.toggle();
    expect(localStorage.getItem(SOUND_STORAGE_KEY)).toBe('ligado');
  });

  it('lembra que o som foi desligado', () => {
    localStorage.setItem(SOUND_STORAGE_KEY, 'desligado');

    expect(create().enabled()).toBe(false);
  });

  it('sem Web Audio no navegador, tocar não faz nada nem quebra', () => {
    expect(typeof AudioContext).toBe('undefined');
    const sound = create();

    expect(() => {
      sound.preload();
      sound.play('par');
    }).not.toThrow();
  });

  it('com o som desligado, nem cria o contexto de áudio', () => {
    const created = vi.fn();
    vi.stubGlobal(
      'AudioContext',
      class {
        constructor() {
          created();
        }
      },
    );
    localStorage.setItem(SOUND_STORAGE_KEY, 'desligado');

    create().play('par');

    expect(created).not.toHaveBeenCalled();
  });

  it('toca o arquivo do som com o volume dele e a velocidade pedida', async () => {
    const source = {
      buffer: null as unknown,
      playbackRate: { value: 1 },
      connect: vi.fn((node: unknown) => node),
      start: vi.fn(),
    };
    const gain = { gain: { value: 1 }, connect: vi.fn() };
    const decoded = { id: 'buffer' };
    vi.stubGlobal(
      'AudioContext',
      class {
        state = 'running';
        destination = {};
        decodeAudioData = vi.fn(async () => decoded);
        createBufferSource = () => source;
        createGain = () => gain;
      },
    );
    const fetchMock = vi.fn(async () => ({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(8),
    }));
    vi.stubGlobal('fetch', fetchMock);

    create().play('par', 1.2);

    await vi.waitFor(() => expect(source.start).toHaveBeenCalled());
    expect(fetchMock).toHaveBeenCalledWith('sons/par.mp3');
    expect(source.buffer).toBe(decoded);
    expect(source.playbackRate.value).toBe(1.2);
    expect(gain.gain.value).toBe(0.6);
  });

  it('se o arquivo não carregar, segue sem som', async () => {
    const start = vi.fn();
    vi.stubGlobal(
      'AudioContext',
      class {
        state = 'running';
        createBufferSource = () => ({ start });
      },
    );
    const fetchMock = vi.fn(async () => ({ ok: false }));
    vi.stubGlobal('fetch', fetchMock);

    create().play('erro');

    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
    await new Promise((resolve) => setTimeout(resolve));
    expect(start).not.toHaveBeenCalled();
  });
});
