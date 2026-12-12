import { Service } from '@angular/core';

import { pickVoice } from './pronunciation.utils';

/**
 * Fala palavras e frases em inglês com a voz do próprio sistema (Web Speech API).
 * A qualidade da voz muda de aparelho para aparelho; sem suporte, nada acontece.
 */
@Service()
export class Pronunciation {
  private readonly synth = typeof speechSynthesis === 'undefined' ? null : speechSynthesis;

  readonly supported = this.synth !== null;

  /**
   * Fala um texto em inglês, interrompendo a fala anterior.
   * @param text Palavra ou frase em inglês.
   */
  speak(text: string): void {
    if (!this.synth) {
      return;
    }
    this.synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    const voice = pickVoice(this.synth.getVoices());
    if (voice) {
      utterance.voice = voice;
    }
    this.synth.speak(utterance);
  }
}
