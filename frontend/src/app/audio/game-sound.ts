import { Service, signal } from '@angular/core';

export type SoundName = 'virar' | 'par' | 'erro' | 'nivel-concluido' | 'recorde' | 'destravar';

export const SOUND_STORAGE_KEY = 'vocabulando:som:v1';

const SOUNDS: readonly SoundName[] = [
  'virar',
  'par',
  'erro',
  'nivel-concluido',
  'recorde',
  'destravar',
];

/** Volume de cada som: os mais frequentes ficam mais baixos. */
const VOLUME: Readonly<Record<SoundName, number>> = {
  virar: 0.45,
  par: 0.6,
  erro: 0.3,
  'nivel-concluido': 0.6,
  recorde: 0.55,
  destravar: 0.5,
};

/**
 * Efeitos sonoros do jogo (pacote Interface Sounds, de Kenney, CC0), tocados pela Web Audio API.
 * A escolha de ligar ou desligar fica salva no navegador. Sem suporte a áudio, nada toca.
 */
@Service()
export class GameSound {
  readonly enabled = signal(loadEnabled());

  private context: AudioContext | null = null;
  private readonly buffers = new Map<SoundName, Promise<AudioBuffer | null>>();

  toggle(): void {
    this.enabled.update((on) => !on);
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, this.enabled() ? 'ligado' : 'desligado');
    } catch {
      // Sem armazenamento: a escolha vale só nesta aba.
    }
  }

  /** Baixa e decodifica todos os sons, para o primeiro clique não atrasar. */
  preload(): void {
    const context = this.audioContext();
    if (context) {
      SOUNDS.forEach((name) => void this.load(context, name));
    }
  }

  /** `rate` acima de 1 deixa o som mais agudo (usado na sequência de acertos). */
  play(name: SoundName, rate = 1): void {
    if (!this.enabled()) {
      return;
    }
    const context = this.audioContext();
    if (!context) {
      return;
    }
    void this.load(context, name).then((buffer) => {
      if (!buffer) {
        return;
      }
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = rate;
      const gain = context.createGain();
      gain.gain.value = VOLUME[name];
      source.connect(gain).connect(context.destination);
      source.start();
    });
  }

  private audioContext(): AudioContext | null {
    if (typeof AudioContext === 'undefined') {
      return null;
    }
    this.context ??= new AudioContext();
    if (this.context.state === 'suspended') {
      void this.context.resume();
    }
    return this.context;
  }

  private load(context: AudioContext, name: SoundName): Promise<AudioBuffer | null> {
    let buffer = this.buffers.get(name);
    if (!buffer) {
      buffer = fetch(`sons/${name}.mp3`)
        .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject()))
        .then((data) => context.decodeAudioData(data))
        .catch(() => null);
      this.buffers.set(name, buffer);
    }
    return buffer;
  }
}

function loadEnabled(): boolean {
  try {
    return localStorage.getItem(SOUND_STORAGE_KEY) !== 'desligado';
  } catch {
    return true;
  }
}
