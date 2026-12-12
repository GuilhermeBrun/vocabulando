import { Service, signal } from '@angular/core';

import { readStorage, writeStorage } from '../../utils/storage/storage.utils';
import { SOUND_STORAGE_KEY, SOUND_VOLUMES } from './game-sound.constants';
import { SoundName } from './game-sound.types';

/**
 * Efeitos sonoros do jogo (pacote Interface Sounds, de Kenney, CC0), tocados pela Web Audio API.
 * A escolha de ligar ou desligar fica salva no navegador. Sem suporte a áudio, nada toca.
 */
@Service()
export class GameSound {
  readonly enabled = signal(readStorage(SOUND_STORAGE_KEY) !== 'desligado');

  private context: AudioContext | null = null;
  private readonly buffers = new Map<SoundName, Promise<AudioBuffer | null>>();

  /** Liga ou desliga o som e guarda a escolha. */
  toggle(): void {
    this.enabled.update((on) => !on);
    writeStorage(SOUND_STORAGE_KEY, this.enabled() ? 'ligado' : 'desligado');
  }

  /** Baixa e decodifica todos os sons, para o primeiro clique não atrasar. */
  preload(): void {
    const context = this.audioContext();
    if (context) {
      for (const name of Object.keys(SOUND_VOLUMES) as SoundName[]) {
        void this.load(context, name);
      }
    }
  }

  /**
   * Toca um efeito, se o som estiver ligado.
   * @param name Efeito a tocar.
   * @param rate Velocidade; acima de 1 deixa o som mais agudo (usado na sequência de acertos).
   */
  play(name: SoundName, rate = 1): void {
    const context = this.enabled() ? this.audioContext() : null;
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
      gain.gain.value = SOUND_VOLUMES[name];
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
        .then((response) =>
          response.ok ? response.arrayBuffer() : Promise.reject(new Error(response.statusText)),
        )
        .then((data) => context.decodeAudioData(data))
        .catch(() => null);
      this.buffers.set(name, buffer);
    }
    return buffer;
  }
}
