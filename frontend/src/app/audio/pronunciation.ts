import { Service } from '@angular/core';

/** Vozes em inglês americano mais naturais, na ordem de preferência (Chrome, macOS, Windows). */
const PREFERRED_VOICES = ['Google US English', 'Samantha', 'Microsoft Aria', 'Microsoft Jenny'];

/**
 * Fala palavras e frases em inglês com a voz do próprio sistema (Web Speech API).
 * A qualidade da voz muda de aparelho para aparelho; sem suporte, nada acontece.
 */
@Service()
export class Pronunciation {
  private readonly synth = typeof speechSynthesis === 'undefined' ? null : speechSynthesis;

  readonly supported = this.synth !== null;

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

export function pickVoice(
  voices: readonly SpeechSynthesisVoice[],
): SpeechSynthesisVoice | undefined {
  const american = voices.filter((v) => v.lang.replace('_', '-').toLowerCase() === 'en-us');
  for (const name of PREFERRED_VOICES) {
    const voice = american.find((v) => v.name.includes(name));
    if (voice) {
      return voice;
    }
  }
  return american.find((v) => v.localService) ?? american[0];
}
