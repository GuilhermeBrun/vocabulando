import { SoundName } from './game-sound.types';

export const SOUND_STORAGE_KEY = 'vocabulando:som:v1';

/** Volume de cada som: os mais frequentes ficam mais baixos. */
export const SOUND_VOLUMES: Readonly<Record<SoundName, number>> = {
  virar: 0.45,
  par: 0.6,
  erro: 0.3,
  'nivel-concluido': 0.6,
  recorde: 0.55,
  destravar: 0.5,
};
