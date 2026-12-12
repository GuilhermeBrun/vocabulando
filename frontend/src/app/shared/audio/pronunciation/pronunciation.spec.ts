import { TestBed } from '@angular/core/testing';

import { Pronunciation } from './pronunciation';
import { pickVoice } from './pronunciation.utils';

const voice = (name: string, lang: string, localService = false) =>
  ({ name, lang, localService }) as SpeechSynthesisVoice;

describe('pickVoice', () => {
  it('prefere as vozes em inglês americano mais naturais', () => {
    const voices = [
      voice('Daniel', 'en-GB', true),
      voice('Fred', 'en-US', true),
      voice('Samantha', 'en-US', true),
      voice('Google US English', 'en-US'),
    ];

    expect(pickVoice(voices)?.name).toBe('Google US English');
    expect(pickVoice(voices.slice(0, 3))?.name).toBe('Samantha');
  });

  it('sem uma das preferidas, usa uma voz en-US instalada no aparelho', () => {
    expect(pickVoice([voice('Remota', 'en-US'), voice('Fred', 'en_US', true)])?.name).toBe('Fred');
  });

  it('nunca escolhe voz de outro idioma', () => {
    expect(pickVoice([voice('Samantha', 'pt-BR'), voice('Daniel', 'en-GB')])).toBeUndefined();
  });
});

describe('Pronunciation', () => {
  afterEach(() => vi.unstubAllGlobals());

  function create(): Pronunciation {
    TestBed.resetTestingModule();
    return TestBed.inject(Pronunciation);
  }

  it('sem Web Speech no navegador, fica sem suporte e falar não quebra', () => {
    const pronunciation = create();

    expect(pronunciation.supported).toBe(false);
    expect(() => pronunciation.speak('curious')).not.toThrow();
  });

  it('fala em inglês americano, um pouco mais devagar, e interrompe a fala anterior', () => {
    const samantha = voice('Samantha', 'en-US', true);
    const synth = { cancel: vi.fn(), speak: vi.fn(), getVoices: () => [samantha] };
    vi.stubGlobal('speechSynthesis', synth);
    vi.stubGlobal(
      'SpeechSynthesisUtterance',
      class {
        lang = '';
        rate = 1;
        voice: SpeechSynthesisVoice | null = null;
        constructor(readonly text: string) {}
      },
    );

    const pronunciation = create();
    pronunciation.speak('She is curious about other cultures.');

    expect(pronunciation.supported).toBe(true);
    expect(synth.cancel).toHaveBeenCalled();
    expect(synth.speak).toHaveBeenCalledWith(
      expect.objectContaining({
        text: 'She is curious about other cultures.',
        lang: 'en-US',
        rate: 0.9,
        voice: samantha,
      }),
    );
  });
});
