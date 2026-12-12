import { PREFERRED_VOICES } from './pronunciation.constants';

/**
 * Escolhe a voz em inglês americano mais natural entre as do sistema.
 * @param voices Vozes do sistema.
 * @returns A voz preferida, uma voz local, a primeira americana ou `undefined` sem nenhuma.
 */
export function pickVoice(
  voices: readonly SpeechSynthesisVoice[],
): SpeechSynthesisVoice | undefined {
  const american = voices.filter((v) => v.lang.replaceAll('_', '-').toLowerCase() === 'en-us');
  for (const name of PREFERRED_VOICES) {
    const voice = american.find((v) => v.name.includes(name));
    if (voice) {
      return voice;
    }
  }
  return american.find((v) => v.localService) ?? american[0];
}
